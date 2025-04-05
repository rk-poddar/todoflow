import TaskForm from '@/components/tasks/TaskForm';
import TaskList from '@/components/tasks/TaskList';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import PageTransition from '@/components/ui/PageTransition';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Task, TaskPriority, TaskStatus, useTaskStore } from '@/store/taskStore';
import { Filter, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const TasksToday = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = (searchParams.get('tab') as TaskStatus | 'all') || 'all';
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<string>('position');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState<string[]>([]);
  
  // Use a more stable selector that doesn't create a new array reference on each render
  const tasksSelector = useTaskStore(state => state.tasks);
  const { addTask } = useTaskStore();
  
  // Set up DnD sensors
  
  // Handle tab changes using URL parameters
  const handleTabChange = (tab: string) => {
    setSearchParams(params => {
      const newParams = new URLSearchParams(params);
      newParams.set('tab', tab);
      return newParams;
    });
  };
  
  // Get unique assignees for the filter dropdown
  const uniqueAssignees = useMemo(() => {
    return Array.from(
      new Set(tasksSelector.map(task => task.assignedTo).filter(Boolean))
    ) as string[];
  }, [tasksSelector]);
  
  // Toggle a priority in the filter
  const togglePriorityFilter = (priority: TaskPriority) => {
    setPriorityFilter(prev => 
      prev.includes(priority) 
        ? prev.filter(p => p !== priority) 
        : [...prev, priority]
    );
  };

  // Toggle an assignee in the filter
  const toggleAssigneeFilter = (assignee: string) => {
    setAssigneeFilter(prev => 
      prev.includes(assignee) 
        ? prev.filter(a => a !== assignee) 
        : [...prev, assignee]
    );
  };
  
  // Memoize the filtered tasks to prevent unnecessary re-renders
  const tasksToday = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const filtered = tasksSelector.filter((task) => {
      if (!task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate >= today && dueDate < tomorrow;
    });
    
    return filtered;
  }, [tasksSelector]);
  
  // Filter tasks by status
  const todoTasks = useMemo(() => tasksToday.filter(task => task.status === 'todo'), [tasksToday]);
  const inProgressTasks = useMemo(() => tasksToday.filter(task => task.status === 'in-progress'), [tasksToday]);
  const completedTasks = useMemo(() => tasksToday.filter(task => task.status === 'completed'), [tasksToday]);
  
  const handleTaskComplete = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    addTask(taskData);
    setIsFormOpen(false);
  };
  
  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-0">
            <div>
              <h1 className="text-lg xs:text-xl md:text-2xl font-semibold tracking-tight">Today's Tasks</h1>
              <p className="text-muted-foreground/70 text-xs md:text-sm">
                Tasks due today: {tasksToday.length}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 xs:h-9 gap-1.5 text-xs sm:text-sm">
                    <Filter size={14} />
                    <span>Filter</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-2">
                  <div className="mb-3">
                    <DropdownMenuLabel className="text-sm font-semibold px-2 py-1 mb-1">Priority</DropdownMenuLabel>
                    <div className="space-y-1">
                      <DropdownMenuCheckboxItem
                        checked={priorityFilter.includes('high')}
                        onCheckedChange={() => togglePriorityFilter('high')}
                        className="rounded hover:bg-muted"
                      >
                        <span className="inline-flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-red-500"></span>
                          High
                        </span>
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={priorityFilter.includes('medium')}
                        onCheckedChange={() => togglePriorityFilter('medium')}
                        className="rounded hover:bg-muted"
                      >
                        <span className="inline-flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
                          Medium
                        </span>
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={priorityFilter.includes('low')}
                        onCheckedChange={() => togglePriorityFilter('low')}
                        className="rounded hover:bg-muted"
                      >
                        <span className="inline-flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                          Low
                        </span>
                      </DropdownMenuCheckboxItem>
                    </div>
                  </div>
                  
                  {uniqueAssignees.length > 0 && (
                    <>
                      <DropdownMenuSeparator className="my-2" />
                      <div>
                        <DropdownMenuLabel className="text-sm font-semibold px-2 py-1 mb-1">Assignee</DropdownMenuLabel>
                        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                          {uniqueAssignees.map(assignee => {
                            // Format email for display
                            const displayName = assignee.includes('@') 
                              ? assignee.split('@')[0].replace('.', ' ') 
                              : assignee;
                            
                            const formattedName = displayName
                              .split(' ')
                              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                              .join(' ');
                            
                            return (
                              <DropdownMenuCheckboxItem
                                key={assignee}
                                checked={assigneeFilter.includes(assignee)}
                                onCheckedChange={() => toggleAssigneeFilter(assignee)}
                                className="rounded hover:bg-muted"
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <div className="flex-shrink-0 h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                                    {assignee.charAt(0).toUpperCase()}
                                  </div>
                                  <span className="truncate" title={assignee}>
                                    {formattedName}
                                  </span>
                                </div>
                              </DropdownMenuCheckboxItem>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button
                size="sm"
                onClick={() => setIsFormOpen(true)}
                className="h-8 sm:h-9 gap-1.5 text-xs sm:text-sm"
              >
                <Plus size={14} />
                <span>Add Task</span>
              </Button>
            </div>
          </div>
          
          <div className="min-h-[60vh]">
              <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="mb-4 w-full grid grid-cols-4">
                  <TabsTrigger value="all" className="text-xs xs:text-sm">
                  All Tasks
                    <span className="ml-1.5 text-xs bg-muted/70 px-1.5 py-0.5 rounded-full">
                      {tasksToday.length}
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="todo" className="text-xs xs:text-sm">
                  Todo
                    <span className="ml-1.5 text-xs bg-muted/70 px-1.5 py-0.5 rounded-full">
                      {todoTasks.length}
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="in-progress" className="text-xs xs:text-sm">
                    In Progress
                    <span className="ml-1.5 text-xs bg-muted/70 px-1.5 py-0.5 rounded-full">
                      {inProgressTasks.length}
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="completed" className="text-xs xs:text-sm">
                    Completed
                    <span className="ml-1.5 text-xs bg-muted/70 px-1.5 py-0.5 rounded-full">
                      {completedTasks.length}
                    </span>
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="all">
                <TaskList 
                  title="All Tasks" 
                  emptyMessage="No tasks due today. You're all caught up!"
                  tasks={tasksToday}
                  filterProps={{
                    priorityFilter,
                    assigneeFilter,
                    sortOption,
                    sortDirection
                  }}
                  hideControls={true}
                />
                </TabsContent>
                
                <TabsContent value="todo">
                <TaskList 
                  status="todo" 
                  title="Todo" 
                  emptyMessage="No todo tasks due today. Great job!"
                  tasks={todoTasks}
                  filterProps={{
                    priorityFilter,
                    assigneeFilter,
                    sortOption,
                    sortDirection
                  }}
                  hideControls={true}
                />
                </TabsContent>
                
                <TabsContent value="in-progress">
                <TaskList 
                  status="in-progress" 
                  title="In Progress" 
                  emptyMessage="No tasks in progress due today."
                  tasks={inProgressTasks}
                  filterProps={{
                    priorityFilter,
                    assigneeFilter,
                    sortOption,
                    sortDirection
                  }}
                  hideControls={true}
                />
                </TabsContent>
                
                <TabsContent value="completed">
                <TaskList 
                  status="completed" 
                  title="Completed" 
                  emptyMessage="No completed tasks due today."
                  tasks={completedTasks}
                  filterProps={{
                    priorityFilter,
                    assigneeFilter,
                    sortOption,
                    sortDirection
                  }}
                  hideControls={true}
                />
                </TabsContent>
              </Tabs>
            </div>
        </div>
      </div>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-6 pt-6 pb-3 border-b">
            <DialogTitle className="text-lg">Create a new task</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 overflow-y-auto flex-1">
          <TaskForm
            initialValues={{
              title: '',
              description: '',
              status: 'todo',
              priority: 'medium',
              tags: [],
              dueDate: new Date()
            }}
            onComplete={handleTaskComplete}
            onCancel={() => setIsFormOpen(false)}
              compact={true}
              hideButtons={true}
              formId="add-task-today-form"
            />
          </div>
          <div className="px-6 py-4 border-t mt-auto">
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="add-task-today-form"
                className="h-8 text-xs"
              >
                Create Task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
};

export default TasksToday; 