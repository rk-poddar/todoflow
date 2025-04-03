import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { notificationSound } from '@/services/NotificationSoundService';
import { useNotificationStore } from '@/store/notificationStore';
import { useTaskStore } from '@/store/taskStore';
import { addDays, addMinutes } from 'date-fns';

export function TestNotifications() {
  const addTask = useTaskStore(state => state.addTask);
  const { enabled } = useNotificationStore();
  const { toast } = useToast();

  const createTestTasks = () => {
    // Only create test tasks if notifications are enabled
    if (!enabled) {
      toast({
        title: "Notifications Disabled",
        description: "Please enable notifications first to test notification features.",
        variant: "destructive",
      });
      return;
    }

    // Task due in 30 minutes
    addTask({
      title: 'Upcoming Test Task',
      description: 'This task is due in 30 minutes',
      status: 'todo',
      priority: 'high',
      dueDate: addMinutes(new Date(), 30),
      tags: ['test'],
    });

    // Task due today
    addTask({
      title: 'Today Test Task',
      description: 'This task is due today',
      status: 'todo',
      priority: 'medium',
      dueDate: new Date(),
      tags: ['test'],
    });

    // Task due tomorrow
    addTask({
      title: 'Tomorrow Test Task',
      description: 'This task is due tomorrow',
      status: 'todo',
      priority: 'low',
      dueDate: addDays(new Date(), 1),
      tags: ['test'],
    });

    // Overdue task
    addTask({
      title: 'Overdue Test Task',
      description: 'This task is overdue',
      status: 'todo',
      priority: 'high',
      dueDate: addMinutes(new Date(), -30),
      tags: ['test'],
    });

    // Play notification sound
    notificationSound.play();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Test Notifications</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Click the button below to create test tasks that will trigger different types of notifications.
        </p>
        <div className="space-y-2">
          <Button onClick={createTestTasks}>
            Create Test Tasks
          </Button>
          <p className="text-xs text-muted-foreground">
            This will create:
            <ul className="list-disc list-inside mt-1">
              <li>A task due in 30 minutes</li>
              <li>A task due today</li>
              <li>A task due tomorrow</li>
              <li>An overdue task</li>
            </ul>
          </p>
        </div>
      </CardContent>
    </Card>
  );
} 