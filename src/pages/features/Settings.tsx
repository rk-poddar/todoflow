import { TestNotifications } from '@/components/notifications/TestNotifications';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { ProfileSettings } from '@/components/settings/ProfileSettings';
import RoleManagement from '@/components/settings/RoleManagement';
import { SecuritySettings } from '@/components/settings/SecuritySettings';
import PageTransition from '@/components/ui/PageTransition';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs';
import { useApp } from '@/context/AppContext';
import { useAppearanceStore } from '@/store/appearanceStore';
import { useUser } from '@clerk/clerk-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

type SettingsTab = 'profile' | 'appearance' | 'notifications' | 'security' | 'roles';

const Settings = () => {
  const { theme, toggleTheme } = useApp();
  const { animations, compactMode, setAnimations, setCompactMode } = useAppearanceStore();
  useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentTab = (searchParams.get('tab') as SettingsTab) || 'profile';

  const handleTabChange = (tab: string) => {
    navigate(`/settings?tab=${tab}`);
  };

  return (
    <PageTransition>
      <div className="page-container py-6">
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground">
              Manage your account settings and preferences.
            </p>
          </div>
          
          <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="appearance">Appearance</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="roles">Roles</TabsTrigger>
            </TabsList>
            
            <TabsContent value="profile">
              <ProfileSettings />
            </TabsContent>
            
            <TabsContent value="appearance">
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Appearance</CardTitle>
                    <CardDescription>
                      Customize the appearance of the app
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="dark-mode" className="text-base">Dark Mode</Label>
                        <Switch
                          id="dark-mode"
                          checked={theme === 'dark'}
                          onCheckedChange={toggleTheme}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Turn on dark mode to reduce eye strain and save battery life.
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="animations" className="text-base">Animations</Label>
                        <Switch
                          id="animations"
                          checked={animations}
                          onCheckedChange={setAnimations}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Enable animations and transitions throughout the app.
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="compact-mode" className="text-base">Compact Mode</Label>
                        <Switch
                          id="compact-mode"
                          checked={compactMode}
                          onCheckedChange={setCompactMode}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Reduce padding and margins to fit more content on screen.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="notifications">
              <div className="grid gap-6">
                <NotificationSettings />
                <TestNotifications />
              </div>
            </TabsContent>
            
            <TabsContent value="security">
              <div className="grid gap-6">
                <SecuritySettings />
              </div>
            </TabsContent>
            
            <TabsContent value="roles">
              <RoleManagement />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </PageTransition>
  );
};

export default Settings;
