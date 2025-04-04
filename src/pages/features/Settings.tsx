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
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="space-y-1 xs:space-y-2">
            <h1 className="text-xl xs:text-2xl md:text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-xs xs:text-sm text-muted-foreground">
              Manage your account settings and preferences.
            </p>
          </div>
          
          <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="mb-4 w-full flex">
              <TabsTrigger value="profile" className="flex-1 text-xs xs:text-sm">Profile</TabsTrigger>
              <TabsTrigger value="appearance" className="flex-1 text-xs xs:text-sm">Appearance</TabsTrigger>
              <TabsTrigger value="notifications" className="flex-1 text-xs xs:text-sm">Notifications</TabsTrigger>
              <TabsTrigger value="security" className="flex-1 text-xs xs:text-sm">Security</TabsTrigger>
              <TabsTrigger value="roles" className="flex-1 text-xs xs:text-sm">Roles</TabsTrigger>
            </TabsList>
            
            <TabsContent value="profile">
              <ProfileSettings />
            </TabsContent>
            
            <TabsContent value="appearance">
              <div className="grid gap-3 xs:gap-4 md:gap-6">
                <Card>
                  <CardHeader className="p-4 xs:p-5 md:p-6 pb-2 xs:pb-3">
                    <CardTitle className="text-base xs:text-lg md:text-xl">Appearance</CardTitle>
                    <CardDescription className="text-xs xs:text-sm">
                      Customize the appearance of the app
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 xs:p-5 md:p-6 pt-2 xs:pt-3 space-y-4 xs:space-y-5 md:space-y-6">
                    <div className="space-y-1 xs:space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="dark-mode" className="text-sm xs:text-base">Dark Mode</Label>
                        <Switch
                          id="dark-mode"
                          checked={theme === 'dark'}
                          onCheckedChange={toggleTheme}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Turn on dark mode to reduce eye strain and save battery life.
                      </p>
                    </div>
                    
                    <div className="space-y-1 xs:space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="animations" className="text-sm xs:text-base">Animations</Label>
                        <Switch
                          id="animations"
                          checked={animations}
                          onCheckedChange={setAnimations}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Enable animations and transitions throughout the app.
                      </p>
                    </div>
                    
                    <div className="space-y-1 xs:space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="compact-mode" className="text-sm xs:text-base">Compact Mode</Label>
                        <Switch
                          id="compact-mode"
                          checked={compactMode}
                          onCheckedChange={setCompactMode}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Reduce padding and margins to fit more content on screen.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="notifications">
              <div className="grid gap-3 xs:gap-4 md:gap-6">
                <NotificationSettings />
                <TestNotifications />
              </div>
            </TabsContent>
            
            <TabsContent value="security">
              <div className="grid gap-3 xs:gap-4 md:gap-6">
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
