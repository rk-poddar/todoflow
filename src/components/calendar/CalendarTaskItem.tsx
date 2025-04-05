import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/store/projectStore';
import { Task, TaskStatus } from '@/store/taskStore';
import { format, isBefore, isToday } from 'date-fns';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Clock, Edit, FolderIcon, MoreHorizontal, Play, Trash } from 'lucide-react';
import React, { useState } from 'react';
import { useDrag } from 'react-dnd';
import { Button } from '../ui/button';

// Item type for drag and drop
const ITEM_TYPE = 'TASK';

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

interface CalendarTaskItemProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onComplete: (id: string) => void;
  onUpdateStatus: (id: string, status: TaskStatus) => void;
}

const CalendarTaskItem: React.FC<CalendarTaskItemProps> = ({ 
  task, 
  onEdit, 
  onDelete, 
  onComplete,
  onUpdateStatus
}) => {
  const [isHovering, setIsHovering] = useState(false);
  const { projects } = useProjectStore();

  // Set up drag and drop
  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: { id: task.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  // Calculate due date status
  const isOverdue = task.dueDate && isBefore(new Date(task.dueDate), new Date()) && !isToday(new Date(task.dueDate));
  
  // Get project name function
  const getProjectName = (projectId?: string) => {
    if (!projectId) return "No Project";
    const project = projects.find(p => p.id === projectId);
    return project ? project.name : "Unknown Project";
  };

  return (
    <TooltipProvider>
      <motion.div
        ref={drag}
        key={task.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.15 }}
        className={cn(
          'border rounded-lg bg-background relative shadow-sm hover:shadow-md transition-all duration-200',
          isDragging && 'opacity-40',
          task.status === 'completed' && 'opacity-70'
        )}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* Status indicator line */}
        <div 
          className={cn(
            "absolute left-0 top-0 h-full w-1 rounded-l-lg",
            task.status === 'todo' ? "bg-blue-500" : 
            task.status === 'in-progress' ? "bg-amber-500" : 
            "bg-green-500"
          )}
        />

        {/* Action buttons at top-right corner */}
        <div 
          className={cn(
            "task-action-buttons absolute top-1 right-1 flex items-center space-x-1 z-20 bg-background/80 backdrop-blur-sm p-0.5 rounded-lg shadow-sm transition-all duration-200",
            isHovering ? "opacity-100" : "opacity-60"
          )}
        >
          {task.status !== 'todo' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-5 w-5 rounded-full text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30" 
                  onClick={() => onUpdateStatus(task.id, 'todo')}
                >
                  <Clock className="h-3 w-3" />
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
                  className="h-5 w-5 rounded-full text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30" 
                  onClick={() => onUpdateStatus(task.id, 'in-progress')}
                >
                  <Play className="h-3 w-3" />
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
                  className="h-5 w-5 rounded-full text-green-500 hover:bg-green-50 dark:hover:bg-green-900/30" 
                  onClick={() => onComplete(task.id)}
                >
                  <CheckCircle className="h-3 w-3" />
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
                className="h-5 w-5 rounded-full hover:bg-secondary"
              >
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-lg">
              <DropdownMenuItem onClick={() => onEdit(task)} className="gap-2">
                <Edit className="h-3.5 w-3.5" />
                <span>Edit Task</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                disabled={task.status === 'todo'} 
                onClick={() => onUpdateStatus(task.id, 'todo')}
                className="gap-2"
              >
                <Clock className="h-3.5 w-3.5 text-blue-500" />
                <span>Mark as Todo</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                disabled={task.status === 'in-progress'} 
                onClick={() => onUpdateStatus(task.id, 'in-progress')}
                className="gap-2"
              >
                <Play className="h-3.5 w-3.5 text-amber-500" />
                <span>Mark as In Progress</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                disabled={task.status === 'completed'} 
                onClick={() => onComplete(task.id)}
                className="gap-2"
              >
                <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                <span>Mark as Completed</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive gap-2"
                onClick={() => onDelete(task.id)}
              >
                <Trash className="h-3.5 w-3.5" />
                <span>Delete Task</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="p-2 pl-3.5">
          <div className="flex flex-col gap-1">
            {/* Task title */}
            <h3
              className={cn(
                "text-xs font-medium leading-tight truncate max-w-[calc(100%-24px)]",
                task.status === 'completed'
              )}
            >
              {task.title}
            </h3>
            
            {/* Task metadata row - priority and date */}
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <PriorityBadge priority={task.priority} />
              
              {task.dueDate && (
                <p className={cn(
                  "text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap border", 
                  isOverdue 
                    ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" 
                    : "bg-muted/50 text-muted-foreground border-muted"
                )}>
                  <Calendar className="h-2 w-2" />
                  <span>{format(new Date(task.dueDate), "MMM d")}</span>
                </p>
              )}
            </div>
        
            {/* Task description - smaller and more compact */}
            {task.description && (
              <p className="text-[9px] text-muted-foreground line-clamp-1 mb-1">
                {task.description}
              </p>
            )}
        
            {/* Tags - compact display */}
            {task.tags && task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1 max-w-full">
                {task.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex text-[9px] bg-secondary/80 px-1.5 py-0.5 rounded-full text-secondary-foreground truncate max-w-[60px]"
                  >
                    #{tag}
                  </span>
                ))}
                
                {task.tags.length > 2 && (
                  <span className="inline-flex text-[9px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground">
                    +{task.tags.length - 2}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* Project footer - more compact */}
        {task.projectId && (
          <div className="border-t border-border/40 px-2 py-1 bg-muted/30 rounded-b-lg flex items-center gap-1 text-[9px] text-muted-foreground/70">
            <FolderIcon className="h-2 w-2" />
            <span className="truncate">{getProjectName(task.projectId)}</span>
          </div>
        )}
      </motion.div>
    </TooltipProvider>
  );
};

export default CalendarTaskItem; 