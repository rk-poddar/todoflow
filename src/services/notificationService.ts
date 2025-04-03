import { useNotificationStore } from '@/store/notificationStore';
import { Task } from '@/store/taskStore';
import { isBefore, isToday, isTomorrow } from 'date-fns';

class NotificationService {
  private static instance: NotificationService;
  private permission: NotificationPermission = 'default';
  private checkInterval: NodeJS.Timeout | null = null;
  private notifiedTasks: Set<string> = new Set();

  private constructor() {
    this.requestPermission();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private async requestPermission() {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return;
    }

    if (Notification.permission === 'granted') {
      this.permission = 'granted';
      return;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      this.permission = permission;
    }
  }

  public isEnabled(): boolean {
    const { enabled } = useNotificationStore.getState();
    return enabled && this.permission === 'granted';
  }

  public startChecking(tasks: Task[]) {
    // Stop any existing interval
    this.stopChecking();

    // Only start checking if notifications are enabled
    if (!this.isEnabled()) {
      return;
    }

    // Check immediately
    this.checkUpcomingDeadlines(tasks);

    // Then check every minute
    this.checkInterval = setInterval(() => {
      this.checkUpcomingDeadlines(tasks);
    }, 60 * 1000);
  }

  public stopChecking() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  private checkUpcomingDeadlines(tasks: Task[]) {
    // Check if notifications are enabled before proceeding
    if (!this.isEnabled()) return;

    const now = new Date();
    const tasksToNotify = tasks.filter(task => {
      if (!task.dueDate || task.status === 'completed' || this.notifiedTasks.has(task.id)) {
        return false;
      }

      const dueDate = new Date(task.dueDate);
      const hoursUntilDue = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);

      // Notify for:
      // - Tasks due in the next hour
      // - Tasks due today
      // - Tasks due tomorrow
      return hoursUntilDue <= 1 || isToday(dueDate) || isTomorrow(dueDate);
    });

    tasksToNotify.forEach(task => {
      this.showNotification(task);
      this.notifiedTasks.add(task.id);
    });

    // Clean up old notifications after 24 hours
    setTimeout(() => {
      this.notifiedTasks.clear();
    }, 24 * 60 * 60 * 1000);
  }

  private showNotification(task: Task) {
    if (!task.dueDate || !this.isEnabled()) return;

    const dueDate = new Date(task.dueDate);
    const isOverdue = isBefore(dueDate, new Date());
    const isDueToday = isToday(dueDate);
    const isDueTomorrow = isTomorrow(dueDate);

    let title = '';
    let body = '';

    if (isOverdue) {
      title = '⚠️ Task Overdue';
      body = `${task.title} is overdue!`;
    } else if (isDueToday) {
      title = '📅 Task Due Today';
      body = `${task.title} is due today!`;
    } else if (isDueTomorrow) {
      title = '📅 Task Due Tomorrow';
      body = `${task.title} is due tomorrow!`;
    } else {
      title = '⏰ Upcoming Task';
      body = `${task.title} is due in less than an hour!`;
    }

    new Notification(title, {
      body,
      icon: '/favicon.ico',
      tag: task.id,
      data: task,
      requireInteraction: true,
    });
  }
}

export const notificationService = NotificationService.getInstance(); 