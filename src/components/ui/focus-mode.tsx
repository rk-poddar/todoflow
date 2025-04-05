import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Task, useTaskStore } from "@/store/taskStore";
import { motion } from "framer-motion";
import { ArrowLeft, Bell, CheckCircle, Clock, Focus, Lightbulb, Music, Settings, Sparkles, XCircle } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Card } from "./card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

interface FocusModeProps {
  onClose: () => void;
}

// Sound options for focus mode
const AMBIENT_SOUNDS = [
  { id: "rain", name: "Rain", src: "/sounds/rain.mp3" },
  { id: "cafe", name: "Cafe", src: "/sounds/cafe.mp3" },
  { id: "forest", name: "Forest", src: "/sounds/forest.mp3" },
  { id: "whitenoise", name: "White Noise", src: "/sounds/whitenoise.mp3" },
  { id: "none", name: "None", src: "" },
];

// Memoized break reminder component to prevent unnecessary re-renders
const BreakReminder = React.memo(({ 
  show, 
  breakTime, 
  onStartBreak, 
  onSkipBreak,
  autoStartEnabled,
  autoStartCountdown = 0,
  breakType = 'scheduled'
}: { 
  show: boolean;
  breakTime: number;
  onStartBreak: () => void;
  onSkipBreak: () => void;
  autoStartEnabled?: boolean;
  autoStartCountdown?: number;
  breakType?: 'scheduled' | 'manual';
}) => {
  if (!show) return null;
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }}
      className="bg-primary/10 p-4 rounded-lg text-center relative mb-4"
      layout
      key="break-reminder"
    >
      <h3 className="font-semibold">Time for a {breakType === 'manual' ? 'Manual' : 'Scheduled'} Break!</h3>
      <p className="text-sm mt-1">
        {breakType === 'manual' 
          ? 'Taking breaks when needed helps maintain energy and focus' 
          : 'Regular breaks improve focus and productivity'}
      </p>
      
      {autoStartEnabled && autoStartCountdown > 0 && breakType === 'scheduled' && (
        <p className="text-xs text-muted-foreground mt-2">
          Auto-starting break in {autoStartCountdown} seconds...
        </p>
      )}
      
      <div className="flex justify-center gap-3 mt-3">
        <Button 
          size="sm" 
          variant="outline" 
          onClick={(e) => {
            e.stopPropagation();
            onSkipBreak();
          }}
        >
          Skip
        </Button>
        <Button 
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onStartBreak();
          }}
        >
          Start {breakTime} min break
        </Button>
      </div>
    </motion.div>
  );
});

// Add display name to avoid dev warnings
BreakReminder.displayName = "BreakReminder";

