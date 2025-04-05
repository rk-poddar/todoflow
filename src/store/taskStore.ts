import { notificationService } from '@/services/notificationService';
import { SearchService } from '@/services/search.service';
import { useNotificationStore } from '@/store/notificationStore';
import { format } from 'date-fns';
import { produce } from 'immer';
import { v4 as uuidv4 } from 'uuid';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useProjectStore } from './projectStore';

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in-progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  assignedTo?: string;
  position: number;
  focusSessions?: FocusSession[];
  completed: boolean;
  projectId?: string;
}

export interface FocusSession {
  id: string;
  startTime: Date;
  endTime: Date;
  duration: number; // in seconds
  completed: boolean;
  flowScore?: number; // 0-100 score indicating flow state quality
  interruptions?: number; // count of times focus was interrupted
  taskId: string;
}

// New interface for focus statistics
export interface FocusStats {
  totalFocusTime: number;
  totalSessions: number;
  completedSessions: number;
  averageSessionLength: number;
  longestSession: number;
  averageFlowScore: number;
  focusTimeByDay: { date: string; duration: number }[];
  mostProductiveHour: number;
  mostProductiveDay: string;
}

interface TaskStore {
  tasks: Task[];
  focusSessions: FocusSession[]; // Global record of all focus sessions
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'position'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  reorderTasks: (activeId: string, overId: string) => void;
  getTasksByStatus: (status: TaskStatus) => Task[];
  getTasksByPriority: (priority: TaskPriority) => Task[];
  getTasksDueToday: () => Task[];
  getTasksDueThisWeek: () => Task[];
  getTasksAssignedTo: (userId: string) => Task[];
  startFocusSession: (taskId: string) => string;
  endFocusSession: (taskId: string, sessionId: string, completed: boolean, flowScore?: number) => void;
  updateFocusSession: (taskId: string, sessionId: string, updates: Partial<FocusSession>) => void;
  getTotalFocusTime: () => number;
  getFocusTimeByDay: (days: number) => { date: string; duration: number }[];
  getFocusStats: () => FocusStats;
  getFocusSessionsForTask: (taskId: string) => FocusSession[];
  getMostProductiveTimes: () => { hour: number; productivity: number }[];
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      focusSessions: [],
      
      setTasks: (tasks) => {
        set({ tasks });
        // Start checking notifications with updated tasks
        notificationService.startChecking(tasks);
        // Sync tasks with Meilisearch
        SearchService.addDocuments('TASKS', tasks);
        // Update project completion percentages
        const updateProjectCompletion = useProjectStore.getState().updateProjectCompletionFromTasks;
        updateProjectCompletion(tasks);
      },
      
      addTask: (taskData) => {
        const { tasks } = get();
        const tasksInSameStatus = tasks.filter(t => t.status === taskData.status);
        const highestPosition = tasksInSameStatus.length > 0 
          ? Math.max(...tasksInSameStatus.map(t => t.position)) 
          : -1;
          
        const task: Task = {
          id: uuidv4(),
          ...taskData,
          position: highestPosition + 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          completed: false,
          priority: taskData.priority || 'medium',
        };
        
        const newTasks = [...tasks, task];
        
        set(() => ({ tasks: newTasks }));
        
        // Start checking notifications with updated tasks
        notificationService.startChecking(newTasks);
        // Sync new task with Meilisearch
        SearchService.addDocuments('TASKS', [task]);
        // Update project completion percentages
        const updateProjectCompletion = useProjectStore.getState().updateProjectCompletionFromTasks;
        updateProjectCompletion(newTasks);
      },
      
      updateTask: (id, updatedTask) => {
        const { tasks } = get();
        const oldTask = tasks.find(task => task.id === id);
        
        if (oldTask && updatedTask.status && updatedTask.status !== oldTask.status) {
          const tasksInNewStatus = tasks.filter(t => t.status === updatedTask.status);
          const highestPosition = tasksInNewStatus.length > 0 
            ? Math.max(...tasksInNewStatus.map(t => t.position)) 
            : -1;
            
          updatedTask.position = highestPosition + 1;
        }
        
        const updatedTasks = tasks.map((task) =>
          task.id === id
            ? { ...task, ...updatedTask, updatedAt: new Date() }
            : task
        );
        
        set(() => ({ tasks: updatedTasks }));
        
        // Start checking notifications with updated tasks
        notificationService.startChecking(updatedTasks);
        // Sync updated task with Meilisearch
        const updatedTaskWithId = { ...updatedTask, id };
        SearchService.updateDocuments('TASKS', [updatedTaskWithId]);
        // Update project completion percentages
        const updateProjectCompletion = useProjectStore.getState().updateProjectCompletionFromTasks;
        updateProjectCompletion(updatedTasks);
      },
      
