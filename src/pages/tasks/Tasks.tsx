import { Droppable } from '@/components/dnd/Droppable';
import TaskForm from '@/components/tasks/TaskForm';
import TaskItem from '@/components/tasks/TaskItem';
import TaskList from '@/components/tasks/TaskList';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import PageTransition from '@/components/ui/PageTransition';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/store/projectStore';
import { Task, TaskPriority, TaskStatus, useTaskStore } from '@/store/taskStore';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ArrowDownAZ, Calendar, CheckCircle, Clock, Filter, Flag, LayoutGrid, List, Play, Plus, SortAsc, Text, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

// Tasks view modes
type ViewMode = 'list' | 'board';
type TaskTab = 'all' | 'todo' | 'in-progress' | 'completed';

const Tasks = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = (searchParams.get('tab') as TaskTab) || 'all';
  const currentView = (searchParams.get('view') as ViewMode) || 'list';
  const currentProjectId = searchParams.get('projectId') || '';
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showTodoDialog, setShowTodoDialog] = useState(false);
  const [showInProgressDialog, setShowInProgressDialog] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState(false);
  const { toast } = useToast();
  
  // Filtering and sorting state
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<string>('position'); 
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  const { tasks, updateTask, deleteTask, completeTask, reorderTasks } = useTaskStore();
  const { projects } = useProjectStore();

  // Configure DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Reset the dialog state when navigating to this page
  useEffect(() => {
    const isNewTask = searchParams.get('new') === 'true';
    if (isNewTask) {
      setNewTask(true);
    }
  }, [searchParams]);

  const handleCloseDialog = () => {
    setNewTask(false);
    // Remove the new parameter from URL after closing dialog
    setSearchParams(params => {
      const newParams = new URLSearchParams(params);
      newParams.delete('new');
      return newParams;
    });
  };

  const handleTaskComplete = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const { addTask } = useTaskStore.getState();
    // If projectId is provided, ensure it's included in the new task
    const newTaskData = currentProjectId 
      ? { ...taskData, projectId: currentProjectId }
      : taskData;
    
    addTask(newTaskData);
    handleCloseDialog();
  };

  // Get the active task when dragging starts
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  // Handle view mode changes using URL parameters
  const handleViewChange = (view: ViewMode) => {
    setSearchParams(params => {
      const newParams = new URLSearchParams(params);
      newParams.set('view', view);
      return newParams;
    });
  };

  // Handle tab changes using URL parameters
  const handleTabChange = (tab: TaskTab) => {
    setSearchParams(params => {
      const newParams = new URLSearchParams(params);
      newParams.set('tab', tab);
      return newParams;
    });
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
    const activeTask = tasks.find(task => task.id === activeId);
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
  const activeTask = activeId ? tasks.find(task => task.id === activeId) : null;
  
  // Updated project filtering logic
  const filteredByProjectTasks = currentProjectId
    ? tasks.filter(task => task.projectId === currentProjectId)
    : tasks;

  // Filter tasks by project and then by status for board view
  const todoTasks = filteredByProjectTasks
    .filter(task => task.status === 'todo')
    .sort((a, b) => a.position - b.position);
    
  const inProgressTasks = filteredByProjectTasks
    .filter(task => task.status === 'in-progress')
    .sort((a, b) => a.position - b.position);
    
  const completedTasks = filteredByProjectTasks
    .filter(task => task.status === 'completed')
    .sort((a, b) => a.position - b.position);
  
  // Handle selecting and deselecting tasks
  const handleSelectTask = (id: string) => {
    setSelectedTasks(prev => 
      prev.includes(id)
        ? prev.filter(taskId => taskId !== id)
        : [...prev, id]
    );
  };
  
  // Clear all selections
  const clearSelections = () => {
    setSelectedTasks([]);
  };
  
  // Handle batch deletion of tasks
  
  // Confirm batch deletion
  const confirmBatchDelete = () => {
    const count = selectedTasks.length;
    selectedTasks.forEach(id => {
      deleteTask(id);
    });
    setSelectedTasks([]);
    setShowDeleteDialog(false);
    
    toast({
      title: "Tasks Deleted",
      description: `${count} task${count !== 1 ? 's' : ''} successfully deleted.`,
      variant: "default",
    });
  };
  
  // Handle batch mark as complete
  const handleBatchComplete = () => {
    setShowCompleteDialog(true);
  };

  // Confirm batch complete
  const confirmBatchComplete = () => {
    const count = selectedTasks.length;
    selectedTasks.forEach(id => {
      completeTask(id);
    });
    setSelectedTasks([]);
    setShowCompleteDialog(false);
    
    toast({
      title: "Tasks Completed",
      description: `${count} task${count !== 1 ? 's' : ''} marked as complete.`,
      variant: "default",
    });
  };

  // Handle batch mark as in progress
  const handleBatchInProgress = () => {
    setShowInProgressDialog(true);
  };

  // Confirm batch in progress
  const confirmBatchInProgress = () => {
    const count = selectedTasks.length;
    selectedTasks.forEach(id => {
      updateTask(id, { status: 'in-progress' });
    });
    setSelectedTasks([]);
    setShowInProgressDialog(false);
    
    toast({
      title: "Tasks Updated",
      description: `${count} task${count !== 1 ? 's' : ''} marked as in progress.`,
      variant: "default",
    });
  };

  // Handle batch mark as todo
  const handleBatchTodo = () => {
    setShowTodoDialog(true);
  };

  // Confirm batch todo
  const confirmBatchTodo = () => {
    const count = selectedTasks.length;
    selectedTasks.forEach(id => {
      updateTask(id, { status: 'todo' });
    });
    setSelectedTasks([]);
    setShowTodoDialog(false);
    
    toast({
      title: "Tasks Updated",
      description: `${count} task${count !== 1 ? 's' : ''} marked as todo.`,
      variant: "default",
    });
  };

  // Add this handler for project filter changes
  const handleProjectFilterChange = (projectId: string) => {
    setSearchParams(params => {
      const newParams = new URLSearchParams(params);
      if (projectId && projectId !== "all") {
        newParams.set('projectId', projectId);
      } else {
        newParams.delete('projectId');
      }
      return newParams;
    });
  };
  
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

  // Toggle sort direction
  const toggleSortDirection = () => {
    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
  };
  
  // Get unique assignees for the filter dropdown
  const uniqueAssignees = Array.from(
    new Set(tasks.map(task => task.assignedTo).filter(Boolean))
  ) as string[];

  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-0">
            <div>
              <h1 className="text-lg xs:text-xl md:text-2xl font-semibold tracking-tight">Tasks</h1>
              <p className="text-muted-foreground/70 text-xs md:text-sm">
                Manage your tasks efficiently
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant={currentView === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleViewChange('list')}
                className="px-2 h-8 flex-1 xs:flex-initial"
              >
                <List size={16} />
                <span className="ml-1.5 text-xs xs:text-sm">List</span>
              </Button>
              <Button
                variant={currentView === 'board' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleViewChange('board')}
                className="px-2 h-8 flex-1 xs:flex-initial"
              >
                <LayoutGrid size={16} />
                <span className="ml-1.5 text-xs xs:text-sm">Board</span>
              </Button>
            </div>
          </div>
          
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-3">
            <div className="flex items-center gap-2 w-full xs:w-auto">
              <Select value={currentProjectId || "all"} onValueChange={handleProjectFilterChange}>
                <SelectTrigger className="h-8 xs:h-9 text-xs xs:text-sm w-full xs:w-56 md:w-64">
                  <span className="truncate">
                    {currentProjectId 
                      ? projects.find(p => p.id === currentProjectId)?.name || "Unknown Project"
                      : "All Projects"
                    }
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs xs:text-sm">All Projects</SelectItem>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id} className="text-xs xs:text-sm">
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {/* Filter dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 xs:h-9 gap-1 text-xs">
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
                  <Button variant="outline" size="sm" className="h-8 xs:h-9 gap-1.5 text-xs">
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
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center">
                              <span className="flex items-center justify-center w-5 h-5 mr-2 flex-shrink-0">
                                <ArrowDownAZ size={16} className={sortOption === 'position' ? 'text-primary' : 'text-muted-foreground'} />
                              </span>
                              <span>Custom Order</span>
                            </div>
                          </div>
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem
                          checked={sortOption === 'dueDate'}
                          onCheckedChange={() => setSortOption('dueDate')}
                          className="rounded hover:bg-muted px-2 py-1.5"
                        >
                          <div className="flex items-center w-full">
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
                          <div className="flex items-center w-full">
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
                          <div className="flex items-center w-full">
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
                        <div className="flex items-center w-full">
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
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-2 justify-end w-full">
              {selectedTasks.length > 0 && (
                <div className="fixed top-[75px] right-4 left-4 z-50 flex items-center justify-center pointer-events-none">
                  <div className="flex items-center justify-between gap-3 bg-slate-900 rounded-lg shadow-lg border border-slate-800 p-3 py-2.5 max-w-[450px] pointer-events-auto animate-scale-in">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center">
                        <span className="text-sm font-medium text-white mr-1">{selectedTasks.length}</span>
                        <span className="text-sm text-slate-300">
                          task{selectedTasks.length !== 1 && 's'} selected
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={handleBatchTodo}
                        className="h-8 w-8 p-0 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200"
                      >
                        <Clock className="h-4 w-4 text-blue-400" />
                        <span className="sr-only">Todo</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={handleBatchInProgress}
                        className="h-8 w-8 p-0 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200"
                      >
                        <Play className="h-4 w-4 text-amber-400" />
                        <span className="sr-only">In Progress</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={handleBatchComplete}
                        className="h-8 w-8 p-0 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200"
                      >
                        <CheckCircle className="h-4 w-4 text-green-400" />
                        <span className="sr-only">Complete</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={clearSelections}
                        className="h-8 w-8 p-0 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 ml-2"
                      >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Clear</span>
                      </Button>
                    </div>
                  </div>
                </div>
              )}
              <Button
                size="sm"
                onClick={() => setNewTask(true)}
                className="h-8 sm:h-9 gap-1.5 text-xs sm:text-sm ml-0 sm:ml-2 shrink-0 w-full sm:w-auto"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </Button>
            </div>
          </div>
          
          <div className="min-h-[60vh]">
          {currentView === 'list' ? (
            <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="mb-4 w-full grid grid-cols-4">
                  <TabsTrigger value="all" className="text-xs xs:text-sm">
                    All Tasks
                    <span className="ml-1.5 text-xs bg-muted/70 px-1.5 py-0.5 rounded-full">
                      {filteredByProjectTasks.length}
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
                  emptyMessage="No tasks found. Create your first task to get started."
                    projectId={currentProjectId}
                    filterProps={{
                      priorityFilter,
                      assigneeFilter,
                      sortOption,
                      sortDirection
                    }}
                    hideControls={true}
                    selectionProps={{
                      selectedTasks,
                      onSelectTask: handleSelectTask,
                    }}
                />
              </TabsContent>
              
              <TabsContent value="todo">
                <TaskList 
                  status="todo" 
                  title="Todo" 
                  emptyMessage="No pending tasks. Great job!"
                    projectId={currentProjectId}
                    filterProps={{
                      priorityFilter,
                      assigneeFilter,
                      sortOption,
                      sortDirection
                    }}
                    hideControls={true}
                    selectionProps={{
                      selectedTasks,
                      onSelectTask: handleSelectTask,
                    }}
                />
              </TabsContent>
              
              <TabsContent value="in-progress">
                <TaskList 
                  status="in-progress" 
                  title="In Progress" 
                  emptyMessage="No tasks in progress."
                    projectId={currentProjectId}
                    filterProps={{
                      priorityFilter,
                      assigneeFilter,
                      sortOption,
                      sortDirection
                    }}
                    hideControls={true}
                    selectionProps={{
                      selectedTasks,
                      onSelectTask: handleSelectTask,
                    }}
                />
              </TabsContent>
              
              <TabsContent value="completed">
                <TaskList 
                  status="completed" 
                  title="Completed" 
                  emptyMessage="No completed tasks yet."
                    projectId={currentProjectId}
                    filterProps={{
                      priorityFilter,
                      assigneeFilter,
                      sortOption,
                      sortDirection
                    }}
                    hideControls={true}
                    selectionProps={{
                      selectedTasks,
                      onSelectTask: handleSelectTask,
                    }}
                />
              </TabsContent>
            </Tabs>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              modifiers={[restrictToWindowEdges]}
            >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
                <Droppable id="todo" type="container">
                    <div className="bg-background rounded-lg border border-border/80 h-full flex flex-col overflow-hidden">
                      <div className="p-3 xs:p-4 border-b border-border/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm xs:text-base font-medium flex items-center gap-1.5">
                            <span className="h-2 w-2 bg-blue-500 rounded-full"></span>
                            Todo
                          </h3>
                            <span className="text-xs text-muted-foreground bg-muted/70 px-1.5 py-0.5 rounded-full">
                            {todoTasks.length}
                          </span>
                        </div>
                      </div>
                    </div>
                      <div className="p-2 xs:p-3 overflow-y-auto flex-1 space-y-2 xs:space-y-3 min-h-[300px] max-h-[70vh]">
                      {todoTasks.length === 0 ? (
                          <div className="flex h-24 xs:h-32 items-center justify-center rounded-md border border-dashed border-border/40 bg-muted/10 p-4">
                            <p className="text-xs text-muted-foreground">No tasks</p>
                        </div>
                      ) : (
                        <SortableContext 
                          items={todoTasks.map(task => task.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {todoTasks.map(task => (
                            <TaskItem 
                              key={task.id} 
                              task={task} 
                              isSelected={selectedTasks.includes(task.id)}
                              onSelect={handleSelectTask}
                                isDraggable={true}
                            />
                          ))}
                        </SortableContext>
                      )}
                    </div>
                  </div>
                </Droppable>
                
                <Droppable id="in-progress" type="container">
                    <div className="bg-background rounded-lg border border-border/80 h-full flex flex-col overflow-hidden">
                      <div className="p-3 xs:p-4 border-b border-border/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm xs:text-base font-medium flex items-center gap-1.5">
                            <span className="h-2 w-2 bg-amber-500 rounded-full"></span>
                            In Progress
                          </h3>
                            <span className="text-xs text-muted-foreground bg-muted/70 px-1.5 py-0.5 rounded-full">
                            {inProgressTasks.length}
                          </span>
                        </div>
                      </div>
                    </div>
                      <div className="p-2 xs:p-3 overflow-y-auto flex-1 space-y-2 xs:space-y-3 min-h-[300px] max-h-[70vh]">
                      {inProgressTasks.length === 0 ? (
                          <div className="flex h-24 xs:h-32 items-center justify-center rounded-md border border-dashed border-border/40 bg-muted/10 p-4">
                            <p className="text-xs text-muted-foreground">No tasks</p>
                        </div>
                      ) : (
                        <SortableContext 
                          items={inProgressTasks.map(task => task.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {inProgressTasks.map(task => (
                            <TaskItem 
                              key={task.id} 
                              task={task} 
                              isSelected={selectedTasks.includes(task.id)}
                              onSelect={handleSelectTask}
                                isDraggable={true}
                            />
                          ))}
                        </SortableContext>
                      )}
                    </div>
                  </div>
                </Droppable>
                
                <Droppable id="completed" type="container">
                    <div className="bg-background rounded-lg border border-border/80 h-full flex flex-col overflow-hidden">
                      <div className="p-3 xs:p-4 border-b border-border/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm xs:text-base font-medium flex items-center gap-1.5">
                            <span className="h-2 w-2 bg-green-500 rounded-full"></span>
                            Completed
                          </h3>
                            <span className="text-xs text-muted-foreground bg-muted/70 px-1.5 py-0.5 rounded-full">
                            {completedTasks.length}
                          </span>
                        </div>
                      </div>
                    </div>
                      <div className="p-2 xs:p-3 overflow-y-auto flex-1 space-y-2 xs:space-y-3 min-h-[300px] max-h-[70vh]">
                      {completedTasks.length === 0 ? (
                          <div className="flex h-24 xs:h-32 items-center justify-center rounded-md border border-dashed border-border/40 bg-muted/10 p-4">
                            <p className="text-xs text-muted-foreground">No tasks</p>
                        </div>
                      ) : (
                        <SortableContext 
                          items={completedTasks.map(task => task.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {completedTasks.map(task => (
                            <TaskItem 
                              key={task.id} 
                              task={task} 
                              isSelected={selectedTasks.includes(task.id)}
                              onSelect={handleSelectTask}
                                isDraggable={true}
                            />
                          ))}
                        </SortableContext>
                      )}
                    </div>
                  </div>
                </Droppable>
              </div>
              
              <DragOverlay modifiers={[restrictToWindowEdges]}>
                {activeTask ? (
                  <div className="opacity-80 w-full max-w-[320px]">
                    <TaskItem task={activeTask} isDraggable={false} />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          )}
          </div>
        </div>
      </div>
      
      <Dialog open={newTask} onOpenChange={(open) => {
        if (!open) handleCloseDialog();
      }}>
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
                tags: []
              }}
              onComplete={handleTaskComplete}
              onCancel={handleCloseDialog}
              compact={true}
              hideButtons={true}
              formId="add-task-main-form"
            />
          </div>
          <div className="px-6 py-4 border-t mt-auto">
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="add-task-main-form"
                className="h-8 text-xs"
              >
                Create Task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-[450px] p-5 rounded-xl border-none">
          <AlertDialogHeader className="space-y-3">
            <AlertDialogTitle className="text-xl font-semibold">Delete Selected Tasks</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Are you sure you want to delete {selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''}?
              This action cannot be undone and all data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-2 mt-5">
            <AlertDialogCancel className="rounded-lg border-none bg-muted/60 hover:bg-muted h-10">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmBatchDelete} 
              className="rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10"
            >
              Delete Tasks
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showTodoDialog} onOpenChange={setShowTodoDialog}>
        <AlertDialogContent className="max-w-[450px] p-5 rounded-xl border-none">
          <AlertDialogHeader className="space-y-3">
            <AlertDialogTitle className="text-xl font-semibold">Mark Tasks as Todo</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Are you sure you want to mark {selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''} as Todo?
              This will change the status of all selected tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-2 mt-5">
            <AlertDialogCancel className="rounded-lg border-none bg-muted/60 hover:bg-muted h-10">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmBatchTodo} 
              className="rounded-lg bg-blue-500 text-white hover:bg-blue-600 h-10"
            >
              Mark as Todo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showInProgressDialog} onOpenChange={setShowInProgressDialog}>
        <AlertDialogContent className="max-w-[450px] p-5 rounded-xl border-none">
          <AlertDialogHeader className="space-y-3">
            <AlertDialogTitle className="text-xl font-semibold">Mark Tasks as In Progress</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Are you sure you want to mark {selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''} as In Progress?
              This will change the status of all selected tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-2 mt-5">
            <AlertDialogCancel className="rounded-lg border-none bg-muted/60 hover:bg-muted h-10">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmBatchInProgress} 
              className="rounded-lg bg-amber-500 text-white hover:bg-amber-600 h-10"
            >
              Mark as In Progress
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
        <AlertDialogContent className="max-w-[450px] p-5 rounded-xl border-none">
          <AlertDialogHeader className="space-y-3">
            <AlertDialogTitle className="text-xl font-semibold">Mark Tasks as Complete</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Are you sure you want to mark {selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''} as Complete?
              This will change the status of all selected tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-2 mt-5">
            <AlertDialogCancel className="rounded-lg border-none bg-muted/60 hover:bg-muted h-10">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmBatchComplete} 
              className="rounded-lg bg-green-500 text-white hover:bg-green-600 h-10"
            >
              Mark as Complete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageTransition>
  );
};

export default Tasks;
