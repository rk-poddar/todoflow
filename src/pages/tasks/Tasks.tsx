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
import PageTransition from '@/components/ui/PageTransition';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Task, TaskStatus, useTaskStore } from '@/store/taskStore';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CheckCircle, LayoutGrid, List, Trash, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

// Tasks view modes
type ViewMode = 'list' | 'board';
type TaskTab = 'all' | 'todo' | 'in-progress' | 'completed';

const Tasks = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = (searchParams.get('tab') as TaskTab) || 'all';
  const currentView = (searchParams.get('view') as ViewMode) || 'list';
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState(false);
  
  const { tasks, updateTask, deleteTask, completeTask, reorderTasks } = useTaskStore();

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
    addTask(taskData);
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
  
  // Group tasks by status for board view and sort by position
  const todoTasks = tasks
    .filter(task => task.status === 'todo')
    .sort((a, b) => a.position - b.position);
    
  const inProgressTasks = tasks
    .filter(task => task.status === 'in-progress')
    .sort((a, b) => a.position - b.position);
    
  const completedTasks = tasks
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
  const handleBatchDelete = () => {
    setShowDeleteDialog(true);
  };
  
  // Confirm batch deletion
  const confirmBatchDelete = () => {
    selectedTasks.forEach(id => {
      deleteTask(id);
    });
    setSelectedTasks([]);
    setShowDeleteDialog(false);
  };
  
  // Handle batch mark as complete
  const handleBatchComplete = () => {
    selectedTasks.forEach(id => {
      completeTask(id);
    });
    setSelectedTasks([]);
  };

  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-0">
            <div>
              <h1 className="text-lg xs:text-xl font-semibold tracking-tight">Tasks</h1>
              <p className="text-muted-foreground/70 text-xs">
                Manage your tasks efficiently
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant={currentView === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleViewChange('list')}
                className="px-2 h-7 flex-1 xs:flex-initial"
              >
                <List size={15} />
                <span className="ml-1 xs:inline text-xs">List</span>
              </Button>
              <Button
                variant={currentView === 'board' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleViewChange('board')}
                className="px-2 h-7 flex-1 xs:flex-initial"
              >
                <LayoutGrid size={15} />
                <span className="ml-1 xs:inline text-xs">Board</span>
              </Button>
            </div>
          </div>
          
          {/* Batch Actions Bar */}
          {selectedTasks.length > 0 && (
            <div className="bg-card border border-border rounded-lg p-2 flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-0">
              <div className="flex items-center gap-2">
                <span className="text-xs xs:text-sm font-medium">{selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''} selected</span>
                <Button variant="ghost" size="sm" onClick={clearSelections} className="h-7 xs:h-8 text-xs">
                  <X size={14} className="mr-1" />
                  Clear
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleBatchComplete} className="h-7 xs:h-8 text-xs">
                  <CheckCircle size={14} className="mr-1" />
                  Mark Complete
                </Button>
                <Button variant="outline" size="sm" onClick={handleBatchDelete} className="h-7 xs:h-8 text-xs text-destructive hover:text-destructive">
                  <Trash size={14} className="mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          )}
          
          {currentView === 'list' ? (
            // List View
            <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="mb-4 w-full flex">
                <TabsTrigger value="all" className="flex-1 text-xs xs:text-sm">All Tasks</TabsTrigger>
                <TabsTrigger value="todo" className="flex-1 text-xs xs:text-sm">To Do</TabsTrigger>
                <TabsTrigger value="in-progress" className="flex-1 text-xs xs:text-sm">In Progress</TabsTrigger>
                <TabsTrigger value="completed" className="flex-1 text-xs xs:text-sm">Completed</TabsTrigger>
              </TabsList>
              
              <TabsContent value="all">
                <TaskList 
                  title="All Tasks" 
                  emptyMessage="No tasks found. Create your first task to get started."
                />
              </TabsContent>
              
              <TabsContent value="todo">
                <TaskList 
                  status="todo" 
                  title="To Do" 
                  emptyMessage="No pending tasks. Great job!"
                />
              </TabsContent>
              
              <TabsContent value="in-progress">
                <TaskList 
                  status="in-progress" 
                  title="In Progress" 
                  emptyMessage="No tasks in progress."
                />
              </TabsContent>
              
              <TabsContent value="completed">
                <TaskList 
                  status="completed" 
                  title="Completed" 
                  emptyMessage="No completed tasks yet."
                />
              </TabsContent>
            </Tabs>
          ) : (
            // Board View
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              modifiers={[restrictToWindowEdges]}
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
                <Droppable id="todo" type="container">
                  <div className="bg-background rounded-lg border border-border/80 h-full flex flex-col">
                    <div className="p-2 xs:p-3 border-b border-border/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm xs:text-base font-medium flex items-center gap-1.5">
                            <span className="h-2 w-2 bg-blue-500 rounded-full"></span>
                            To Do
                          </h3>
                          <span className="text-[10px] xs:text-xs text-muted-foreground bg-muted/70 px-1.5 py-0.5 rounded-full">
                            {todoTasks.length}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="p-1 xs:p-2 overflow-y-auto flex-1 space-y-1.5 xs:space-y-2 min-h-[200px] md:min-h-[400px]">
                      {todoTasks.length === 0 ? (
                        <div className="flex h-24 xs:h-32 items-center justify-center rounded-md border border-dashed border-border/40 bg-muted/5 mx-1 my-2 xs:my-4">
                          <p className="text-[10px] xs:text-xs text-muted-foreground">No tasks</p>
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
                            />
                          ))}
                        </SortableContext>
                      )}
                    </div>
                  </div>
                </Droppable>
                
                <Droppable id="in-progress" type="container">
                  <div className="bg-background rounded-lg border border-border/80 h-full flex flex-col">
                    <div className="p-2 xs:p-3 border-b border-border/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm xs:text-base font-medium flex items-center gap-1.5">
                            <span className="h-2 w-2 bg-amber-500 rounded-full"></span>
                            In Progress
                          </h3>
                          <span className="text-[10px] xs:text-xs text-muted-foreground bg-muted/70 px-1.5 py-0.5 rounded-full">
                            {inProgressTasks.length}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="p-1 xs:p-2 overflow-y-auto flex-1 space-y-1.5 xs:space-y-2 min-h-[200px] md:min-h-[400px]">
                      {inProgressTasks.length === 0 ? (
                        <div className="flex h-24 xs:h-32 items-center justify-center rounded-md border border-dashed border-border/40 bg-muted/5 mx-1 my-2 xs:my-4">
                          <p className="text-[10px] xs:text-xs text-muted-foreground">No tasks</p>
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
                            />
                          ))}
                        </SortableContext>
                      )}
                    </div>
                  </div>
                </Droppable>
                
                <Droppable id="completed" type="container">
                  <div className="bg-background rounded-lg border border-border/80 h-full flex flex-col">
                    <div className="p-2 xs:p-3 border-b border-border/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm xs:text-base font-medium flex items-center gap-1.5">
                            <span className="h-2 w-2 bg-green-500 rounded-full"></span>
                            Completed
                          </h3>
                          <span className="text-[10px] xs:text-xs text-muted-foreground bg-muted/70 px-1.5 py-0.5 rounded-full">
                            {completedTasks.length}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="p-1 xs:p-2 overflow-y-auto flex-1 space-y-1.5 xs:space-y-2 min-h-[200px] md:min-h-[400px]">
                      {completedTasks.length === 0 ? (
                        <div className="flex h-24 xs:h-32 items-center justify-center rounded-md border border-dashed border-border/40 bg-muted/5 mx-1 my-2 xs:my-4">
                          <p className="text-[10px] xs:text-xs text-muted-foreground">No tasks</p>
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
      
      {/* Task Creation Dialog */}
      <Dialog open={newTask} onOpenChange={(open) => {
        if (!open) handleCloseDialog();
      }}>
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
              tags: []
            }}
            onComplete={handleTaskComplete}
            onCancel={handleCloseDialog}
          />
        </DialogContent>
      </Dialog>
      
      {/* Confirmation dialog for batch deletion */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-[95vw] p-4 xs:p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tasks</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''}?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col xs:flex-row gap-2 xs:gap-0">
            <AlertDialogCancel className="mt-0">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBatchDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageTransition>
  );
};

export default Tasks;
