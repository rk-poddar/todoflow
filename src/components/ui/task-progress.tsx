import { cn } from "@/lib/utils";
import { TaskStatus } from "@/store/taskStore";
import { CheckCircle, Circle, Clock } from "lucide-react";

interface TaskProgressProps {
  status: TaskStatus;
  className?: string;
  showIcon?: boolean;
  compact?: boolean;
}

export const TaskProgress = ({ status, className, showIcon = true, compact = false }: TaskProgressProps) => {
  // Choose icon, color, and text based on status
  const statusConfig = {
    'completed': {
      icon: <CheckCircle className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />,
      color: "bg-green-50 dark:bg-green-900/10",
      textColor: "text-green-700 dark:text-green-400",
      text: compact ? "Done" : "Completed"
    },
    'in-progress': {
      icon: <Clock className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />,
      color: "bg-amber-50 dark:bg-amber-900/10",
      textColor: "text-amber-700 dark:text-amber-400",
      text: compact ? "Active" : "In Progress"
    },
    'todo': {
      icon: <Circle className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />,
      color: "bg-blue-50 dark:bg-blue-900/10",
      textColor: "text-blue-700 dark:text-blue-400", 
      text: "To Do"
    }
  };
  
  const config = statusConfig[status];
  
  return (
    <div className={cn("flex items-center", className)}>
      <div 
        className={cn(
          "inline-flex items-center rounded-full gap-1", 
          compact ? "px-1 py-0" : "px-1.5 py-0.5",
          "text-xs", 
          config.color, 
          config.textColor
        )}
      >
        {showIcon && config.icon}
        <span className={compact ? "text-[10px]" : "text-xs"}>{config.text}</span>
      </div>
    </div>
  );
}; 