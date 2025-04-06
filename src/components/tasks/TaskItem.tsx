import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/store/projectStore';
import { Task, TaskStatus, useTaskStore } from '@/store/taskStore';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format, isBefore, isToday } from 'date-fns';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Clock, Edit, FolderIcon, MoreHorizontal, Play, Trash } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import TaskForm from './TaskForm';

interface TaskItemProps {
  task: Task;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  isDraggable?: boolean;
}

// Define max visible tags constant
const MAX_VISIBLE_TAGS = 3;

// Priority badge component
const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const colorMap = {
    low: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    medium: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    high: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  };
  
  return (
    <span className={cn(
      "text-[10px] px-2 py-0.5 rounded-full border", 
      colorMap[priority as keyof typeof colorMap] || "bg-gray-100 text-gray-600"
    )}>
      {priority}
    </span>
  );
};

// Task status icon component
const TaskStatusIcon: React.FC<{ status: string, className?: string }> = ({ status, className }) => {
  const colorMap = {
    todo: "text-blue-500",
    "in-progress": "text-amber-500",
    completed: "text-green-500",
  };
  
  return (
    <CheckCircle className={cn(className, colorMap[status as keyof typeof colorMap] || "")} />
  );
};

const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  isSelected, 
  onSelect,
  isDraggable = true 
}) => {
  const { updateTask, deleteTask, completeTask } = useTaskStore();
  const { projects } = useProjectStore();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  
  // Set up sortable instead of draggable for proper reordering
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task.id,
    disabled: !isDraggable,
    data: {
      type: 'task',
      task,
      status: task.status,
    }
  });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 10 : 1,
  };
  
  // Calculate due date status
  const isOverdue = task.dueDate && isBefore(new Date(task.dueDate), new Date()) && !isToday(new Date(task.dueDate));
  
  // Get project name function
  const getProjectName = (projectId?: string) => {
    if (!projectId) return "No Project";
    const project = projects.find(p => p.id === projectId);
    return project ? project.name : "Unknown Project";
  };
  
  const handleUpdateTask = (updatedTaskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    updateTask(task.id, updatedTaskData);
    setIsEditDialogOpen(false);
  };

  const handleUpdateStatus = (status: TaskStatus) => {
    updateTask(task.id, { status });
  };
  
  const handleDelete = () => {
    deleteTask(task.id);
  };

  const handleToggleComplete = () => {
    completeTask(task.id);
  };
  
  const handleTaskClick = (e: React.MouseEvent) => {
    // Prevent opening dialog when clicking on checkbox or dropdown
    if (e.target instanceof HTMLElement && 
        (e.target.closest('input[type="checkbox"]') || 
         e.target.getAttribute('role') === 'checkbox' ||
         e.target.closest('[data-dropdown-trigger]') ||
         e.target.closest('.task-action-buttons'))) {
      return;
    }
    
    // Only open dialog if not dragging and not in draggable mode
    if (!isDragging && !isDraggable) {
      setIsEditDialogOpen(true);
    }
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditDialogOpen(true);
  };

  return (
    <TooltipProvider>
      <motion.div
        ref={setNodeRef}
        style={style}
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: isDragging ? 0.6 : 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className={cn(
          "border rounded-lg bg-background relative group transition-all duration-200",
          isDraggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
          isSelected 
            ? "shadow-md dark:shadow-primary/20 shadow-primary/10 bg-primary/[0.02] dark:bg-primary/[0.03]" 
            : "hover:border-primary/20 shadow-sm hover:shadow"
        )}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        {...attributes} 
        {...listeners}
        onClick={handleTaskClick}
      >
        {/* Status indicator line */}
        <div 
          className={cn(
            "absolute left-0 top-0 h-full rounded-l-lg transition-all",
            isSelected 
              ? "w-2 border-r border-r-primary/10" 
              : "w-1",
            task.status === 'todo' 
              ? isSelected ? "bg-blue-500/90" : "bg-blue-500" 
              : task.status === 'in-progress' 
                ? isSelected ? "bg-amber-500/90" : "bg-amber-500" 
                : isSelected ? "bg-green-500/90" : "bg-green-500"
          )}
        />

        {/* Action buttons at top-right corner */}
        <div 
          className={cn(
            "task-action-buttons absolute top-2 right-2 flex items-center space-x-1 z-20 bg-background/80 backdrop-blur-sm p-0.5 rounded-lg shadow-sm transition-all duration-200",
            isHovering ? "opacity-100" : "opacity-60"
          )}
        >
          {task.status !== 'todo' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-full text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUpdateStatus('todo');
                  }}
                >
                  <Clock className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Mark as Todo</p>
              </TooltipContent>
            </Tooltip>
          )}

          {task.status !== 'in-progress' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-full text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUpdateStatus('in-progress');
                  }}
                >
                  <Play className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Mark In Progress</p>
              </TooltipContent>
            </Tooltip>
          )}

          {task.status !== 'completed' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-full text-green-500 hover:bg-green-50 dark:hover:bg-green-900/30" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleComplete();
                  }}
                >
                  <CheckCircle className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Mark Complete</p>
              </TooltipContent>
            </Tooltip>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger data-dropdown-trigger="true" asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full hover:bg-secondary"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-lg">
              <DropdownMenuItem onClick={handleEditClick} className="gap-2">
                <Edit className="h-4 w-4" />
                <span>Edit Task</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                disabled={task.status === 'todo'} 
                onClick={() => handleUpdateStatus('todo')}
                className="gap-2"
              >
                <Clock className="h-4 w-4 text-blue-500" />
                <span>Mark as Todo</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                disabled={task.status === 'in-progress'} 
                onClick={() => handleUpdateStatus('in-progress')}
                className="gap-2"
              >
                <Play className="h-4 w-4 text-amber-500" />
                <span>Mark as In Progress</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                disabled={task.status === 'completed'} 
                onClick={() => handleUpdateStatus('completed')}
                className="gap-2"
              >
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Mark as Completed</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive gap-2"
                onClick={handleDelete}
              >
                <Trash className="h-4 w-4" />
                <span>Delete Task</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="p-3 xs:p-4 pl-5">
          <div className="flex items-start gap-3">
            <div className="relative flex-shrink-0 mt-0.5">
              {onSelect && (
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => onSelect?.(task.id)}
                  className="h-4 w-4 cursor-pointer rounded-sm"
                />
              )}
              
              {!onSelect && (
                <TaskStatusIcon status={task.status} className="h-4 w-4" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              {/* Task title with proper spacing for action buttons */}
              <div className="flex items-center justify-between mb-2">
                <h3
                  className={cn(
                    "text-sm font-medium leading-tight truncate max-w-[calc(100%-30px)]",
                    task.completed && "line-through text-muted-foreground/70"
                  )}
                >
                  {task.title}
                </h3>
              </div>
              
              {/* Task metadata row - priority and date */}
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <PriorityBadge priority={task.priority} />
                
                {task.dueDate && (
                  <p className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap border", 
                    isOverdue 
                      ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" 
                      : "bg-muted/50 text-muted-foreground border-muted"
                  )}>
                    <Calendar className="h-2.5 w-2.5" />
                    <span>{format(new Date(task.dueDate), "MMM d")}</span>
                  </p>
                )}
              </div>
          
              {/* Task description */}
              {task.description && (
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                  {task.description}
                </p>
              )}
          
              {/* Tags and assignee row */}
              <div className="flex items-center justify-between mt-2">
                <div className="flex flex-wrap gap-1.5 max-w-[75%]">
                  {task.tags && task.tags.length > 0 && task.tags.slice(0, MAX_VISIBLE_TAGS).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex text-[10px] bg-secondary/80 px-2 py-0.5 rounded-full text-secondary-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                  
                  {task.tags && task.tags.length > MAX_VISIBLE_TAGS && (
                    <span className="inline-flex text-[10px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
                      +{task.tags.length - MAX_VISIBLE_TAGS}
                    </span>
                  )}
                </div>
                
                {task.assignedTo && task.assignedTo !== 'unassigned' && (
                  <div className="flex-shrink-0">
                    <div className="h-6 w-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-medium shadow-sm" title={task.assignedTo}>
                      {task.assignedTo.charAt(0).toUpperCase()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Project footer */}
        {task.projectId && (
          <div className="border-t border-border/40 px-4 py-1.5 bg-muted/30 rounded-b-lg flex items-center gap-1.5 text-xs text-muted-foreground/70">
            <FolderIcon className="h-3 w-3" />
            <span className="truncate">
              {getProjectName(task.projectId)}
            </span>
          </div>
        )}
      </motion.div>
        
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-6 pt-6 pb-3 border-b">
            <DialogTitle className="text-lg">Edit task</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 overflow-y-auto flex-1">
            <TaskForm
              onComplete={handleUpdateTask}
              onCancel={() => setIsEditDialogOpen(false)}
              initialValues={task}
              compact={true}
              hideButtons={true}
              formId="edit-task-form"
            />
          </div>
          <div className="px-6 py-4 border-t mt-auto">
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="edit-task-form"
                className="h-8 text-xs"
              >
                Update Task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
};

export default TaskItem;
