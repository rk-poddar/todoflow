import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { Task, TaskPriority, useTaskStore } from '@/store/taskStore';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format, isBefore, isToday, isTomorrow } from 'date-fns';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Edit, Flag, GripVertical, MoreHorizontal, Trash } from 'lucide-react';
import React, { useState } from 'react';
import { TooltipProvider } from '../ui/tooltip';
import TaskForm from './TaskForm';

interface TaskItemProps {
  task: Task;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  isDraggable?: boolean;
}

const priorityClasses: Record<TaskPriority, string> = {
  low: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300',
  medium: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300',
  high: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300',
};

const priorityIcons: Record<TaskPriority, React.ReactNode> = {
  low: <Flag size={14} className="text-blue-500 dark:text-blue-400" />,
  medium: <Flag size={14} className="text-yellow-500 dark:text-yellow-400" />,
  high: <Flag size={14} className="text-red-500 dark:text-red-400" />,
};

const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  isSelected, 
  onSelect,
  isDraggable = true 
}) => {
  const { updateTask, deleteTask, completeTask } = useTaskStore();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const isCompleted = task.status === 'completed';
  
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
  const isDueSoon = task.dueDate && isToday(new Date(task.dueDate));
  const isOverdue = task.dueDate && isBefore(new Date(task.dueDate), new Date()) && !isToday(new Date(task.dueDate));
  const isTomorrowDue = task.dueDate && isTomorrow(new Date(task.dueDate));
  
  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent task selection when completing
    completeTask(task.id);
  };

  const handleDelete = () => {
    deleteTask(task.id);
  };
  
  const handleEdit = () => {
    setIsEditDialogOpen(true);
  };
  
  const handleUpdateTask = (updatedTaskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    updateTask(task.id, updatedTaskData);
    setIsEditDialogOpen(false);
  };
  
  const handleSelect = () => {
    if (onSelect) {
      onSelect(task.id);
    }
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
          'bg-card rounded-lg border shadow-sm overflow-hidden transition-colors',
          isCompleted && 'bg-muted/30',
          isSelected && 'ring-2 ring-primary',
          isOverdue && !isCompleted && 'border-red-500/30',
          isDueSoon && !isCompleted && 'border-yellow-500/30',
          !isOverdue && !isDueSoon && 'border-border/50',
          isDragging && 'cursor-grabbing',
          isDraggable && 'hover:border-primary/40 hover:shadow-md'
        )}
        onClick={handleSelect}
        data-task-id={task.id}
        data-task-status={task.status}
      >
        <div className="p-2.5 xs:p-3.5 space-y-1.5 xs:space-y-2">
          <div className="flex items-start gap-1.5 xs:gap-2">
            {isDraggable && (
              <div 
                className={cn(
                  "cursor-grab mt-0.5 text-muted-foreground/30 transition-colors",
                  isDraggable && "hover:text-primary focus:text-primary",
                  "drag-handle flex-shrink-0"
                )}
                {...attributes} 
                {...listeners}
                title="Drag to reorder"
                data-task-status={task.status}
                data-task-id={task.id}
              >
                <GripVertical size={14} className="xs:h-4 xs:w-4" />
              </div>
            )}
            
            <Button
              variant="ghost"
              className="rounded-full h-4 w-4 xs:h-5 xs:w-5 mt-0.5 p-0 flex-shrink-0"
              onClick={handleComplete}
            >
              <CheckCircle 
                className={cn(
                  'h-4 w-4 xs:h-5 xs:w-5', 
                  task.status === 'completed' && 'text-green-500',
                  task.status === 'in-progress' && 'text-amber-500',
                  task.status === 'todo' && 'text-blue-500'
                )} 
              />
              <span className="sr-only">Mark as {isCompleted ? 'incomplete' : 'complete'}</span>
            </Button>
            
            <div className="min-w-0 flex-grow">
              <div className="flex items-start justify-between gap-1">
                <h3
                  className={cn(
                    'font-medium leading-tight text-sm xs:text-base text-balance break-words',
                    isCompleted && 'line-through text-muted-foreground/70'
                  )}
                >
                  {task.title}
                </h3>
                
                <div className="flex-shrink-0 mt-0.5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-5 w-5 xs:h-6 xs:w-6 -mr-1">
                        <MoreHorizontal className="h-3 w-3 xs:h-3.5 xs:w-3.5 text-muted-foreground/70" />
                        <span className="sr-only">More options</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={handleEdit}>
                        <Edit className="mr-2 h-3.5 w-3.5" />
                        <span>Edit</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={handleComplete}
                        className={isCompleted ? "text-muted-foreground" : "text-green-600"}
                      >
                        <CheckCircle className="mr-2 h-3.5 w-3.5" />
                        <span>Mark {isCompleted ? 'Incomplete' : 'Complete'}</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                        <Trash className="mr-2 h-3.5 w-3.5" />
                        <span>Delete</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>
          
          {task.description && (
            <p className="text-xs xs:text-sm text-muted-foreground/70 break-words line-clamp-2 ml-6 xs:ml-7">
              {task.description}
            </p>
          )}
          
          <div className="flex flex-wrap items-center justify-between ml-6 xs:ml-7 mt-1.5 xs:mt-2.5 gap-y-1.5">
            <div className="flex items-center gap-1.5 xs:gap-2 flex-wrap">
              <span
                className={cn(
                  'h-3.5 xs:h-4 rounded-full px-1 xs:px-1.5 text-[10px] xs:text-xs font-medium whitespace-nowrap flex items-center',
                  priorityClasses[task.priority]
                )}
              >
                {priorityIcons[task.priority]}
                <span className="ml-0.5">{task.priority}</span>
              </span>
              
              {task.dueDate && (
                <span className={cn(
                  "whitespace-nowrap flex items-center gap-0.5 xs:gap-1 text-[10px] xs:text-xs",
                  isOverdue && !isCompleted && "text-red-500",
                  isDueSoon && !isCompleted && "text-yellow-500",
                  isTomorrowDue && !isCompleted && "text-blue-500",
                  !isOverdue && !isDueSoon && !isTomorrowDue && "text-muted-foreground/70"
                )}>
                  <Calendar size={10} />
                  {format(new Date(task.dueDate), 'MMM d')}
                  {isOverdue && !isCompleted && " (Overdue)"}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-1.5 xs:gap-2">
              {task.tags && task.tags.length > 0 && (
                <div className="flex gap-1">
                  {task.tags.slice(0, 1).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-secondary/50 px-1 xs:px-1.5 py-0.5 text-[10px] xs:text-xs text-secondary-foreground/70"
                    >
                      {tag}
                    </span>
                  ))}
                  {task.tags.length > 1 && (
                    <span className="rounded-full bg-secondary/50 px-1 xs:px-1.5 py-0.5 text-[10px] xs:text-xs text-secondary-foreground/70">
                      +{task.tags.length - 1}
                    </span>
                  )}
                </div>
              )}
              
              {task.assignedTo && (
                <div className="flex items-center">
                  <Avatar className="h-3.5 w-3.5 xs:h-4 xs:w-4">
                    <AvatarImage src="/placeholder-user.png" alt="Assigned user" />
                    <AvatarFallback className="text-[7px] xs:text-[8px]">{task.assignedTo.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Edit task</DialogTitle>
            </DialogHeader>
            <TaskForm
              onComplete={handleUpdateTask}
              onCancel={() => setIsEditDialogOpen(false)}
              initialValues={task}
            />
          </DialogContent>
        </Dialog>
      </motion.div>
    </TooltipProvider>
  );
};

export default TaskItem;
