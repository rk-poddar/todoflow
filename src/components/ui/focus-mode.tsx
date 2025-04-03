import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Task, useTaskStore } from "@/store/taskStore";
import { motion } from "framer-motion";
import { CheckCircle, Clock, Focus, Lightbulb, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface FocusModeProps {
  onClose: () => void;
}

export function FocusMode({ onClose }: FocusModeProps) {
  const [focusTime, setFocusTime] = useState(25); // Default 25 min
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(focusTime * 60); // In seconds
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [showPomodoro, setShowPomodoro] = useState(false);
  const [customTime, setCustomTime] = useState("");
  const timerRef = useRef<number | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  
  const { tasks, completeTask, startFocusSession, endFocusSession } = useTaskStore();
  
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
  
  // Reset timer when focusTime changes
  useEffect(() => {
    setTimeLeft(focusTime * 60);
  }, [focusTime]);
  
  // Handle the timer
  useEffect(() => {
    if (timerRunning) {
      console.log('Starting timer interval with', timeLeft, 'seconds left');
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            console.log('Timer completed, ending focus session');
            setTimerRunning(false);
            
            // End the focus session when timer completes
            if (currentTask && sessionIdRef.current) {
              console.log('Timer completed focus session:', sessionIdRef.current, 'for task:', currentTask.id);
              // Mark as completed since timer finished
              endFocusSession(currentTask.id, sessionIdRef.current, true);
              sessionIdRef.current = null;
            }
            
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      // Clear the interval when timer is stopped
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Cleanup function when component unmounts
    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [timerRunning, currentTask, endFocusSession, timeLeft]);
  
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
    if (currentTask) {
      // Start a new focus session
      const newSessionId = startFocusSession(currentTask.id);
      sessionIdRef.current = newSessionId;
      console.log('Started focus session:', newSessionId, 'for task:', currentTask.id);
      setTimerRunning(true);
    }
  };
  
  const pauseTimer = () => {
    setTimerRunning(false);
    
    // End the current focus session when paused
    if (currentTask && sessionIdRef.current) {
      console.log('Paused focus session:', sessionIdRef.current, 'for task:', currentTask.id);
      endFocusSession(currentTask.id, sessionIdRef.current, false);
      sessionIdRef.current = null;
    }
  };
  
  const resetTimer = () => {
    setTimerRunning(false);
    setTimeLeft(focusTime * 60);
    
    // End any active focus session when reset
    if (currentTask && sessionIdRef.current) {
      endFocusSession(currentTask.id, sessionIdRef.current, false);
      sessionIdRef.current = null;
    }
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
      setTimerRunning(false);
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
    // Reset timer when focusing on a new task
    resetTimer();
  };
  
  const handleCustomTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numeric input
    if (/^\d*$/.test(value)) {
      setCustomTime(value);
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
    }
  };
  
  // Handle closing the focus mode
  const handleClose = () => {
    // End any active focus session when closing
    if (currentTask && sessionIdRef.current) {
      endFocusSession(currentTask.id, sessionIdRef.current, false);
      sessionIdRef.current = null;
    }
    
    onClose();
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <Card className="w-full max-w-2xl rounded-lg shadow-lg overflow-hidden relative">
        <div className="absolute top-4 right-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="rounded-full h-8 w-8"
          >
            <XCircle className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Focus className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Focus Mode</h2>
          </div>
          
          {showPomodoro && currentTask ? (
            <div className="space-y-6">
              <Button
                variant="ghost"
                onClick={() => {
                  // End any active focus session when going back
                  if (sessionIdRef.current) {
                    endFocusSession(currentTask.id, sessionIdRef.current, false);
                    sessionIdRef.current = null;
                  }
                  setShowPomodoro(false);
                  setTimerRunning(false);
                }}
                className="mb-2"
              >
                ← Back to tasks
              </Button>
              
              <div className="text-center space-y-4">
                <h3 className="text-xl font-semibold">Currently focusing on:</h3>
                <p className="text-2xl font-bold">{currentTask.title}</p>
                
                <div className="mt-8 flex flex-col items-center justify-center gap-4">
                  <div className="text-5xl font-bold tabular-nums">
                    {formatTime(timeLeft)}
                  </div>
                  
                  <div className="flex gap-3 mt-4">
                    <Button
                      variant={timerRunning ? "outline" : "default"}
                      onClick={() => {
                        if (timerRunning) {
                          pauseTimer();
                        } else {
                          startTimer();
                        }
                      }}
                    >
                      {timerRunning ? "Pause" : "Start Focus"}
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={resetTimer}
                    >
                      Reset
                    </Button>
                  </div>
                  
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
                </div>
                
                <div className="mt-6 border-t pt-4">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Lightbulb className="h-4 w-4" />
                    <p className="text-sm">Focus deeply on one task at a time for better productivity</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <Tabs defaultValue="critical" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="critical" className="font-medium">
                    Critical
                  </TabsTrigger>
                  <TabsTrigger value="important" className="font-medium">
                    Important
                  </TabsTrigger>
                  <TabsTrigger value="next" className="font-medium">
                    Next Actions
                  </TabsTrigger>
                </TabsList>
                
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
                      <p className="text-muted-foreground">No important tasks at the moment.</p>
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
                      <p className="text-muted-foreground">No upcoming tasks.</p>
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

interface TaskCardProps {
  task: Task;
  onComplete: () => void;
  onFocus: () => void;
  type: 'critical' | 'important' | 'next';
}

function TaskCard({ task, onComplete, onFocus, type }: TaskCardProps) {
  const borderColor = {
    critical: 'border-red-500/50 hover:border-red-500',
    important: 'border-yellow-500/50 hover:border-yellow-500',
    next: 'border-blue-500/50 hover:border-blue-500',
  };
  
  return (
    <div className={cn(
      'p-4 border rounded-lg flex justify-between items-center transition-colors',
      borderColor[type]
    )}>
      <div className="flex-1 min-w-0">
        <h3 className="font-medium truncate mb-1">{task.title}</h3>
        {task.dueDate && (
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="h-3.5 w-3.5 mr-1" />
            {new Date(task.dueDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric'
            })}
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-2 ml-4">
        <Button 
          variant="outline" 
          size="sm"
          onClick={onComplete}
          className="h-8 px-2"
        >
          <CheckCircle className="h-4 w-4" />
        </Button>
        
        <Button 
          variant="default" 
          size="sm"
          onClick={onFocus}
          className="h-8"
        >
          Focus
        </Button>
      </div>
    </div>
  );
} 