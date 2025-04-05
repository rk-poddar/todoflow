import { Droppable } from '@/components/dnd/Droppable';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useSearch } from '@/context/search-context';
import { cn } from '@/lib/utils';
import { Task, TaskPriority, TaskStatus, useTaskStore } from '@/store/taskStore';
import { closestCorners, DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowDownAZ, Calendar, Filter, Flag, Plus, SortAsc, Text } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import TaskForm from './TaskForm';
import TaskItem from './TaskItem';

interface TaskListProps {
  status?: TaskStatus;
  title: string;
  emptyMessage?: string;
  tasks?: Task[];
  projectId?: string;
  filterProps?: {
    priorityFilter: TaskPriority[];
    assigneeFilter: string[];
    sortOption: string;
    sortDirection: 'asc' | 'desc';
  };
  hideControls?: boolean;
  selectionProps?: {
    selectedTasks: string[];
    onSelectTask: (id: string) => void;
  };
}

const TaskList: React.FC<TaskListProps> = ({
  status,
  title,
  emptyMessage = 'No tasks yet.',
  tasks: customTasks,
  projectId,
  filterProps,
  hideControls = false,
  selectionProps,
}) => {
  const { tasks: storeTasks, addTask, reorderTasks } = useTaskStore();
  const { searchResults, isSearching, searchQuery } = useSearch();
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Filtering and sorting state
  const [localPriorityFilter, setLocalPriorityFilter] = useState<TaskPriority[]>([]);
  const [localAssigneeFilter, setLocalAssigneeFilter] = useState<string[]>([]);
  const [localSortOption, setLocalSortOption] = useState<string>('position');
  const [localSortDirection, setLocalSortDirection] = useState<'asc' | 'desc'>('asc');
  const [isDragging, setIsDragging] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Use external filter props if provided
  const priorityFilter = filterProps?.priorityFilter || localPriorityFilter;
  const assigneeFilter = filterProps?.assigneeFilter || localAssigneeFilter;
  const sortOption = filterProps?.sortOption || localSortOption;
  const sortDirection = filterProps?.sortDirection || localSortDirection;

  // Drag and drop setup
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Use custom tasks if provided, otherwise use store tasks or search results
  let displayTasks: Task[] = customTasks || (isSearching ? searchResults.hits : storeTasks);
  
  // Apply status filter if provided and no custom tasks
  if (status && !customTasks) {
    displayTasks = displayTasks.filter((task) => task.status === status);
  }

  // Apply project filter if provided
  if (projectId && !customTasks) {
    displayTasks = displayTasks.filter((task) => task.projectId === projectId);
  }

  // Apply priority filter
  if (priorityFilter.length > 0) {
    displayTasks = displayTasks.filter(task => 
      priorityFilter.includes(task.priority)
    );
  }

  // Apply assignee filter
  if (assigneeFilter.length > 0) {
    displayTasks = displayTasks.filter(task => 
      task.assignedTo && assigneeFilter.includes(task.assignedTo)
    );
  }

  // Apply sorting
  displayTasks = [...displayTasks].sort((a, b) => {
    const priorityWeight = { low: 1, medium: 2, high: 3 };
    switch (sortOption) {
      case 'position':
        return sortDirection === 'asc' 
          ? a.position - b.position
          : b.position - a.position;
      case 'dueDate':
        if (!a.dueDate) return sortDirection === 'asc' ? 1 : -1;
        if (!b.dueDate) return sortDirection === 'asc' ? -1 : 1;
        return sortDirection === 'asc' 
          ? new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
          : new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
      case 'priority':
        return sortDirection === 'asc' 
          ? priorityWeight[a.priority] - priorityWeight[b.priority]
          : priorityWeight[b.priority] - priorityWeight[a.priority];
      case 'title':
        return sortDirection === 'asc'
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title);
      default:
        return 0;
    }
  });

  const isEmptySearch = isSearching && searchResults.hits.length === 0;
  const hasFilteredTasks = displayTasks.length > 0;
  
  // Get unique assignees for the filter dropdown
  const uniqueAssignees = Array.from(
    new Set(storeTasks.map(task => task.assignedTo).filter(Boolean))
  ) as string[];
  
  // Add the task to the store and close the form
  const handleTaskComplete = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    // If projectId is provided, ensure it's included in the new task
    const newTaskData = projectId 
      ? { ...taskData, projectId }
      : taskData;
      
    addTask(newTaskData);
    setIsFormOpen(false);
  };

  // Handle drag start - switch to position sort mode for proper reordering
  const handleDragStart = (event: DragStartEvent) => {
    // If not already in position sort mode, switch to it when dragging
    if (sortOption !== 'position') {
      setLocalSortOption('position');
    }
    setActiveId(event.active.id as string);
    setIsDragging(true);
    console.log('Drag started:', event.active.id);
  };

  // Handle drag end event for reordering and status changes
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) {
      setActiveId(null);
      setIsDragging(false);
      return;
    }
    
    // Get the task IDs
    const activeId = active.id as string;
    const overId = over.id as string;
    
    console.log('Drag ended:', { activeId, overId });
    
    // Check if we dropped on a status container
    if (['todo', 'in-progress', 'completed'].includes(overId)) {
      const newStatus = overId as TaskStatus;
      
      // Get the task being dragged
      const activeTask = storeTasks.find(task => task.id === activeId);
      
      if (activeTask && activeTask.status !== newStatus) {
        console.log(`Changing task status from ${activeTask.status} to ${newStatus}`);
        // Use the reorderTasks function which now handles status changes
        reorderTasks(activeId, overId);
      }
    } else {
      // Get the tasks being dragged - use store tasks instead of displayTasks 
      // to ensure we're working with the complete task objects
      const activeTask = storeTasks.find(task => task.id === activeId);
      const overTask = storeTasks.find(task => task.id === overId);
      
      console.log('Tasks found:', { 
        activeTask: activeTask?.title, 
        activeStatus: activeTask?.status,
        overTask: overTask?.title,
        overStatus: overTask?.status
      });
      
      // Handle reordering if both tasks exist
      if (activeTask && overTask) {
        reorderTasks(activeId, overId);
        console.log('Reordering tasks');
      }
    }
    
    setActiveId(null);
    setIsDragging(false);
  };
  
  // Add a handler for drag over events
  const handleDragOver = () => {
    // Optional: Add logic for visual feedback during dragging
  };

  // Toggle a priority in the filter
  const togglePriorityFilter = (priority: TaskPriority) => {
    if (filterProps) return; // Don't update if we're using external filters
    setLocalPriorityFilter(prev => 
      prev.includes(priority) 
        ? prev.filter(p => p !== priority) 
        : [...prev, priority]
    );
  };

  // Toggle an assignee in the filter
  const toggleAssigneeFilter = (assignee: string) => {
    if (filterProps) return; // Don't update if we're using external filters
    setLocalAssigneeFilter(prev => 
      prev.includes(assignee) 
        ? prev.filter(a => a !== assignee) 
        : [...prev, assignee]
    );
  };

  // Toggle sort direction
  const toggleSortDirection = () => {
    if (filterProps) return; // Don't update if we're using external filters
    setLocalSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  // Set sort option
  const setSortOption = (option: string) => {
    if (filterProps) return; // Don't update if we're using external filters
    setLocalSortOption(option);
  };
  
  // Reset to position sorting when filters are cleared
  useEffect(() => {
    if (priorityFilter.length === 0 && assigneeFilter.length === 0 && !isSearching) {
      setLocalSortOption('position');
    }
  }, [priorityFilter, assigneeFilter, isSearching]);

  // Find the active task for the overlay
  const activeTask = activeId ? storeTasks.find(t => t.id === activeId) : null;

  return (
    <div className="space-y-4">
      {!hideControls && (
        <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2">
          <h2 className="text-lg font-medium line-clamp-1">{title}</h2>
          <div className="flex items-center gap-2 flex-wrap xs:flex-nowrap">
            {/* Filter dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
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
            
            {/* Sort dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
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
            
            <Button size="sm" onClick={() => setIsFormOpen(true)} className="gap-1 h-8 text-xs whitespace-nowrap">
              <Plus size={14} />
              Add Task
            </Button>
          </div>
        </div>
      )}
      
      {hideControls && (
        <h2 className="text-lg font-medium line-clamp-1">{title}</h2>
      )}
      
      {isSearching && (
        <div className="text-sm text-muted-foreground mb-2">
          {isEmptySearch ? (
            <div className="flex items-center gap-2 text-yellow-500 dark:text-yellow-400">
              <AlertCircle size={16} />
              <span>No results found for "{searchQuery}"</span>
            </div>
          ) : (
            <span>Showing results for "{searchQuery}"</span>
          )}
        </div>
      )}
      
      <AnimatePresence>
        {hasFilteredTasks ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
            >
              {/* Show status dividers in list view to allow status changes */}
              {!status && (
                <div className="grid grid-cols-3 gap-2 mb-4 text-sm font-medium">
                  <Droppable id="todo" type="list" className="rounded-md p-2 border border-dashed border-border/50 text-center">
                    <div className="flex items-center justify-center h-8">
                      Todo
                    </div>
                  </Droppable>
                  <Droppable id="in-progress" type="list" className="rounded-md p-2 border border-dashed border-border/50 text-center">
                    <div className="flex items-center justify-center h-8">
                      In Progress
                    </div>
                  </Droppable>
                  <Droppable id="completed" type="list" className="rounded-md p-2 border border-dashed border-border/50 text-center">
                    <div className="flex items-center justify-center h-8">
                      Completed
                    </div>
                  </Droppable>
                </div>
              )}

              <SortableContext
                items={displayTasks.map(task => task.id)}
                strategy={verticalListSortingStrategy}
              >
                {displayTasks.map((task) => (
                  <TaskItem 
                    key={task.id} 
                    task={task}
                    isDraggable={sortOption === 'position'} 
                    isSelected={selectionProps ? selectionProps.selectedTasks.includes(task.id) : false}
                    onSelect={selectionProps ? selectionProps.onSelectTask : undefined}
                  />
                ))}
              </SortableContext>
              
              <DragOverlay>
                {activeTask ? (
                  <div className="opacity-90 w-full max-w-xl transform scale-105 pointer-events-none">
                    <TaskItem 
                      task={activeTask} 
                      isDraggable={false}
                      isSelected={false}
                      onSelect={() => {}}
                    />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
            
            {sortOption !== 'position' && !isDragging && (
              <div className="text-xs text-muted-foreground mt-2">
                Switch to "Custom Order" sort mode to enable drag and drop reordering
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex h-32 items-center justify-center rounded-lg border border-dashed border-muted-foreground/30 bg-muted/20"
          >
            <p className="text-muted-foreground">
              {isEmptySearch 
                ? `No results found for "${searchQuery}"`
                : emptyMessage}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-6 pt-6 pb-3 border-b">
            <DialogTitle className="text-lg">Create a new task</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 overflow-y-auto flex-1">
            <TaskForm
              onComplete={handleTaskComplete}
              initialValues={{ status: status || 'todo' }}
              compact={true}
              hideButtons={true}
              formId="add-task-list-form"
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
                form="add-task-list-form"
                className="h-8 text-xs"
              >
                Create Task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TaskList;