export function FocusMode({ onClose }: FocusModeProps) {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // Default 25 min in seconds
  const [focusTime, setFocusTime] = useState(25); // minutes
  const [breakTime, setBreakTime] = useState(5); // minutes
  const [timerRunning, setTimerRunning] = useState(false);
  const [inBreak, setInBreak] = useState(false);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [showBreakReminder, setShowBreakReminder] = useState(false);
  const [selectedSound, setSelectedSound] = useState("none");
  const [soundVolume, setSoundVolume] = useState(50);
  const [flowState, setFlowState] = useState(0); // 0-100 flow state tracker
  const [autoStartBreaks, setAutoStartBreaks] = useState(true);
  const [zenMode, setZenMode] = useState(false);
  const [soundLoading, setSoundLoading] = useState(false);
  const [soundError, setSoundError] = useState<string | null>(null);
  const [autoStartCountdown, setAutoStartCountdown] = useState(0);
  const [breakType, setBreakType] = useState<'scheduled' | 'manual'>('scheduled');
  const [showPomodoro, setShowPomodoro] = useState(false);
  const [customTime, setCustomTime] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const focusStartTimeRef = useRef<Date | null>(null);
  
  const { tasks, completeTask, endFocusSession, startFocusSession } = useTaskStore();
  
  // Add a ref to track the auto-start countdown interval
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // Add a state to store the remaining time when taking a break
  const [savedTimeLeft, setSavedTimeLeft] = useState<number | null>(null);
  
  // Create audio element for ambient sounds
  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    
    // Add event listeners for audio
    audio.addEventListener('error', (e) => {
      console.error('Audio error:', e);
      setSoundError(`Failed to load sound: ${e.message || 'Unknown error'}`);
      setSoundLoading(false);
    });
    
    audio.addEventListener('canplaythrough', () => {
      console.log('Audio loaded and ready to play');
      setSoundLoading(false);
      setSoundError(null);
      
      // If timer is running, play the sound
      if (timerRunning && audio) {
        audio.play().catch(e => {
          console.error("Audio play failed:", e);
          setSoundError(`Failed to play sound: ${e.message}`);
        });
      }
    });
    
    // Set the audio ref
    audioRef.current = audio;
    
    return () => {
      if (audio) {
        audio.pause();
        // Remove event listeners
        audio.removeEventListener('error', () => {});
        audio.removeEventListener('canplaythrough', () => {});
        audioRef.current = null;
      }
    };
  }, []);
  
  // Handle sound selection and volume
  useEffect(() => {
    const sound = AMBIENT_SOUNDS.find(s => s.id === selectedSound);
    if (audioRef.current && sound) {
      if (sound.id === "none") {
        audioRef.current.pause();
        setSoundError(null);
      } else {
        // Reset state for new sound
        setSoundLoading(true);
        setSoundError(null);
        
        // Set new source and volume
        audioRef.current.src = sound.src;
        audioRef.current.volume = soundVolume / 100;
        
        // Load the audio
        audioRef.current.load();
        
        console.log(`Loading sound: ${sound.name} from ${sound.src}`);
      }
    }
  }, [selectedSound]);
  
  // Handle volume changes
  useEffect(() => {
    if (audioRef.current && selectedSound !== 'none') {
      audioRef.current.volume = soundVolume / 100;
    }
  }, [soundVolume, selectedSound]);
  
  // Get critical tasks - high priority + due today or overdue
  const criticalTasks = tasks.filter(task => {
    if (task.status === 'completed') return false;
    
    if (task.priority === 'high') {
      if (!task.dueDate) return true;
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      
      return dueDate <= today;
    }
    
    return false;
  });
  
  // Get important tasks - medium priority + due soon or high priority
  const importantTasks = tasks.filter(task => {
    if (task.status === 'completed' || criticalTasks.find(t => t.id === task.id)) return false;
    
    if (task.priority === 'high') return true;
    
    if (task.priority === 'medium') {
      if (!task.dueDate) return false;
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 2); // Within next 2 days
      
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      
      return dueDate <= tomorrow;
    }
    
    return false;
  });
  
  // Get next actions - earliest due tasks that are not critical or important
  const nextTasks = tasks.filter(task => {
    if (
      task.status === 'completed' || 
      criticalTasks.find(t => t.id === task.id) || 
      importantTasks.find(t => t.id === task.id)
    ) return false;
    
    return task.status === 'todo';
  })
  .sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  })
  .slice(0, 3);
  
  // Get suggested task - most aligned with your current energy level and context
  const getSuggestedTask = () => {
    // Starting with not completed tasks
    const availableTasks = tasks.filter(t => !t.completed);
    if (availableTasks.length === 0) return null;
    
    // Consider time of day for task suggestions
    const hour = new Date().getHours();
    
    // Morning (before 12): High focus, good for important tasks
    if (hour < 12) {
      // Find high priority tasks first
      const highPriorityTask = availableTasks.find(t => t.priority === 'high');
      if (highPriorityTask) return highPriorityTask;
    }
    // Afternoon (12-17): Medium focus, good for medium priority tasks
    else if (hour >= 12 && hour < 17) {
      // Find medium priority tasks
      const mediumPriorityTask = availableTasks.find(t => t.priority === 'medium');
      if (mediumPriorityTask) return mediumPriorityTask;
    }
    // Evening (after 17): Lower focus, good for low priority tasks
    else {
      // Find low priority tasks
      const lowPriorityTask = availableTasks.find(t => t.priority === 'low');
      if (lowPriorityTask) return lowPriorityTask;
    }
    
    // Fallback to earliest due task
    return availableTasks.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    })[0];
  };
  
  const suggestedTask = getSuggestedTask();
  
  // Reset timer when focusTime changes
  useEffect(() => {
    setTimeLeft(focusTime * 60);
  }, [focusTime]);
  
  // Update flow state based on uninterrupted focus time
  const updateFlowState = () => {
    if (!timerRunning || !focusStartTimeRef.current) {
      // If timer is not running, decrement flow state gradually
      setFlowState(prev => Math.max(0, prev - 2));
      return;
    }
    
    // Calculate how long focused without interruption
    const now = new Date();
    const focusedTime = (now.getTime() - focusStartTimeRef.current.getTime()) / 1000;
    
    // Flow starts to develop after 5 minutes of focus
    // Reaches max (100) after 20 minutes of uninterrupted focus
    if (focusedTime > 300) { // 5 minutes
      const newFlowState = Math.min(100, Math.floor((focusedTime - 300) / 900 * 100));
      setFlowState(newFlowState);
    }
  };
  
  // Handle the timer
  useEffect(() => {
    console.log("Timer effect running:", { timerRunning, timeLeft, inBreak });
    let interval: ReturnType<typeof setInterval> | null = null;
    
    if (timerRunning && timeLeft > 0) {
      // Set focus start time if not already set and not in break
      if (!focusStartTimeRef.current && !inBreak) {
        focusStartTimeRef.current = new Date();
      }
      
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
        updateFlowState();
      }, 1000);
      
      // Start ambient sound if selected
      if (audioRef.current && selectedSound !== 'none') {
        console.log("Attempting to play audio:", selectedSound);
        audioRef.current.play().catch(e => {
          console.error("Audio play failed:", e);
          setSoundError(`Failed to play sound: ${e.message}`);
        });
      }
    } else if (timerRunning && timeLeft === 0) {
      // Clear interval immediately to prevent multiple calls
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
      
      console.log("Timer completed");
      
      // Batch all state updates to happen in the next frame
      // This prevents multiple renders by ensuring all updates happen together
      requestAnimationFrame(() => {
        setTimerRunning(false);
        
        if (!inBreak) {
          // Focus session ended
          if (currentTask && sessionIdRef.current) {
            try {
              console.log('Timer completed focus session:', sessionIdRef.current);
              endFocusSession(currentTask.id, sessionIdRef.current, true);
              sessionIdRef.current = null;
            } catch (error) {
              console.error("Error ending focus session:", error);
            }
          }
          setPomodoroCount((prev) => prev + 1);
          
          // Set this as a scheduled break
          setBreakType('scheduled');
          
          // Wait for the current render cycle to complete before showing break reminder
          setTimeout(() => {
            // If auto-start breaks is enabled, start break immediately
            if (autoStartBreaks) {
              // Skip the break reminder completely and just start the break
              setTimeLeft(breakTime * 60);
              setInBreak(true);
              setTimerRunning(true); // Start the timer immediately
            } else {
              // Only show the break reminder if auto-start is disabled
              setShowBreakReminder(true);
              setTimeLeft(breakTime * 60);
              setInBreak(true);
            }
          }, 0);
          
          // Reset focus start time for the new session
          focusStartTimeRef.current = null;
        } else {
          // Break ended
          setInBreak(false);
          
          // If this was a manual break (saved time exists), restore the saved time
          // Otherwise reset to the full focus time
          if (savedTimeLeft !== null && breakType === 'manual') {
            setTimeLeft(savedTimeLeft);
            setSavedTimeLeft(null); // Clear the saved time
            console.log("Restored remaining time:", savedTimeLeft);
          } else {
            setTimeLeft(focusTime * 60);
          }
          
          // Reset focus start time for the new session
          focusStartTimeRef.current = null;
        }
      });
    } else if (!timerRunning) {
      // Pause ambient sound when timer is not running
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
    
    return () => {
      if (interval) clearInterval(interval);
      
      // Clear any countdown interval
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      
      // Pause ambient sound
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [
    timerRunning,
    timeLeft,
    inBreak,
    currentTask,
    endFocusSession,
    breakTime,
    focusTime,
    autoStartBreaks,
    selectedSound,
    showBreakReminder,
    savedTimeLeft,
    breakType,
  ]);
  
  // Ensure that focus sessions are properly ended when unmounting
  useEffect(() => {
    return () => {
      // End any active focus session when component unmounts
      if (currentTask && sessionIdRef.current) {
        console.log('Unmounting and ending focus session:', sessionIdRef.current);
        endFocusSession(currentTask.id, sessionIdRef.current, false);
        sessionIdRef.current = null;
      }
    };
  }, [currentTask, endFocusSession]);
  
  const startTimer = () => {
    // If the break reminder is showing, hide it before starting timer
    if (showBreakReminder) {
      setShowBreakReminder(false);
    }
    
    // Track focus session start time if not in break mode
    if (!inBreak) {
      focusStartTimeRef.current = new Date();
      
      // Generate a session ID for tracking
      if (currentTask) {
        try {
          const newSessionId = startFocusSession(currentTask.id);
          sessionIdRef.current = newSessionId;
          console.log('Started focus session:', newSessionId, 'for task:', currentTask.id);
        } catch (error) {
          console.error("Error starting focus session:", error);
        }
      }
    }
    
    // Now set the timer running state - do this last to reduce renders
    setTimerRunning(true);
  };
  
  const pauseTimer = () => {
    console.log("Pause timer called. Current state:", { 
      inBreak, 
      sessionId: sessionIdRef.current,
      hasCurrentTask: !!currentTask
    });
    
    // Stop the timer first to prevent extra renders
    setTimerRunning(false);
    
    // End the current focus session when paused
    if (currentTask && sessionIdRef.current && !inBreak) {
      try {
        console.log('Paused focus session:', sessionIdRef.current, 'for task:', currentTask.id);
        endFocusSession(currentTask.id, sessionIdRef.current, false);
        sessionIdRef.current = null;
        focusStartTimeRef.current = null;
      } catch (error) {
        console.error("Error ending focus session:", error);
      }
    }
  };
  
  const resetTimer = () => {
    setTimerRunning(false);
    
    if (inBreak) {
      setTimeLeft(breakTime * 60);
    } else {
      setTimeLeft(focusTime * 60);
      
      // End any active focus session when reset
      if (currentTask && sessionIdRef.current) {
        console.log('Resetting focus session:', sessionIdRef.current, 'for task:', currentTask.id);
        endFocusSession(currentTask.id, sessionIdRef.current, false);
        sessionIdRef.current = null;
      }
    }
    
    focusStartTimeRef.current = null;
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const handleMarkComplete = (taskId: string) => {
    completeTask(taskId);
    
    // End any active focus session when marking complete
    if (currentTask && currentTask.id === taskId && sessionIdRef.current) {
      endFocusSession(taskId, sessionIdRef.current, true);
      sessionIdRef.current = null;
    }
  };
  
  const handleFocusTask = (task: Task) => {
    // End any current session before switching tasks
    if (currentTask && sessionIdRef.current) {
      endFocusSession(currentTask.id, sessionIdRef.current, false);
      sessionIdRef.current = null;
    }
    
    setCurrentTask(task);
    setShowPomodoro(true);
    setInBreak(false);
    // Reset timer when focusing on a new task
    resetTimer();
    focusStartTimeRef.current = null;
  };
  
  const handleCustomTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numeric input
    if (/^\d*$/.test(value)) {
      setCustomTime(value);
    }
  };
  
  const handleCustomBreakTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numeric input between 1-30
    if (/^\d*$/.test(value)) {
      const numValue = parseInt(value);
      if (!isNaN(numValue) && numValue >= 0 && numValue <= 30) {
        setBreakTime(numValue || 5);
      }
    }
  };
  
  const applyCustomTime = () => {
    const time = parseInt(customTime);
    if (time > 0 && time <= 180) { // Limit to 3 hours max
      setFocusTime(time);
      setTimeLeft(time * 60);
      setTimerRunning(false);
      setCustomTime("");
      
      // End any active focus session when changing time
      if (currentTask && sessionIdRef.current) {
        endFocusSession(currentTask.id, sessionIdRef.current, false);
        sessionIdRef.current = null;
      }
      
      focusStartTimeRef.current = null;
    }
  };
  
  // Create stable callback functions with useCallback to prevent unnecessary re-renders
  const handleSkipBreak = useCallback(() => {
    // Clear any existing countdown
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    
    // Reset the countdown first
    setAutoStartCountdown(0);
    
    // Batch state updates to reduce renders
    requestAnimationFrame(() => {
      setInBreak(false);
      
      // If this was a manual break (saved time exists), restore the saved time
      if (savedTimeLeft !== null && breakType === 'manual') {
        setTimeLeft(savedTimeLeft);
        setSavedTimeLeft(null); // Clear the saved time
      } else {
        setTimeLeft(focusTime * 60);
      }
      
      setTimerRunning(false);
      setShowBreakReminder(false);
    });
  }, [focusTime, savedTimeLeft, breakType]);

  const handleStartBreak = useCallback(() => {
    // Clear any existing countdown
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    
    // Reset the countdown
    setAutoStartCountdown(0);
    
    // Handle both state changes in one function
    setShowBreakReminder(false);
    setTimerRunning(true);
  }, []);
  
  // Also reset the countdown when showBreakReminder is set to false
  useEffect(() => {
    if (!showBreakReminder) {
      setAutoStartCountdown(0);
    }
  }, [showBreakReminder]);
  
  // Handle closing the focus mode
  const handleClose = () => {
    // End any active focus session when closing
    if (currentTask && sessionIdRef.current) {
      endFocusSession(currentTask.id, sessionIdRef.current, false);
      sessionIdRef.current = null;
    }
    
    // Stop any playing sounds
    if (audioRef.current) {
      audioRef.current.pause();
    }
    
    onClose();
  };
  
  // Update the TaskCard component for a more modern look
  const TaskCard = ({ task, onComplete, onFocus, type }: { 
    task: Task, 
    onComplete: () => void, 
    onFocus: () => void,
    type: 'critical' | 'important' | 'next' | 'suggested'
  }) => {
    const bgColorMap = {
      critical: 'bg-red-500/10 hover:bg-red-500/15',
      important: 'bg-amber-500/10 hover:bg-amber-500/15',
      next: 'bg-blue-500/10 hover:bg-blue-500/15',
      suggested: 'bg-emerald-500/10 hover:bg-emerald-500/15',
    };
    
    const borderColorMap = {
      critical: 'border-red-500/20',
      important: 'border-amber-500/20',
      next: 'border-blue-500/20',
      suggested: 'border-emerald-500/20',
    };
    
    const textColorMap = {
      critical: 'text-red-600',
      important: 'text-amber-600',
      next: 'text-blue-600', 
      suggested: 'text-emerald-600',
    };
    
    const tagMap = {
      critical: 'Critical',
      important: 'Important',
      next: 'Next Action',
      suggested: 'Suggested',
    };
    
    return (
      <motion.div 
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2, transition: { duration: 0.2 } }}
        className={cn(
          "p-5 rounded-xl border transition-all shadow-sm",
          bgColorMap[type],
          borderColorMap[type]
        )}
      >
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={cn(
                "text-xs font-medium px-2 py-0.5 rounded-full",
                "bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm",
                textColorMap[type]
              )}>
                {tagMap[type]}
              </span>
              {task.priority === 'high' && (
                <span className="text-xs bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
                  High Priority
                </span>
              )}
            </div>
            <h3 className="font-medium text-lg">{task.title}</h3>
            {task.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {task.description}
              </p>
            )}
            {task.dueDate && (
              <div className="flex items-center mt-3 text-xs text-muted-foreground">
                <Clock className="h-3 w-3 mr-1" />
                {new Date(task.dueDate).toLocaleDateString()}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              size="sm" 
              onClick={onComplete}
              variant="ghost"
              className="h-8 w-8 p-0 rounded-full hover:bg-background/80"
            >
              <CheckCircle className="h-4 w-4" />
              <span className="sr-only">Complete</span>
            </Button>
            
            <Button 
              size="sm" 
              onClick={onFocus}
              className={cn(
                "h-8 px-3 rounded-full font-medium",
                type === 'critical' ? "bg-red-500 hover:bg-red-600" :
                type === 'important' ? "bg-amber-500 hover:bg-amber-600" :
                type === 'next' ? "bg-blue-500 hover:bg-blue-600" :
                "bg-emerald-500 hover:bg-emerald-600",
                "text-white shadow-sm"
              )}
            >
              Focus
            </Button>
          </div>
        </div>
      </motion.div>
    );
  };
  
  // Update the takeBreakNow function to save the current time left
  const takeBreakNow = () => {
    // First, end the current focus session and save progress
    if (currentTask && sessionIdRef.current && !inBreak) {
      try {
        console.log('Taking break during focus session:', sessionIdRef.current);
        // End the session but mark it as completed=false since it was interrupted for a break
        endFocusSession(currentTask.id, sessionIdRef.current, false);
        sessionIdRef.current = null;
      } catch (error) {
        console.error("Error ending focus session for break:", error);
      }
    }

    // Clear any existing countdown
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    
    // Save the current time left so we can resume after the break
    setSavedTimeLeft(timeLeft);
    
    // Stop the timer and transition to break mode
    setTimerRunning(false);
    focusStartTimeRef.current = null;
    setAutoStartCountdown(0);
    
    // Set this as a manual break
    setBreakType('manual');
    
    // Use setTimeout to ensure state updates happen after the current render cycle
    setTimeout(() => {
      setInBreak(true);
      setTimeLeft(breakTime * 60);
      setShowBreakReminder(true);
    }, 0);
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        "fixed inset-0 bg-background/90 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-auto",
        zenMode && timerRunning && !showSettings && "bg-gradient-to-b from-black/95 to-black/90 backdrop-blur-xl" 
      )}
    >
      <Card className={cn(
        "w-full max-w-2xl rounded-xl shadow-2xl relative border-opacity-30 my-4 flex flex-col",
        zenMode && timerRunning && !showSettings ? 
          "bg-black/50 border-gray-800 text-white backdrop-blur-xl" : 
          "bg-gradient-to-b from-background to-background/95"
      )}>
        <div className="sticky top-0 z-20 p-6 pb-2 sm:p-8 sm:pb-2 bg-inherit flex justify-between items-center border-b border-border/10">
          <div className="flex items-center gap-3">
            {showPomodoro && !showSettings ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // End any active focus session when going back
                  if (sessionIdRef.current) {
                    endFocusSession(currentTask.id, sessionIdRef.current, false);
                    sessionIdRef.current = null;
                  }
                  setShowPomodoro(false);
                  setTimerRunning(false);
                  setInBreak(false);
                }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : showSettings ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSettings(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : (
              <div className="bg-primary/10 rounded-full p-2">
                <Focus className="h-6 w-6 text-primary" />
              </div>
            )}
            <h2 className="text-2xl font-bold">Focus Mode</h2>
          </div>
          
          <div className="flex items-center gap-2">
            {showPomodoro && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowSettings(!showSettings)}
                      className="rounded-full h-9 w-9 bg-background/30 backdrop-blur-sm hover:bg-background/50 transition-all"
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Focus Settings</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="rounded-full h-9 w-9 bg-background/30 backdrop-blur-sm hover:bg-background/50 transition-all"
            >
              <XCircle className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        <div className="p-6 pt-4 sm:p-8 sm:pt-4 max-h-[75vh] overflow-y-auto pb-20">
          {showPomodoro && currentTask ? (
            <>
              {!showSettings ? (
                <div className="space-y-6">
                  <BreakReminder 
                    show={showBreakReminder}
                    breakTime={breakTime}
                    onStartBreak={handleStartBreak}
                    onSkipBreak={handleSkipBreak}
                    autoStartEnabled={autoStartBreaks}
                    autoStartCountdown={autoStartCountdown}
                    breakType={breakType}
                  />
                  
                  <div className="text-center space-y-4">
                    <div className={cn(
                      "flex flex-col items-center gap-2",
                      zenMode && timerRunning && "scale-110 transition-transform"
                    )}>
                      {!inBreak ? (
                        <>
                          <h3 className="text-xl font-medium">Currently focusing on:</h3>
                          <p className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">{currentTask.title}</p>
                          
                          {/* Flow state indicator with gradient */}
                          {timerRunning && flowState > 0 && (
                            <div className="flex items-center gap-1.5 text-emerald-500 text-xs mt-1 px-3 py-1 rounded-full bg-emerald-500/10">
                              <Sparkles className="h-3 w-3" />
                              {flowState < 30 ? "Getting focused" : 
                               flowState < 70 ? "In the zone" : "Deep flow state"}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <h3 className="text-xl font-medium text-emerald-500">Break Time</h3>
                          <p className="text-sm opacity-80">Rest, stretch, or grab some water</p>
                        </>
                      )}
                      
                      <div className={cn(
                        "my-10 text-7xl font-bold tabular-nums tracking-tight",
                        inBreak ? "text-emerald-500" : "text-foreground"
                      )}>
                        {formatTime(timeLeft)}
                      </div>
                      
                      {/* Pomodoro counter with better styling */}
                      {pomodoroCount > 0 && (
                        <div className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
                          {pomodoroCount} {pomodoroCount === 1 ? 'pomodoro' : 'pomodoros'} completed today
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-3 mt-6 justify-center">
                      <Button
                        variant={timerRunning ? "outline" : "default"}
                        className={cn(
                          "min-w-24 font-medium shadow-sm transition-all",
                          !timerRunning && !inBreak && "bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary"
                        )}
                        onClick={() => {
                          console.log("Timer button clicked:", { timerRunning, inBreak });
                          if (timerRunning) {
                            pauseTimer();
                          } else {
                            startTimer();
                          }
                        }}
                      >
                        {timerRunning ? "Pause" : inBreak ? "Start Break" : "Start Focus"}
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="min-w-20 shadow-sm"
                        onClick={() => {
                          console.log("Reset button clicked:", { timerRunning, inBreak });
                          resetTimer();
                        }}
                      >
                        Reset
                      </Button>
                      
                      {/* Add Take Break Now button when in focus mode and timer is running */}
                      {timerRunning && !inBreak && (
                        <Button
                          variant="outline"
                          className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 shadow-sm"
                          onClick={() => {
                            console.log("Take break now button clicked");
                            takeBreakNow();
                          }}
                        >
                          Take Break Now
                        </Button>
                      )}
                      
                      {inBreak && (
                        <Button
                          variant="outline"
                          className="shadow-sm"
                          onClick={() => {
                            console.log("Skip break button clicked");
                            handleSkipBreak();
                          }}
                        >
                          Skip Break
                        </Button>
                      )}
                    </div>
                    
                    {!inBreak && (
                      <div className="flex flex-col items-center gap-3 mt-4">
                        <div className="flex gap-2 flex-wrap justify-center">
                          {[5, 15, 25, 50].map(mins => (
                            <Button
                              key={mins}
                              variant={focusTime === mins ? "secondary" : "outline"}
                              size="sm"
                              onClick={() => {
                                setFocusTime(mins);
                                setTimeLeft(mins * 60);
                                setTimerRunning(false);
                              }}
                            >
                              {mins} min
                            </Button>
                          ))}
                        </div>
                        
                        <div className="flex items-center gap-2 mt-2">
                          <Input 
                            type="text"
                            value={customTime}
                            onChange={handleCustomTimeChange}
                            placeholder="Custom minutes"
                            className="w-32 text-center"
                            maxLength={3}
                          />
                          <Button 
                            variant="outline"
                            size="sm"
                            onClick={applyCustomTime}
                            disabled={!customTime}
                          >
                            Apply
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Max time: 180 minutes (3 hours)</p>
                      </div>
                    )}
                    
                    {!inBreak && (
                      <Button
                        variant="default"
                        className="mt-6"
                        onClick={() => {
                          handleMarkComplete(currentTask.id);
                          setShowPomodoro(false);
                        }}
                      >
                        <CheckCircle className="h-5 w-5 mr-2" />
                        Mark Complete & Return
                      </Button>
                    )}
                  </div>
                  
                  {/* Ambient sound quick controls */}
                  {timerRunning && selectedSound !== 'none' && (
                    <div className="flex items-center justify-center gap-2 mt-6">
                      <Music className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        {AMBIENT_SOUNDS.find(s => s.id === selectedSound)?.name}
                      </p>
                    </div>
                  )}
                  
                  <div className="mt-6 border-t pt-4">
                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                      <Lightbulb className="h-4 w-4" />
                      <p className="text-sm">
                        {inBreak 
                          ? "Taking breaks helps maintain focus and prevents burnout" 
                          : "Focus deeply on one task at a time for better productivity"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-6">
                    {/* Ambient sounds */}
                    <div className="bg-background/30 backdrop-blur-sm rounded-xl p-6 border border-border/20 shadow-sm">
                      <h4 className="text-base font-medium mb-4 flex items-center gap-2">
                        <Music className="h-4 w-4 text-primary" /> Ambient Sound
                      </h4>
                      
                      <div className="space-y-5">
                        <div>
                          <label className="text-sm text-muted-foreground mb-3 block">Sound Selection</label>
                          <div className="grid grid-cols-2 gap-2.5">
                            {AMBIENT_SOUNDS.map(sound => (
                              <Button
                                key={sound.id}
                                variant={selectedSound === sound.id ? "secondary" : "outline"}
                                size="sm"
                                className={cn(
                                  "h-10 relative transition-all hover:shadow-md",
                                  selectedSound === sound.id && "bg-primary/20 font-medium border-primary/30 shadow-inner"
                                )}
                                onClick={() => setSelectedSound(sound.id)}
                              >
                                {selectedSound === sound.id && (
                                  <motion.div 
                                    layoutId="selectedSound"
                                    className="absolute inset-0 bg-primary/5 rounded-md"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                  />
                                )}
                                <span className="relative z-10">{sound.name}</span>
                              </Button>
                            ))}
                          </div>
                        </div>
                        
                        {selectedSound !== "none" && (
                          <>
                            <div>
                              <div className="flex justify-between mb-2">
                                <label className="text-sm text-muted-foreground">Volume</label>
                                <span className="text-sm font-medium bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                                  {soundVolume}%
                                </span>
                              </div>
                              <Slider 
                                value={[soundVolume]} 
                                min={0} 
                                max={100} 
                                step={5} 
                                onValueChange={values => setSoundVolume(values[0])}
                                className="py-1"
                              />
                            </div>
                            
                            {/* Audio testing controls */}
                            <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/10">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="text-sm font-medium">Test Selected Sound</h5>
                                <Button
                                  size="sm"
                                  variant={audioRef.current && !audioRef.current.paused ? "secondary" : "outline"}
                                  className={cn(
                                    "h-8 px-3 rounded-full transition-all",
                                    audioRef.current && !audioRef.current.paused && "bg-primary/20 border-primary/30"
                                  )}
                                  onClick={() => {
                                    if (audioRef.current) {
                                      if (!audioRef.current.paused) {
                                        audioRef.current.pause();
                                      } else {
                                        setSoundError(null);
                                        audioRef.current.play().catch(e => {
                                          console.error("Test play failed:", e);
                                          setSoundError(`Failed to play: ${e.message}`);
                                        });
                                      }
                                    }
                                  }}
                                  disabled={selectedSound === "none"}
                                >
                                  {audioRef.current && !audioRef.current.paused ? (
                                    <>
                                      <span className="animate-pulse bg-primary h-1.5 w-1.5 rounded-full mr-1.5"></span>
                                      <span>Playing</span>
                                    </>
                                  ) : "Test Play"}
                                </Button>
                              </div>
                              
                              {soundLoading && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse"></div>
                                  Loading sound...
                                </div>
                              )}
                              
                              {soundError && (
                                <p className="text-xs text-destructive mt-1 bg-destructive/10 p-1.5 rounded border border-destructive/20">
                                  {soundError}
                                </p>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    
                    {/* Break settings */}
                    <div className="bg-background/30 backdrop-blur-sm rounded-xl p-6 border border-border/20 shadow-sm">
                      <h4 className="text-base font-medium mb-4 flex items-center gap-2">
                        <Bell className="h-4 w-4 text-primary" /> Break Settings
                      </h4>
                      
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3 p-3 bg-primary/5 rounded-lg">
                          <span className="text-sm min-w-20">Duration</span>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 rounded-full"
                              onClick={() => setBreakTime(Math.max(1, breakTime - 1))}
                              disabled={breakTime <= 1}
                            >
                              -
                            </Button>
                            
                            <Input
                              type="number"
                              min={1}
                              max={30}
                              value={breakTime}
                              onChange={handleCustomBreakTimeChange}
                              className="w-16 text-center h-9 bg-background/50"
                            />
                            
                            <Button 
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 rounded-full"
                              onClick={() => setBreakTime(Math.min(30, breakTime + 1))}
                              disabled={breakTime >= 30}
                            >
                              +
                            </Button>
                            
                            <span className="text-sm text-muted-foreground ml-1">minutes</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3 p-3 bg-primary/5 rounded-lg">
                          <div className="flex-1">
                            <h5 className="text-sm font-medium">Auto-start</h5>
                            <p className="text-xs text-muted-foreground mt-0.5">Automatically start breaks and focus sessions</p>
                          </div>
                          <Switch
                            checked={autoStartBreaks}
                            onCheckedChange={setAutoStartBreaks}
                            className="data-[state=checked]:bg-primary"
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Visual settings */}
                    <div className="bg-background/30 backdrop-blur-sm rounded-xl p-6 border border-border/20 shadow-sm">
                      <h4 className="text-base font-medium mb-4 flex items-center gap-2">
                        <Settings className="h-4 w-4 text-primary" /> Visual Settings
                      </h4>
                      
                      <div className="flex items-center space-x-3 p-3 bg-primary/5 rounded-lg">
                        <div className="flex-1">
                          <h5 className="text-sm font-medium">Zen mode</h5>
                          <p className="text-xs text-muted-foreground mt-0.5">Minimalist interface during focus sessions</p>
                        </div>
                        <Switch
                          checked={zenMode}
                          onCheckedChange={setZenMode}
                          className="data-[state=checked]:bg-primary"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div>
              <Tabs defaultValue="suggested" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="suggested" className="font-medium">
                    Suggested
                  </TabsTrigger>
                  <TabsTrigger value="critical" className="font-medium">
                    Critical
                  </TabsTrigger>
                  <TabsTrigger value="important" className="font-medium">
                    Important
                  </TabsTrigger>
                  <TabsTrigger value="next" className="font-medium">
                    Next
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="suggested" className="space-y-4">
                  {suggestedTask ? (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Based on your current time and priorities:</p>
                      <TaskCard
                        key={suggestedTask.id}
                        task={suggestedTask}
                        onComplete={() => handleMarkComplete(suggestedTask.id)}
                        onFocus={() => handleFocusTask(suggestedTask)}
                        type="suggested"
                      />
                    </div>
                  ) : (
                    <div className="text-center p-8 border border-dashed rounded-lg">
                      <p className="text-muted-foreground">No tasks available. Time to relax or add new tasks!</p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="critical" className="space-y-4">
                  {criticalTasks.length > 0 ? (
                    criticalTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onComplete={() => handleMarkComplete(task.id)}
                        onFocus={() => handleFocusTask(task)}
                        type="critical"
                      />
                    ))
                  ) : (
                    <div className="text-center p-8 border border-dashed rounded-lg">
                      <p className="text-muted-foreground">No critical tasks. Great job!</p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="important" className="space-y-4">
                  {importantTasks.length > 0 ? (
                    importantTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onComplete={() => handleMarkComplete(task.id)}
                        onFocus={() => handleFocusTask(task)}
                        type="important"
                      />
                    ))
                  ) : (
                    <div className="text-center p-8 border border-dashed rounded-lg">
                      <p className="text-muted-foreground">No important tasks at the moment!</p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="next" className="space-y-4">
                  {nextTasks.length > 0 ? (
                    nextTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onComplete={() => handleMarkComplete(task.id)}
                        onFocus={() => handleFocusTask(task)}
                        type="next"
                      />
                    ))
                  ) : (
                    <div className="text-center p-8 border border-dashed rounded-lg">
                      <p className="text-muted-foreground">No next actions defined.</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}  
        </div>
      </Card>
    </motion.div>
  );
} 