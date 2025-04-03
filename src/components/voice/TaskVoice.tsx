import { AlertCircle, Calendar, CheckCircle2, Clock, Pause, Play, StopCircle, Volume2 } from "lucide-react";
import React, { useEffect, useState } from 'react';
import type { Task } from "../../store/taskStore";
import { useTaskStore } from "../../store/taskStore";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Progress } from "../ui/progress";
import { Skeleton } from "../ui/skeleton";
import { useToast } from "../ui/use-toast";

interface TaskVoiceProps {
  taskId?: string;
  mode?: 'single' | 'summary';
}

export const TaskVoice: React.FC<TaskVoiceProps> = ({ taskId, mode = 'single' }) => {
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  
  const tasks = useTaskStore((state) => state.tasks);
  const task = taskId ? tasks.find(t => t.id === taskId) : null;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-500 bg-red-100';
      case 'medium': return 'text-yellow-500 bg-yellow-100';
      case 'low': return 'text-green-500 bg-green-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const generateTaskSpeech = async (text: string) => {
    const API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;
    
    if (!API_KEY) {
      toast({
        title: "Configuration Error",
        description: "ElevenLabs API key is not configured. Please add VITE_ELEVENLABS_API_KEY to your environment variables.",
        variant: "destructive",
      });
      return null;
    }

    try {
      setIsLoading(true);
      const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': API_KEY,
        },
        body: JSON.stringify({
          text,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('ElevenLabs API Error:', errorData);
        throw new Error(errorData.detail || 'Failed to generate speech');
      }

      const audioBlob = await response.blob();
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
      return url;
    } catch (error) {
      console.error('Error generating speech:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate voice output. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const generateSummary = () => {
    const todaysTasks = useTaskStore.getState().getTasksDueToday();

    if (todaysTasks.length === 0) {
      return generateTaskSpeech("You have no tasks scheduled for today.");
    }

    // Group tasks by priority
    const priorityGroups = {
      high: todaysTasks.filter(t => t.priority === 'high'),
      medium: todaysTasks.filter(t => t.priority === 'medium'),
      low: todaysTasks.filter(t => t.priority === 'low')
    };

    const formatTime = (date: Date) => {
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    };

    let summaryText = `Here's your task summary for today. You have ${todaysTasks.length} tasks in total. `;

    // Add completion status summary
    const completedTasks = todaysTasks.filter(t => t.status === 'completed');
    summaryText += `${completedTasks.length} tasks are completed and ${todaysTasks.length - completedTasks.length} are pending. `;

    // Add priority-based summaries
    if (priorityGroups.high.length > 0) {
      summaryText += `\nHigh Priority Tasks: ${priorityGroups.high.map((t, index) => {
        const dueTime = new Date(t.dueDate!);
        return `Task ${index + 1}: ${t.title}${t.status === 'completed' ? ' (Completed)' : ''}, due at ${formatTime(dueTime)}. ${t.description || ''}`
      }).join('. ')}`;
    }

    if (priorityGroups.medium.length > 0) {
      summaryText += `\nMedium Priority Tasks: ${priorityGroups.medium.map((t, index) => {
        const dueTime = new Date(t.dueDate!);
        return `Task ${index + 1}: ${t.title}${t.status === 'completed' ? ' (Completed)' : ''}, due at ${formatTime(dueTime)}. ${t.description || ''}`
      }).join('. ')}`;
    }

    if (priorityGroups.low.length > 0) {
      summaryText += `\nLow Priority Tasks: ${priorityGroups.low.map((t, index) => {
        const dueTime = new Date(t.dueDate!);
        return `Task ${index + 1}: ${t.title}${t.status === 'completed' ? ' (Completed)' : ''}, due at ${formatTime(dueTime)}. ${t.description || ''}`
      }).join('. ')}`;
    }

    // Add overdue tasks if any
    const overdueTasks = todaysTasks.filter(t => {
      const dueTime = new Date(t.dueDate!);
      return t.status !== 'completed' && dueTime < new Date();
    });

    if (overdueTasks.length > 0) {
      summaryText += `\nAttention: You have ${overdueTasks.length} overdue tasks that need immediate attention: ${
        overdueTasks.map(t => t.title).join(', ')
      }.`;
    }

    return generateTaskSpeech(summaryText);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTimeStatus = (dueDate: Date) => {
    const now = new Date();
    const timeDiff = dueDate.getTime() - now.getTime();
    const minutesDiff = Math.floor(timeDiff / (1000 * 60));
    const hoursDiff = Math.floor(minutesDiff / 60);
    const daysDiff = Math.floor(hoursDiff / 24);
    
    if (timeDiff < 0) {
      // Handle overdue cases
      if (Math.abs(minutesDiff) < 60) {
        return `overdue by ${Math.abs(minutesDiff)} ${Math.abs(minutesDiff) === 1 ? 'minute' : 'minutes'}`;
      } else if (Math.abs(hoursDiff) < 24) {
        return `overdue by ${Math.abs(hoursDiff)} ${Math.abs(hoursDiff) === 1 ? 'hour' : 'hours'}`;
      } else {
        return `overdue by ${Math.abs(daysDiff)} ${Math.abs(daysDiff) === 1 ? 'day' : 'days'}`;
      }
    } else {
      // Handle upcoming cases
      if (minutesDiff < 60) {
        return `due in ${minutesDiff} ${minutesDiff === 1 ? 'minute' : 'minutes'}`;
      } else if (hoursDiff < 24) {
        return `due in ${hoursDiff} ${hoursDiff === 1 ? 'hour' : 'hours'}`;
      } else {
        return `due in ${daysDiff} ${daysDiff === 1 ? 'day' : 'days'}`;
      }
    }
  };

  const generateTaskDetailSpeech = async (task: Task) => {
    const dueDate = new Date(task.dueDate!);
    const timeStatus = getTimeStatus(dueDate);
    
    let taskDetails = `Task: ${task.title}. `;
    
    // Add priority information
    taskDetails += `This is a ${task.priority} priority task. `;
    
    // Add status
    taskDetails += task.status === 'completed' ? 
      'This task has been completed. ' : 
      'This task is still pending. ';
    
    // Add description if available
    if (task.description) {
      taskDetails += `Task description: ${task.description}. `;
    }
    
    // Add due date and time information
    taskDetails += `Due on ${formatDate(dueDate)} at ${formatTime(dueDate)}. `;
    taskDetails += `This task is ${timeStatus}. `;

    // Add focus sessions information if available
    if (task.focusSessions && task.focusSessions.length > 0) {
      const totalMinutes = task.focusSessions.reduce((acc, session) => acc + session.duration, 0);
      taskDetails += `You have spent ${totalMinutes} minutes working on this task across ${task.focusSessions.length} focus sessions. `;
    }

    return generateTaskSpeech(taskDetails);
  };

  const handlePlay = async () => {
    // If already playing, pause the current audio
    if (isPlaying && currentAudio) {
      currentAudio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      let url = audioUrl;
      
      // Generate new audio if needed
      if (!url) {
        if (mode === 'summary') {
          url = await generateSummary();
        } else if (task) {
          url = await generateTaskDetailSpeech(task);
        }
      }

      if (url) {
        // If we have a current audio instance, resume it
        if (currentAudio) {
          await currentAudio.play();
          setIsPlaying(true);
          return;
        }

        // Create new audio instance
        const audio = new Audio(url);
        setCurrentAudio(audio);

        // Start playback
        await audio.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error playing audio:', error);
      toast({
        title: "Error",
        description: "Failed to play audio. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleStop = () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      setIsPlaying(false);
      setPlaybackProgress(0);
      setCurrentAudio(null);
      setAudioUrl(null); // Reset the audio URL
    }
  };

  // Set up audio event listeners
  useEffect(() => {
    if (currentAudio) {
      const handleTimeUpdate = () => {
        const progress = (currentAudio.currentTime / currentAudio.duration) * 100;
        setPlaybackProgress(progress);
      };

      const handleAudioEnded = () => {
        setIsPlaying(false);
        setPlaybackProgress(0);
        setCurrentAudio(null);
        setAudioUrl(null); // Reset the audio URL when audio ends
      };

      currentAudio.addEventListener('timeupdate', handleTimeUpdate);
      currentAudio.addEventListener('ended', handleAudioEnded);

      return () => {
        currentAudio.removeEventListener('timeupdate', handleTimeUpdate);
        currentAudio.removeEventListener('ended', handleAudioEnded);
        currentAudio.pause();
        currentAudio.currentTime = 0;
        setCurrentAudio(null);
      };
    }
  }, [currentAudio]);

  const renderTaskSummary = () => {
    const todaysTasks = useTaskStore.getState().getTasksDueToday();
    const completedTasks = todaysTasks.filter(t => t.status === 'completed');
    const overdueTasks = todaysTasks.filter(t => {
      const dueTime = new Date(t.dueDate!);
      return t.status !== 'completed' && dueTime < new Date();
    });

    return (
      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Today's Tasks</span>
          </div>
          <Badge variant="outline" className="px-2 py-0.5">
            {todaysTasks.length} Total
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100 border border-green-200 shadow-sm">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 mb-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </div>
            <span className="text-lg font-semibold text-green-600">{completedTasks.length}</span>
            <span className="text-xs text-green-600 font-medium">Completed</span>
          </div>
          
          <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 shadow-sm">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-100 mb-1">
              <Clock className="h-4 w-4 text-yellow-600" />
            </div>
            <span className="text-lg font-semibold text-yellow-600">{todaysTasks.length - completedTasks.length}</span>
            <span className="text-xs text-yellow-600 font-medium">Pending</span>
          </div>
          
          <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-gradient-to-br from-red-50 to-red-100 border border-red-200 shadow-sm">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-red-100 mb-1">
              <AlertCircle className="h-4 w-4 text-red-600" />
            </div>
            <span className="text-lg font-semibold text-red-600">{overdueTasks.length}</span>
            <span className="text-xs text-red-600 font-medium">Overdue</span>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : (
          <Progress value={playbackProgress} className="w-full" />
        )}
      </div>
    );
  };

  return (
    <Card className="p-4">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Volume2 className="h-5 w-5 text-muted-foreground" />
          <div className="flex-1">
            <h3 className="text-sm font-medium">
              {mode === 'summary' ? 'Daily Task Summary' : task?.title}
            </h3>
            <p className="text-sm text-muted-foreground">
              {mode === 'summary' 
                ? 'Listen to your tasks for today' 
                : 'Click play to hear task details'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePlay}
              disabled={isLoading}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            {currentAudio && (
              <Button
                variant="outline"
                size="icon"
                onClick={handleStop}
              >
                <StopCircle className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {mode === 'summary' && renderTaskSummary()}
        
        {mode === 'single' && task && (
          <div className="mt-2 space-y-3">
            <div className="flex items-center gap-2">
              <Badge className={getPriorityColor(task.priority)}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
              </Badge>
              {task.status === 'completed' ? (
                <Badge variant="outline" className="text-green-500">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Completed
                </Badge>
              ) : (
                <Badge variant="outline" className="text-yellow-500">
                  <Clock className="h-3 w-3 mr-1" />
                  {getTimeStatus(new Date(task.dueDate!))}
                </Badge>
              )}
            </div>

            {task.description && (
              <p className="text-sm text-muted-foreground">
                {task.description}
              </p>
            )}

            <div className="text-xs text-muted-foreground">
              Due: {formatDate(new Date(task.dueDate!))} at {formatTime(new Date(task.dueDate!))}
            </div>

            {task.focusSessions && task.focusSessions.length > 0 && (
              <div className="text-xs text-muted-foreground">
                Focus Sessions: {task.focusSessions.length} ({task.focusSessions.reduce((acc, session) => acc + session.duration, 0)} minutes total)
              </div>
            )}

            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : (
              <Progress value={playbackProgress} className="w-full" />
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export default TaskVoice;