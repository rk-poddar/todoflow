import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PageTransition from '@/components/ui/PageTransition';
import { Task, useTaskStore } from '@/store/taskStore';
import { isBefore, isToday, isTomorrow } from 'date-fns';
import { ArrowLeft, Bell } from 'lucide-react';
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

export default function Notifications() {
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

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'overdue':
        return 'text-red-500';
      case 'due-today':
        return 'text-orange-500';
      case 'due-tomorrow':
        return 'text-yellow-500';
      case 'upcoming':
        return 'text-blue-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <PageTransition>
      <div className="container mx-auto py-8 space-y-8">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="text-muted-foreground mt-2">
              View and manage your task notifications
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>All Notifications</CardTitle>
                <CardDescription>
                  {unreadCount} unread notifications
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                <span className="text-lg font-medium">{notifications.length}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-colors hover:bg-accent ${
                      !notification.read ? 'bg-accent/50' : ''
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <span className={`text-2xl ${getNotificationColor(notification.type)}`}>
                      {getNotificationIcon(notification.type)}
                    </span>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">{notification.title}</h3>
                        <span className="text-sm text-muted-foreground">
                          {notification.timestamp.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {notification.message}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  No notifications to display
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
} 