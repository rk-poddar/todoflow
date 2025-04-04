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
      <CardHeader className="p-4 xs:p-5 md:p-6 pb-2 xs:pb-3">
        <CardTitle className="text-base xs:text-lg md:text-xl">Browser Notifications</CardTitle>
        <CardDescription className="text-xs xs:text-sm">
          Configure how you want to receive notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 xs:p-5 md:p-6 pt-2 xs:pt-3 space-y-4 xs:space-y-5 md:space-y-6">
        <div className="space-y-1 xs:space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="notifications" className="text-sm xs:text-base">Enable Notifications</Label>
            <Switch
              id="notifications"
              checked={enabled && permission === 'granted'}
              onCheckedChange={handleToggleNotifications}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {permission === 'granted'
              ? 'You will receive notifications for upcoming task deadlines'
              : 'Enable notifications to get reminded about task deadlines'}
          </p>
        </div>

        <div className="space-y-1 xs:space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="sound" className="text-sm xs:text-base">Notification Sound</Label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={testSound}
                disabled={!soundEnabled || isTestingSound}
                title="Test notification sound"
                className="h-8 w-8 xs:h-9 xs:w-9"
              >
                <Volume2 className={`h-3 w-3 xs:h-4 xs:w-4 ${isTestingSound ? 'animate-pulse' : ''}`} />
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
          <p className="text-xs text-muted-foreground">
            Play a sound when notifications are received.
          </p>
        </div>
      </CardContent>
    </Card>
  );
} 