      deleteTask: (id) => {
        const { tasks } = get();
        const updatedTasks = tasks.filter((task) => task.id !== id);
        
        set(() => ({ tasks: updatedTasks }));
        
        // Start checking notifications with updated tasks
        notificationService.startChecking(updatedTasks);
        // Sync deleted task with Meilisearch
        SearchService.deleteDocuments('TASKS', [id]);
        // Update project completion percentages
        const updateProjectCompletion = useProjectStore.getState().updateProjectCompletionFromTasks;
        updateProjectCompletion(updatedTasks);
      },
      
      completeTask: (id) => {
        const { tasks } = get();
        const oldTask = tasks.find(task => task.id === id);
        
        if (oldTask && oldTask.status !== 'completed') {
          const completedTasks = tasks.filter(t => t.status === 'completed');
          const highestPosition = completedTasks.length > 0 
            ? Math.max(...completedTasks.map(t => t.position)) 
            : -1;
            
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === id
                ? { 
                    ...task, 
                    status: 'completed', 
                    position: highestPosition + 1,
                    updatedAt: new Date() 
                  }
                : task
            ),
          }));
        } else if (oldTask && oldTask.status === 'completed') {
          const todoTasks = tasks.filter(t => t.status === 'todo');
          const highestPosition = todoTasks.length > 0 
            ? Math.max(...todoTasks.map(t => t.position)) 
            : -1;
            
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === id
                ? { 
                    ...task, 
                    status: 'todo', 
                    position: highestPosition + 1,
                    updatedAt: new Date() 
                  }
                : task
            ),
          }));
        }
        // Start checking notifications with updated tasks
        notificationService.startChecking(get().tasks);
        // After updating the task status, update project completion
        const updateProjectCompletion = useProjectStore.getState().updateProjectCompletionFromTasks;
        updateProjectCompletion(get().tasks);
      },
      
      reorderTasks: (activeId, overId) => {
        set(
          produce((state: { tasks: Task[] }) => {
            // Find the tasks
            const activeTask = state.tasks.find(task => task.id === activeId);
            const overTask = state.tasks.find(task => task.id === overId);
            
            // Make sure active task exists
            if (!activeTask) {
              console.error("Could not find active task for reordering:", activeId);
              return; 
            }

            // Handle dropping on status containers
            if (['todo', 'in-progress', 'completed'].includes(overId)) {
              // This is a status container, change the task status
              const newStatus = overId as TaskStatus;
              
              if (activeTask.status !== newStatus) {
                console.log(`Changing task status from ${activeTask.status} to ${newStatus}`);
                
                // Get tasks in the target status column and find the highest position
                const tasksInTargetStatus = state.tasks
                  .filter(task => task.status === newStatus);
                
                const highestPosition = tasksInTargetStatus.length > 0 
                  ? Math.max(...tasksInTargetStatus.map(t => t.position)) 
                  : -1;
                
                // Update the task status and position
                activeTask.status = newStatus;
                activeTask.position = highestPosition + 1;
                activeTask.updatedAt = new Date();
                return;
              }
            }
            
            // Handle dropping on another task
            if (!overTask) {
              console.error("Could not find over task for reordering:", overId);
              return;
            }
            
            // If tasks have different statuses, update the status to match the target
            if (activeTask.status !== overTask.status) {
              console.log(`Changing task status from ${activeTask.status} to ${overTask.status}`);
              activeTask.status = overTask.status;
            }
            
            console.log("Reordering tasks in status:", activeTask.status);
            
            // Get tasks in the same status column and sort them
            const tasksInSameStatus = state.tasks
              .filter(task => task.status === activeTask.status)
              .sort((a, b) => a.position - b.position);
            
            const activeIndex = tasksInSameStatus.findIndex(task => task.id === activeId);
            const overIndex = tasksInSameStatus.findIndex(task => task.id === overId);
            
            if (activeIndex === -1 || overIndex === -1) {
              console.error("Could not find task indexes for reordering:", { activeIndex, overIndex });
              return;
            }
            
            console.log("Reordering from index", activeIndex, "to", overIndex);
            
            // Reorder the tasks array
            const reorderedTasks = [...tasksInSameStatus];
            const [movedTask] = reorderedTasks.splice(activeIndex, 1);
            reorderedTasks.splice(overIndex, 0, movedTask);
            
            // Update positions for all tasks in this status
            reorderedTasks.forEach((task, index) => {
              const taskToUpdate = state.tasks.find(t => t.id === task.id);
              if (taskToUpdate) {
                taskToUpdate.position = index;
                taskToUpdate.updatedAt = new Date();
              }
            });
            
            console.log("Reordering complete. New positions:", 
              reorderedTasks.map(t => ({ id: t.id, title: t.title, position: t.position }))
            );
          })
        );
        // Start checking notifications with updated tasks
        notificationService.startChecking(get().tasks);
      },
      
      startFocusSession: (taskId) => {
        const sessionId = crypto.randomUUID();
        const now = new Date();
        
        console.log('Creating new focus session:', sessionId, 'for task:', taskId);
        
        const newSession: FocusSession = {
          id: sessionId,
          startTime: now,
          endTime: now, // Will be updated when session ends
          duration: 0,  // Will be calculated when session ends
          completed: false,
          taskId
        };
        
        set((state) => ({
          focusSessions: [...state.focusSessions, newSession],
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? { 
                  ...task, 
                  focusSessions: [...(task.focusSessions || []), newSession]
                }
              : task
          ),
        }));
        
        return sessionId;
      },
      
      endFocusSession: (taskId, sessionId, completed, flowScore = 0) => {
        const now = new Date();
        
        console.log('Ending focus session:', sessionId, 'for task:', taskId, 'completed:', completed);
        
        set((state) => {
          // Update in the global sessions list
          const updatedGlobalSessions = state.focusSessions.map(session => {
            if (session.id !== sessionId) return session;
            
            const startTime = new Date(session.startTime);
            const duration = Math.floor((now.getTime() - startTime.getTime()) / 1000);
            
            console.log(`Focus session duration: ${duration}s`);
            
            return {
              ...session,
              endTime: now,
              duration,
              completed,
              flowScore
            };
          });
          
          // Update in the task
          const updatedTasks = state.tasks.map((task) => {
            if (task.id !== taskId || !task.focusSessions?.length) return task;
            
            const sessions = task.focusSessions.map(session => {
              if (session.id !== sessionId) return session;
              
              const startTime = new Date(session.startTime);
              const duration = Math.floor((now.getTime() - startTime.getTime()) / 1000);
              
              return {
                ...session,
                endTime: now,
                duration,
                completed,
                flowScore
              };
            });
            
            return {
              ...task,
              focusSessions: sessions,
              updatedAt: now
            };
          });
          
          return { 
            tasks: updatedTasks,
            focusSessions: updatedGlobalSessions
          };
        });
        
        // Start checking notifications with updated tasks
        notificationService.startChecking(get().tasks);
      },
      
      updateFocusSession: (taskId, sessionId, updates) => {
        set((state) => {
          // Update in the global sessions list
          const updatedGlobalSessions = state.focusSessions.map(session => {
            if (session.id !== sessionId) return session;
            return { ...session, ...updates };
          });
          
          // Update in the task
          const updatedTasks = state.tasks.map((task) => {
            if (task.id !== taskId || !task.focusSessions?.length) return task;
            
            const sessions = task.focusSessions.map(session => {
              if (session.id !== sessionId) return session;
              return { ...session, ...updates };
            });
            
            return {
              ...task,
              focusSessions: sessions,
              updatedAt: new Date()
            };
          });
          
          return { 
            tasks: updatedTasks,
            focusSessions: updatedGlobalSessions
          };
        });
      },
      
      getTotalFocusTime: () => {
        const { focusSessions } = get();
        
        return focusSessions.reduce((total, session) => {
          // Make sure the duration is a valid number
          const sessionDuration = typeof session.duration === 'number' && !isNaN(session.duration) 
            ? session.duration 
            : 0;
          
          return total + sessionDuration;
        }, 0);
      },
      
      getFocusTimeByDay: (days) => {
        const { focusSessions } = get();
        const result: { date: string; duration: number }[] = [];
        
        // Create date objects for the requested number of days
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        for (let i = 0; i < days; i++) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          
          const dateStr = format(date, 'yyyy-MM-dd');
          result.unshift({ date: dateStr, duration: 0 });
        }
        
        // Calculate focus time for each date
        focusSessions.forEach(session => {
          const sessionDate = new Date(session.endTime);
          sessionDate.setHours(0, 0, 0, 0);
          
          const dateStr = format(sessionDate, 'yyyy-MM-dd');
          const index = result.findIndex(item => item.date === dateStr);
          
          if (index !== -1) {
            result[index].duration += session.duration;
          }
        });
        
        return result;
      },
      
      getFocusStats: () => {
        const { focusSessions } = get();
        
        // Default empty stats
        const emptyStats: FocusStats = {
          totalFocusTime: 0,
          totalSessions: 0,
          completedSessions: 0,
          averageSessionLength: 0,
          longestSession: 0,
          averageFlowScore: 0,
          focusTimeByDay: [],
          mostProductiveHour: 0,
          mostProductiveDay: 'Monday'
        };
        
        // If no sessions, return empty stats
        if (!focusSessions.length) return emptyStats;
        
        // Calculate total focus time and session counts
        const totalFocusTime = focusSessions.reduce((total, session) => total + (session.duration || 0), 0);
        const totalSessions = focusSessions.length;
        const completedSessions = focusSessions.filter(s => s.completed).length;
        
        // Calculate average and longest sessions
        const validDurations = focusSessions.map(s => s.duration || 0).filter(d => d > 0);
        const averageSessionLength = validDurations.length 
          ? validDurations.reduce((sum, duration) => sum + duration, 0) / validDurations.length 
          : 0;
        const longestSession = validDurations.length ? Math.max(...validDurations) : 0;
        
        // Calculate average flow score
        const validFlowScores = focusSessions
          .map(s => s.flowScore || 0)
          .filter(score => score > 0);
        const averageFlowScore = validFlowScores.length 
          ? validFlowScores.reduce((sum, score) => sum + score, 0) / validFlowScores.length 
          : 0;
        
        // Get focus time by day for last 7 days
        const focusTimeByDay = get().getFocusTimeByDay(7);
        
        // Calculate most productive hour
        const hourlyProductivity: Record<number, number> = {};
        
        focusSessions.forEach(session => {
          const hour = new Date(session.startTime).getHours();
          hourlyProductivity[hour] = (hourlyProductivity[hour] || 0) + (session.duration || 0);
        });
        
        let mostProductiveHour = 0;
        let maxProductivity = 0;
        
        Object.entries(hourlyProductivity).forEach(([hour, productivity]) => {
          if (productivity > maxProductivity) {
            maxProductivity = productivity;
            mostProductiveHour = parseInt(hour);
          }
        });
        
        // Calculate most productive day of week
        const dailyProductivity: Record<string, number> = {
          'Sunday': 0, 'Monday': 0, 'Tuesday': 0, 'Wednesday': 0, 
          'Thursday': 0, 'Friday': 0, 'Saturday': 0
        };
        
        focusSessions.forEach(session => {
          const dayOfWeek = new Date(session.startTime).toLocaleDateString('en-US', { weekday: 'long' });
          dailyProductivity[dayOfWeek] = (dailyProductivity[dayOfWeek] || 0) + (session.duration || 0);
        });
        
        let mostProductiveDay = 'Monday';
        maxProductivity = 0;
        
        Object.entries(dailyProductivity).forEach(([day, productivity]) => {
          if (productivity > maxProductivity) {
            maxProductivity = productivity;
            mostProductiveDay = day;
          }
        });
        
        return {
          totalFocusTime,
          totalSessions,
          completedSessions,
          averageSessionLength,
          longestSession,
          averageFlowScore,
          focusTimeByDay,
          mostProductiveHour,
          mostProductiveDay
        };
      },
      
      getFocusSessionsForTask: (taskId) => {
        const { tasks } = get();
        const task = tasks.find(t => t.id === taskId);
        
        if (!task || !task.focusSessions) return [];
        return task.focusSessions;
      },
      
      getMostProductiveTimes: () => {
        const { focusSessions } = get();
        const hourlyStats: Record<number, number> = {};
        
        // Initialize all hours
        for (let i = 0; i < 24; i++) {
          hourlyStats[i] = 0;
        }
        
        // Aggregate duration by hour
        focusSessions.forEach(session => {
          const hour = new Date(session.startTime).getHours();
          hourlyStats[hour] += session.duration || 0;
        });
        
        // Convert to array for easier consumption
        return Object.entries(hourlyStats).map(([hour, productivity]) => ({
          hour: parseInt(hour),
          productivity
        })).sort((a, b) => a.hour - b.hour);
      },
      
      getTasksByStatus: (status) => {
        const { tasks } = get();
        return tasks.filter(task => task.status === status);
      },
      
      getTasksByPriority: (priority) => {
        const { tasks } = get();
        return tasks.filter(task => task.priority === priority);
      },
      
      getTasksDueToday: () => {
        const { tasks } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        return tasks.filter(task => {
          if (!task.dueDate) return false;
          
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);
          
          return dueDate >= today && dueDate < tomorrow;
        });
      },
      
      getTasksDueThisWeek: () => {
        const { tasks } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(today);
        endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
        
        return tasks.filter(task => {
          if (!task.dueDate) return false;
          
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);
          
          return dueDate >= today && dueDate <= endOfWeek;
        });
      },
      
      getTasksAssignedTo: (userId) => {
        const { tasks } = get();
        return tasks.filter(task => task.assignedTo === userId);
      },
    }),
    {
      name: 'task-storage',
    }
  )
);
// Initialize notification checking when the store is created
const store = useTaskStore.getState();
const { enabled } = useNotificationStore.getState();
if (enabled) {
  notificationService.startChecking(store.tasks);
}

// Subscribe to notification state changes
useNotificationStore.subscribe((state) => {
  if (state.enabled) {
    notificationService.startChecking(store.tasks);
  } else {
    notificationService.stopChecking();
  }
});

