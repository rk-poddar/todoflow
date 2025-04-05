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
}

interface TaskStore {
  tasks: Task[];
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
  endFocusSession: (taskId: string, sessionId: string, completed: boolean) => void;
  getTotalFocusTime: () => number;
  getFocusTimeByDay: (days: number) => { date: string; duration: number }[];
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      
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
        
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? { 
                  ...task, 
                  focusSessions: [...(task.focusSessions || []), {
                    id: sessionId,
                    startTime: now,
                    endTime: now, // Will be updated when session ends
                    duration: 0,  // Will be calculated when session ends
                    completed: false
                  }]
                }
              : task
          ),
        }));
        
        return sessionId;
      },
      
      endFocusSession: (taskId, sessionId, completed) => {
        const now = new Date();
        
        console.log('Ending focus session:', sessionId, 'for task:', taskId, 'completed:', completed);
        
        set((state) => {
          const updatedTasks = state.tasks.map((task) => {
            if (task.id !== taskId || !task.focusSessions?.length) return task;
            
            const sessions = task.focusSessions.map(session => {
              if (session.id !== sessionId) return session;
              
              const startTime = new Date(session.startTime);
              const duration = Math.floor((now.getTime() - startTime.getTime()) / 1000);
              
              console.log(`Focus session duration: ${duration}s`);
              
              return {
                ...session,
                endTime: now,
                duration,
                completed
              };
            });
            
            return {
              ...task,
              focusSessions: sessions,
              updatedAt: now
            };
          });
          
          return { tasks: updatedTasks };
        });
        // Start checking notifications with updated tasks
        notificationService.startChecking(get().tasks);
      },
      
      getTotalFocusTime: () => {
        const { tasks } = get();
        
        console.log('Focus sessions in all tasks:', tasks.map(task => ({
          taskId: task.id,
          taskTitle: task.title,
          hasFocusSessions: !!task.focusSessions,
          focusSessionsCount: task.focusSessions?.length || 0,
          totalDuration: task.focusSessions?.reduce((acc, session) => acc + session.duration, 0) || 0
        })));
        
        return tasks.reduce((total, task) => {
          if (!task.focusSessions?.length) return total;
          
          const taskTotal = task.focusSessions.reduce((acc, session) => {
            // Make sure the duration is a valid number
            const sessionDuration = typeof session.duration === 'number' && !isNaN(session.duration) 
              ? session.duration 
              : 0;
            
            return acc + sessionDuration;
          }, 0);
          
          console.log(`Task ${task.title}: ${taskTotal}s of focus time`);
          return total + taskTotal;
        }, 0);
      },
      
      getFocusTimeByDay: (days) => {
        const { tasks } = get();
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
        tasks.forEach(task => {
          if (!task.focusSessions) return;
          
          task.focusSessions.forEach(session => {
            const sessionDate = new Date(session.endTime);
            sessionDate.setHours(0, 0, 0, 0);
            
            const dateStr = format(sessionDate, 'yyyy-MM-dd');
            const index = result.findIndex(item => item.date === dateStr);
            
            if (index !== -1) {
              result[index].duration += session.duration;
            }
          });
        });
        
        return result;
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

