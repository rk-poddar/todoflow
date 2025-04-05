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
      barColor: "bg-green-500",
      text: compact ? "Done" : "Completed"
    },
    'in-progress': {
      icon: <Clock className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />,
      color: "bg-amber-50 dark:bg-amber-900/10",
      textColor: "text-amber-700 dark:text-amber-400",
      barColor: "bg-amber-500",
      text: compact ? "Active" : "In Progress"
    },
    'todo': {
      icon: <Circle className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />,
      color: "bg-blue-50 dark:bg-blue-900/10",
      textColor: "text-blue-700 dark:text-blue-400",
      barColor: "bg-blue-500",
      text: "Todo"
    }
  };
  
  const config = statusConfig[status];
  
  // Render as a progress bar
  if (className) {
    return (
      <div className={cn("w-full bg-muted rounded-full overflow-hidden", className)}>
        <div 
          className={cn(
            "h-full rounded-full", 
            config.barColor
          )} 
          style={{ 
            width: status === 'completed' ? '100%' : 
                 status === 'in-progress' ? '60%' : 
                 '10%' 
          }}
        />
      </div>
    );
  }
  
  // Render as a status badge
  return (
    <div className="flex items-center">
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