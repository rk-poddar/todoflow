import logoDark from '@/assets/logo-dark.svg';
import logoLight from '@/assets/logo-light.svg';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
} from '@/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useApp } from '@/context/AppContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { useTaskStore } from '@/store/taskStore';
import {
  AlertCircle,
  BarChart,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Database,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  ListTodo,
  Plus,
  Settings,
  Users,
  Volume2,
  X
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  to: string;
  badge?: number;
  isActive: boolean;
}

// Extract SidebarItem to a separate memo component to prevent unnecessary re-renders
const SidebarItem = React.memo<SidebarItemProps & { collapsed?: boolean }>(({
  icon,
  label,
  to,
  badge,
  isActive,
  collapsed = false,
}) => {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            to={to}
            className={cn(
              'flex items-center rounded-lg text-sm font-medium transition-all relative',
              isActive
                ? 'bg-primary/10 text-primary'
                : 'hover:bg-muted/80 text-muted-foreground hover:text-foreground',
              collapsed ? 'justify-center w-10 h-10 mx-auto' : 'px-3 py-2.5 gap-3',
              "hover:shadow-sm"
            )}
          >
            <div className={cn(
              "flex items-center justify-center transition-transform duration-200",
              isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
              collapsed && "w-full h-full"
            )}>
              {icon}
            </div>
            {!collapsed && (
              <>
                <span className="font-medium truncate">{label}</span>
                {badge !== undefined && badge > 0 && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                    {badge}
                  </span>
                )}
              </>
            )}
            {collapsed && badge !== undefined && badge > 0 && (
              <span className="absolute top-0 right-0 h-4 w-4 flex items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground -mt-1 -mr-1 border-2 border-background">
                {badge}
              </span>
            )}
          </Link>
        </TooltipTrigger>
        {collapsed && (
          <TooltipContent 
            side="right" 
            sideOffset={10}
            className="z-50"
          >
            {label}
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
});

SidebarItem.displayName = 'SidebarItem';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { sidebarOpen, setSidebarOpen, toggleSidebar, theme } = useApp();
  const isMobile = useIsMobile();
  
  // Ensure sidebar state is updated when view changes
  useEffect(() => {
    if (!isMobile) {
      // Default to showing sidebar on desktop
      const storedState = localStorage.getItem('sidebarOpen');
      if (storedState) {
        try {
          const shouldBeOpen = JSON.parse(storedState);
          if (!shouldBeOpen) {
            setSidebarOpen(false);
          }
        } catch (e) {
          setSidebarOpen(true);
        }
      } else {
        setSidebarOpen(true);
      }
    }
  }, [isMobile, setSidebarOpen]);
  
  // Use stable selector with object destructuring and primitive return value
  const todoTasksCount = useTaskStore(state => {
    return state.tasks.filter(task => task.status === 'todo').length;
  });
  
  // Get count of tasks due today with a more stable selector
  const tasksToday = useTaskStore(state => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return state.tasks.filter((task) => {
      if (!task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate >= today && dueDate < tomorrow;
    }).length;
  });
  
  // Create a stable NewTask button handler
  const handleNewTask = useCallback(() => {
    navigate('/tasks?new=true');
  }, [navigate]);
  
  // Memoize navigation items
  const navigation = useMemo(() => [
    {
      icon: <LayoutDashboard size={18} />,
      label: 'Dashboard',
      to: '/',
      badge: 0,
    },
    {
      icon: <ListTodo size={18} />,
      label: 'Tasks',
      to: '/tasks',
      badge: todoTasksCount,
    },
    {
      icon: <AlertCircle size={18} />,
      label: 'Due Today',
      to: '/tasks/today',
      badge: tasksToday > 0 ? tasksToday : undefined,
    },
    {
      icon: <CalendarDays size={18} />,
      label: 'Calendar',
      to: '/calendar',
      badge: 0,
    },
    {
      icon: <Users size={18} />,
      label: 'Team',
      to: '/team',
      badge: 0,
    },
    {
      icon: <Layers size={18} />,
      label: 'Projects',
      to: '/projects',
      badge: 0,
    },
    {
      icon: <Volume2 size={18} />,
      label: 'Voice Assistant',
      to: '/voice-assistant',
      badge: 0,
    },
    {
      icon: <BarChart size={18} />,
      label: 'Analytics',
      to: '/analytics',
      badge: 0,
    },
    {
      icon: <Settings size={18} />,
      label: 'Settings',
      to: '/settings',
      badge: 0,
    },
    {
      icon: <Database size={18} />,
      label: 'Backup & Restore',
      to: '/backup',
      badge: 0,
    },
    {
      icon: <LifeBuoy size={18} />,
      label: 'Help',
      to: '/help',
      badge: 0,
    },
  ], [todoTasksCount, tasksToday]);

  // Memoize sidebar content
  const sidebarContent = useMemo(() => (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto py-3 md:py-6">
        <div className={cn("px-3", !sidebarOpen && "md:px-2")}>
          <div className={cn(
            "mb-6 flex items-center justify-center",
          )}>
            <Button 
              variant="default"
              className={cn(
                "gap-2 shadow-sm hover:shadow-md transition-all duration-200",
                sidebarOpen ? "w-full" : "w-10 p-0 md:h-10",
              )}
              onClick={handleNewTask}
            >
              <Plus size={18} className="text-primary-foreground" />
              {sidebarOpen && <span>New Task</span>}
            </Button>
          </div>

          {/* Quick Actions Section */}
          {sidebarOpen && isMobile && (
            <div className="mb-6">
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="flex flex-col items-center justify-center h-20 gap-2 hover:bg-muted/50">
                  <CalendarDays size={18} className="text-primary" />
                  <span className="text-xs font-medium">Calendar</span>
                </Button>
                <Button variant="outline" className="flex flex-col items-center justify-center h-20 gap-2 hover:bg-muted/50">
                  <Users size={18} className="text-primary" />
                  <span className="text-xs font-medium">Team</span>
                </Button>
              </div>
            </div>
          )}

          {/* Navigation Sections */}
          <div className="space-y-6">
            {/* Main Navigation */}
            <div className="space-y-1">
              {navigation.slice(0, 4).map((item) => (
                <SidebarItem
                  key={item.to}
                  icon={item.icon}
                  label={item.label}
                  to={item.to}
                  badge={item.badge}
                  isActive={location.pathname === item.to}
                  collapsed={!sidebarOpen}
                />
              ))}
            </div>

            {/* Workspace Section */}
            {sidebarOpen && (
              <div>
                <h3 className="mb-2 px-3 text-xs font-semibold text-muted-foreground">WORKSPACE</h3>
                <div className="space-y-1">
                  {navigation.slice(4, 8).map((item) => (
                    <SidebarItem
                      key={item.to}
                      icon={item.icon}
                      label={item.label}
                      to={item.to}
                      badge={item.badge}
                      isActive={location.pathname === item.to}
                      collapsed={!sidebarOpen}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Settings & Support Section */}
            {sidebarOpen && (
              <div>
                <h3 className="mb-2 px-3 text-xs font-semibold text-muted-foreground">SETTINGS & SUPPORT</h3>
                <div className="space-y-1">
                  {navigation.slice(8).map((item) => (
                    <SidebarItem
                      key={item.to}
                      icon={item.icon}
                      label={item.label}
                      to={item.to}
                      badge={item.badge}
                      isActive={location.pathname === item.to}
                      collapsed={!sidebarOpen}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className={cn("px-3 py-4 flex flex-col gap-3", !sidebarOpen && "px-2")}>
        {!isMobile && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={toggleSidebar}
            className={cn(
              "hidden md:flex items-center justify-center border border-border/60 hover:bg-muted transition-colors duration-200", 
              !sidebarOpen && "w-10 h-10 mx-auto p-0",
              sidebarOpen && "w-full"
            )}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? (
              <>
                <ChevronLeft size={18} className="mr-2" />
                <span className="text-sm">Collapse</span>
              </>
            ) : (
              <ChevronRight size={18} />
            )}
          </Button>
        )}
      </div>
    </div>
  ), [navigation, location.pathname, handleNewTask, sidebarOpen, isMobile, toggleSidebar]);

  // For mobile, we use a drawer without the floating button
  if (isMobile) {
    return (
      <Sheet open={sidebarOpen} onOpenChange={toggleSidebar}>
        <SheetContent 
          side="left" 
          className="w-[280px] z-50 flex flex-col overflow-hidden p-0 border-r border-border/40"
        >
          <div className="flex-1 overflow-y-auto">
            <div className="sticky top-0 left-0 right-0 z-[100] flex items-center justify-between p-4 mb-2 bg-background border-b border-border/20">
              <div className="flex items-center gap-2">
                <div className="size-8 rounded-full bg-primary flex items-center justify-center">
                  <img src={theme === 'dark' ? logoDark : logoLight} alt="Logo" className="size-5" />
                </div>
                <span className="font-medium text-base">TodoFlow</span>
              </div>
              <SheetClose className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none">
                <X className="h-5 w-5" />
                <span className="sr-only">Close</span>
              </SheetClose>
            </div>
            {sidebarContent}
          </div>
        </SheetContent>
      </Sheet>
    );
  }
  // For desktop, we use a regular sidebar
  return (
    <aside
      className={cn(
        'fixed top-16 bottom-0 left-0 z-30 flex h-[calc(100%-4rem)] flex-col border-r border-border/40 bg-background transition-all duration-300 ease-in-out',
        sidebarOpen 
          ? 'w-64 translate-x-0' 
          : '-translate-x-full md:w-16 md:translate-x-0'
      )}
    >
      {sidebarContent}
    </aside>
  );
};

export default Sidebar;

