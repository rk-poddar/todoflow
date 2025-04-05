import QuickAccessSection from '@/components/dashboard/QuickAccessSection';
import StatsSection from '@/components/dashboard/StatsSection';
import TaskListSection from '@/components/dashboard/TaskListSection';
import PageTransition from '@/components/ui/PageTransition';
import { Button } from '@/components/ui/button';
import { FocusMode } from '@/components/ui/focus-mode';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTaskStore } from '@/store/taskStore';
import { AnimatePresence } from 'framer-motion';
import { Focus } from 'lucide-react';
import { useState } from 'react';

const Index = () => {
  const { tasks, getTasksDueToday } = useTaskStore();
  const todayTasks = getTasksDueToday();
  const completedTasks = tasks.filter(task => task.status === 'completed');
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const [focusModeOpen, setFocusModeOpen] = useState(false);
  const isMobile = useIsMobile();

  return (
    <PageTransition>
      <AnimatePresence>
        {focusModeOpen && <FocusMode onClose={() => setFocusModeOpen(false)} />}
      </AnimatePresence>
      
      <div className="page-container">
        <div className="flex flex-col gap-4 md:gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 md:space-y-2">
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                Welcome back! Here's an overview of your tasks and projects.
              </p>
            </div>
            
            <Button 
              onClick={() => setFocusModeOpen(true)}
              variant="outline"
              size={isMobile ? "sm" : "default"}
              className="gap-2 w-full sm:w-auto"
            >
              <Focus className="h-4 w-4" />
              <span>Focus Mode</span>
            </Button>
          </div>
          
          <StatsSection 
            totalTasks={tasks.length}
            completedTasks={completedTasks.length}
            completionRate={completionRate}
            onFocusMode={() => setFocusModeOpen(true)}
          />

          <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
            <TaskListSection 
              tasks={todayTasks} 
              maxTasks={5} 
            />
            
            <QuickAccessSection 
              taskCount={tasks.length}
              completedCount={completedTasks.length}
              todayTaskCount={todayTasks.length}
              onFocusMode={() => setFocusModeOpen(true)}
            />
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Index;
