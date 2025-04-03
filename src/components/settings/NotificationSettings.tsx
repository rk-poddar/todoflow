import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { notificationSound } from '@/services/NotificationSoundService';
import { useNotificationStore } from '@/store/notificationStore';
import { Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export function NotificationSettings() {
  const { enabled, setEnabled } = useNotificationStore();
  const [soundEnabled, setSoundEnabled] = useState(() => notificationSound.isEnabled());
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isTestingSound, setIsTestingSound] = useState(false);

  // Sync with browser's notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      const currentPermission = Notification.permission;
      setPermission(currentPermission);
      
      // Only enable notifications if both permission is granted and enabled is true
      if (currentPermission === 'granted' && enabled) {
        setEnabled(true);
      } else {
        setEnabled(false);
      }
    }
  }, [setEnabled, enabled]);

  // Handle sound toggle
  useEffect(() => {
    notificationSound.setEnabled(soundEnabled);
  }, [soundEnabled]);

  const handleToggleNotifications = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support desktop notifications');
      return;
    }

    try {
      if (Notification.permission === 'granted') {
        // If already granted, just toggle the enabled state
        setEnabled(!enabled);
      } else if (Notification.permission === 'denied') {
        alert('Please enable notifications in your browser settings');
      } else {
        // Request permission
        const newPermission = await Notification.requestPermission();
        setPermission(newPermission);
        if (newPermission === 'granted') {
          setEnabled(true);
          // Play sound if enabled
          if (soundEnabled) {
            await notificationSound.play();
          }
        }
      }
    } catch (error) {
      console.error('Error handling notifications:', error);
      alert('There was an error managing notification permissions');
    }
  };

  const testSound = async () => {
    try {
      setIsTestingSound(true);
      await notificationSound.play();
    } catch (error) {
      console.error('Error testing sound:', error);
      alert('There was an error playing the notification sound');
    } finally {
      setIsTestingSound(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Browser Notifications</CardTitle>
        <CardDescription>
          Configure how you want to receive notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="notifications" className="text-base">Enable Notifications</Label>
            <Switch
              id="notifications"
              checked={enabled && permission === 'granted'}
              onCheckedChange={handleToggleNotifications}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {permission === 'granted'
              ? 'You will receive notifications for upcoming task deadlines'
              : 'Enable notifications to get reminded about task deadlines'}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="sound" className="text-base">Notification Sound</Label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={testSound}
                disabled={!soundEnabled || isTestingSound}
                title="Test notification sound"
              >
                <Volume2 className={`h-4 w-4 ${isTestingSound ? 'animate-pulse' : ''}`} />
              </Button>
              <Switch
                id="sound"
                checked={soundEnabled}
                onCheckedChange={(checked) => {
                  setSoundEnabled(checked);
                }}
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Play a sound when notifications are received.
          </p>
        </div>
      </CardContent>
    </Card>
  );
} 