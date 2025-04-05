import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard';
import { FocusAnalytics } from '@/components/analytics/FocusAnalytics';
import PageTransition from '@/components/ui/PageTransition';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Brain } from 'lucide-react';

const Analytics = () => {
  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
            <div className="rounded-md bg-primary/10 p-1.5 xs:p-2 w-fit">
              <BarChart3 className="h-4 w-4 xs:h-5 xs:w-5 md:h-6 md:w-6 text-primary" />
            </div>
            <div className="space-y-0.5 xs:space-y-1">
              <h1 className="text-xl xs:text-2xl md:text-3xl font-bold tracking-tight">Analytics</h1>
              <p className="text-xs xs:text-sm text-muted-foreground">
                Track your productivity and task completion metrics.
              </p>
            </div>
          </div>
          
          <Tabs defaultValue="tasks" className="w-full">
            <TabsList className="w-full flex mb-6">
              <TabsTrigger value="tasks" className="flex-1">
                <span className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Task Analytics</span>
                </span>
              </TabsTrigger>
              <TabsTrigger value="focus" className="flex-1">
                <span className="flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  <span>Focus Analytics</span>
                </span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="tasks" className="mt-0">
              <AnalyticsDashboard />
            </TabsContent>
            
            <TabsContent value="focus" className="mt-0">
              <FocusAnalytics />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </PageTransition>
  );
};

export default Analytics;
