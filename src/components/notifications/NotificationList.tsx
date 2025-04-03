import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Task, useTaskStore } from '@/store/taskStore';
import { isBefore, isToday, isTomorrow } from 'date-fns';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Notification {
  id: string;
  taskId: string;
  title: string;
  message: string;
  type: 'overdue' | 'due-today' | 'due-tomorrow' | 'upcoming';
  timestamp: Date;
  read: boolean;
}

export function NotificationList() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const tasks = useTaskStore(state => state.tasks);

  useEffect(() => {
    // Generate notifications for tasks
    const newNotifications: Notification[] = tasks
      .filter((task: Task) => task.dueDate && task.status !== 'completed')
      .map((task: Task) => {
        const dueDate = new Date(task.dueDate);
        const isOverdue = isBefore(dueDate, new Date());
        const isDueToday = isToday(dueDate);
        const isDueTomorrow = isTomorrow(dueDate);
        const hoursUntilDue = (dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60);

        if (isOverdue) {
          return {
            id: `overdue-${task.id}`,
            taskId: task.id,
            title: 'Task Overdue',
            message: `${task.title} is overdue!`,
            type: 'overdue',
            timestamp: dueDate,
            read: false,
          };
        } else if (isDueToday) {
          return {
            id: `today-${task.id}`,
            taskId: task.id,
            title: 'Task Due Today',
            message: `${task.title} is due today!`,
            type: 'due-today',
            timestamp: dueDate,
            read: false,
          };
        } else if (isDueTomorrow) {
          return {
            id: `tomorrow-${task.id}`,
            taskId: task.id,
            title: 'Task Due Tomorrow',
            message: `${task.title} is due tomorrow!`,
            type: 'due-tomorrow',
            timestamp: dueDate,
            read: false,
          };
        } else if (hoursUntilDue <= 1) {
          return {
            id: `upcoming-${task.id}`,
            taskId: task.id,
            title: 'Upcoming Task',
            message: `${task.title} is due in less than an hour!`,
            type: 'upcoming',
            timestamp: dueDate,
            read: false,
          };
        }
        return null;
      })
      .filter(Boolean) as Notification[];

    // Sort notifications by timestamp (most recent first)
    newNotifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    
    setNotifications(newNotifications);
    setUnreadCount(newNotifications.filter(n => !n.read).length);
  }, [tasks]);

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    setNotifications(prev => 
      prev.map(n => 
        n.id === notification.id ? { ...n, read: true } : n
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));

    // Navigate to the task
    navigate(`/tasks/${notification.taskId}`);
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'overdue':
        return '⚠️';
      case 'due-today':
      case 'due-tomorrow':
        return '📅';
      case 'upcoming':
        return '⏰';
      default:
        return '📌';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] font-medium text-white flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[300px]">
          <DropdownMenuGroup>
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className="flex items-start gap-2 py-3 cursor-pointer"
                  onClick={() => handleNotificationClick(notification)}
                >
                  <span className="text-lg">{getNotificationIcon(notification.type)}</span>
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">{notification.title}</span>
                    <span className="text-sm text-muted-foreground">
                      {notification.message}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {notification.timestamp.toLocaleString()}
                    </span>
                  </div>
                </DropdownMenuItem>
              ))
            ) : (
              <div className="py-4 text-center text-sm text-muted-foreground">
                No notifications
              </div>
            )}
          </DropdownMenuGroup>
        </ScrollArea>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-center text-sm text-muted-foreground cursor-pointer"
          onClick={() => navigate('/notifications')}
        >
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 