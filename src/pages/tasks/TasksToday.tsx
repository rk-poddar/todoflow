import { Droppable } from '@/components/dnd/Droppable';
import TaskForm from '@/components/tasks/TaskForm';
import TaskItem from '@/components/tasks/TaskItem';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import PageTransition from '@/components/ui/PageTransition';
import { cn } from '@/lib/utils';
import { Task, TaskPriority, TaskStatus, useTaskStore } from '@/store/taskStore';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ArrowDownAZ, Calendar, Filter, Flag, Plus, SortAsc, Text } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const TasksToday = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<string>('position');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState<string[]>([]);
  
  // Use a more stable selector that doesn't create a new array reference on each render
  const tasksSelector = useTaskStore(state => state.tasks);
  const { addTask, updateTask, reorderTasks } = useTaskStore();
  
  // Set up DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );
  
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
    
    let filtered = tasksSelector.filter((task) => {
      if (!task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate >= today && dueDate < tomorrow;
    });
    
    // Apply priority filter
    if (priorityFilter.length > 0) {
      filtered = filtered.filter(task => 
        priorityFilter.includes(task.priority)
      );
    }

    // Apply assignee filter
    if (assigneeFilter.length > 0) {
      filtered = filtered.filter(task => 
        task.assignedTo && assigneeFilter.includes(task.assignedTo)
      );
    }
    
    // Sort the tasks based on the selected option
    return [...filtered].sort((a, b) => {
      let result = 0;
      
      switch (sortOption) {
        case 'position':
          result = a.position - b.position;
          break;
        case 'dueDate':
          result = (a.dueDate ? new Date(a.dueDate).getTime() : 0) - 
                  (b.dueDate ? new Date(b.dueDate).getTime() : 0);
          break;
        case 'priority': {
          const priorityValues = { low: 0, medium: 1, high: 2 };
          result = priorityValues[b.priority] - priorityValues[a.priority];
          break;
        }
        case 'title':
          result = a.title.localeCompare(b.title);
          break;
        default:
          result = a.position - b.position;
      }
      
      return sortDirection === 'asc' ? result : -result;
    });
  }, [tasksSelector, sortOption, sortDirection, priorityFilter, assigneeFilter]);
  
  // Reset to position sorting when filters are cleared
  useEffect(() => {
    if (priorityFilter.length === 0 && assigneeFilter.length === 0) {
      setSortOption('position');
    }
  }, [priorityFilter, assigneeFilter]);
  
  const toggleSortDirection = () => {
    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
  };
  
  const handleTaskComplete = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    addTask(taskData);
    setIsFormOpen(false);
  };

  // Get the active task when dragging starts
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    // If not already in position sort mode, switch to it when dragging
    if (sortOption !== 'position') {
      setSortOption('position');
    }
  };
  
  // Handle drag end for both status changes and reordering
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }
    
    const activeId = active.id as string;
    const overId = over.id as string;
    
    console.log("Drop detected:", { activeId, overId });
    
    // If active and over are the same, no action needed
    if (activeId === overId) {
      setActiveId(null);
      return;
    }
    
    // Get the active task
    const activeTask = tasksSelector.find(task => task.id === activeId);
    if (!activeTask) {
      setActiveId(null);
      return;
    }
    
    // Check if dropped on a status container
    if (['todo', 'in-progress', 'completed'].includes(overId)) {
      const newStatus = overId as TaskStatus;
      
      // Only change status if it's different
      if (activeTask.status !== newStatus) {
        console.log(`Moving task from ${activeTask.status} to ${newStatus}`);
        updateTask(activeId, { status: newStatus });
      }
    } else {
      // Handle task reordering - this is a drop on another task
      console.log("Reordering tasks");
      reorderTasks(activeId, overId);
    }
    
    setActiveId(null);
  };
  
  // Handle drag over event to highlight drop containers
  const handleDragOver = () => {
    // Implementation for visual feedback during dragging if needed
  };
  
  // Find the task being dragged
  const activeTask = activeId ? tasksSelector.find(task => task.id === activeId) : null;
  
  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-0">
            <div className="space-y-1 md:space-y-2">
              <h1 className="text-lg xs:text-xl md:text-2xl font-bold tracking-tight">Due Today</h1>
              <p className="text-muted-foreground text-xs md:text-sm">
                Tasks that require your attention today.
              </p>
            </div>
            <div className="flex flex-wrap xs:flex-nowrap items-center gap-2">
              {/* Filter dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 xs:h-8 gap-1 text-xs flex-1 xs:flex-initial">
                    <Filter size={14} />
                    <span>Filter</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-3">
                  <div className="mb-3">
                    <DropdownMenuLabel className="mb-2 text-sm font-semibold border-b pb-2">Priority</DropdownMenuLabel>
                    <div className="space-y-1 pt-1">
                      <DropdownMenuCheckboxItem
                        checked={priorityFilter.includes('high')}
                        onCheckedChange={() => togglePriorityFilter('high')}
                        className="rounded hover:bg-muted px-2 py-1.5"
                      >
                        <span className="flex items-center ml-6">
                          <span className="h-2 w-2 rounded-full bg-red-500 mr-2"></span>
                          <span>High</span>
                        </span>
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={priorityFilter.includes('medium')}
                        onCheckedChange={() => togglePriorityFilter('medium')}
                        className="rounded hover:bg-muted px-2 py-1.5"
                      >
                        <span className="flex items-center ml-6">
                          <span className="h-2 w-2 rounded-full bg-yellow-500 mr-2"></span>
                          <span>Medium</span>
                        </span>
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem
                        checked={priorityFilter.includes('low')}
                        onCheckedChange={() => togglePriorityFilter('low')}
                        className="rounded hover:bg-muted px-2 py-1.5"
                      >
                        <span className="flex items-center ml-6">
                          <span className="h-2 w-2 rounded-full bg-blue-500 mr-2"></span>
                          <span>Low</span>
                        </span>
                      </DropdownMenuCheckboxItem>
                    </div>
                  </div>
                  
                  {uniqueAssignees.length > 0 && (
                    <>
                      <DropdownMenuSeparator className="my-2" />
                      <div>
                        <DropdownMenuLabel className="mb-2 text-sm font-semibold border-b pb-2">Assignee</DropdownMenuLabel>
                        <div className="space-y-1 max-h-48 overflow-y-auto pr-1 pt-1">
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
                                className="rounded hover:bg-muted px-2 py-1.5"
                              >
                                <div className="flex items-center gap-2 truncate ml-6">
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
              
              {/* Sort dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 xs:h-8 gap-1 text-xs flex-1 xs:flex-initial">
                    <SortAsc size={14} className={cn(
                      "transition-transform",
                      sortDirection === 'desc' && "rotate-180"
                    )} />
                    <span>Sort</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-3">
                  <div className="space-y-3">
                    <div>
                      <DropdownMenuLabel className="mb-2 text-sm font-semibold border-b pb-2">Sort by</DropdownMenuLabel>
                      <div className="space-y-1 pt-1">
                        <DropdownMenuCheckboxItem
                          checked={sortOption === 'position'}
                          onCheckedChange={() => setSortOption('position')}
                          className="rounded hover:bg-muted px-2 py-1.5"
                        >
                          <div className="flex items-center justify-between w-full ml-6">
                            <div className="flex items-center">
                              <span className="flex items-center justify-center w-5 h-5 mr-2 flex-shrink-0">
                                <ArrowDownAZ size={16} className={sortOption === 'position' ? 'text-primary' : 'text-muted-foreground'} />
                              </span>
                              <span>Custom Order</span>
                            </div>
                            {sortOption === 'position' && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary ml-2">
                                draggable
                              </span>
                            )}
                          </div>
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                          checked={sortOption === 'dueDate'}
                          onCheckedChange={() => setSortOption('dueDate')}
                          className="rounded hover:bg-muted px-2 py-1.5"
                        >
                          <div className="flex items-center w-full ml-6">
                            <span className="flex items-center justify-center w-5 h-5 mr-2 flex-shrink-0">
                              <Calendar size={16} className={sortOption === 'dueDate' ? 'text-primary' : 'text-muted-foreground'} />
                            </span>
                            <span>Due Date</span>
                          </div>
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                          checked={sortOption === 'priority'}
                          onCheckedChange={() => setSortOption('priority')}
                          className="rounded hover:bg-muted px-2 py-1.5"
                        >
                          <div className="flex items-center w-full ml-6">
                            <span className="flex items-center justify-center w-5 h-5 mr-2 flex-shrink-0">
                              <Flag size={16} className={sortOption === 'priority' ? 'text-primary' : 'text-muted-foreground'} />
                            </span>
                            <span>Priority</span>
                          </div>
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                          checked={sortOption === 'title'}
                          onCheckedChange={() => setSortOption('title')}
                          className="rounded hover:bg-muted px-2 py-1.5"
                        >
                          <div className="flex items-center w-full ml-6">
                            <span className="flex items-center justify-center w-5 h-5 mr-2 flex-shrink-0">
                              <Text size={16} className={sortOption === 'title' ? 'text-primary' : 'text-muted-foreground'} />
                            </span>
                            <span>Title</span>
                          </div>
                        </DropdownMenuCheckboxItem>
                      </div>
                    </div>
                    
                    <div>
                      <DropdownMenuLabel className="mb-2 text-sm font-semibold border-b pb-2">Direction</DropdownMenuLabel>
                      <DropdownMenuCheckboxItem
                        checked={sortDirection === 'desc'}
                        onCheckedChange={toggleSortDirection}
                        className="rounded hover:bg-muted px-2 py-1.5 mt-1"
                      >
                        <div className="flex items-center w-full ml-6">
                          <span className="flex items-center justify-center w-5 h-5 mr-2 flex-shrink-0">
                            <ArrowDownAZ size={16} className={sortDirection === 'desc' ? 'text-primary rotate-180' : 'text-muted-foreground'} />
                          </span>
                          <span>Descending</span>
                        </div>
                      </DropdownMenuCheckboxItem>
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button onClick={() => setIsFormOpen(true)} size="sm" className="gap-1 h-7 xs:h-8 text-xs flex-1 xs:flex-initial">
                <Plus size={14} />
                <span>Add Task</span>
              </Button>
            </div>
          </div>
          
          {tasksToday.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
            >
              {/* Status headers for dropping */}
              <div className="grid grid-cols-3 gap-1 xs:gap-2 mb-3 xs:mb-4 text-xs xs:text-sm font-medium">
                <Droppable id="todo" type="list" className="rounded-md p-1 xs:p-2 border border-dashed border-border/50 text-center">
                  <div className="flex items-center justify-center h-6 xs:h-8">
                    To Do
                  </div>
                </Droppable>
                <Droppable id="in-progress" type="list" className="rounded-md p-1 xs:p-2 border border-dashed border-border/50 text-center">
                  <div className="flex items-center justify-center h-6 xs:h-8">
                    In Progress
                  </div>
                </Droppable>
                <Droppable id="completed" type="list" className="rounded-md p-1 xs:p-2 border border-dashed border-border/50 text-center">
                  <div className="flex items-center justify-center h-6 xs:h-8">
                    Completed
                  </div>
                </Droppable>
              </div>
              
              <div className="space-y-1.5 xs:space-y-3">
                <SortableContext
                  items={tasksToday.map(task => task.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {tasksToday.map(task => (
                    <TaskItem key={task.id} task={task} isDraggable={sortOption === 'position'} />
                  ))}
                </SortableContext>
              </div>
              
              <DragOverlay>
                {activeTask ? (
                  <div className="opacity-90 w-full max-w-xl transform scale-105 pointer-events-none">
                    <TaskItem task={activeTask} isDraggable={false} />
                  </div>
                ) : null}
              </DragOverlay>
              
              {sortOption !== 'position' && (
                <div className="text-[10px] xs:text-xs text-muted-foreground mt-2">
                  Switch to "Custom Order" sort mode to enable drag and drop reordering
                </div>
              )}
            </DndContext>
          ) : (
            <div className="text-center p-4 xs:p-8 border border-dashed rounded-lg">
              <h3 className="font-medium text-base xs:text-lg mb-1 xs:mb-2">No tasks due today</h3>
              <p className="text-xs xs:text-sm text-muted-foreground">You're all caught up! Nothing urgent for today.</p>
            </div>
          )}
        </div>
      </div>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-4 xs:p-6">
          <DialogHeader>
            <DialogTitle>Create a new task</DialogTitle>
          </DialogHeader>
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
          />
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
};

export default TasksToday; 