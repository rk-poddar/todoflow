
import React from 'react';
import PageTransition from '@/components/ui/PageTransition';
import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard';
import { BarChart3 } from 'lucide-react';

const Analytics = () => {
  return (
    <PageTransition>
      <div className="page-container py-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="rounded-md bg-primary/10 p-2 w-fit">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
              <p className="text-muted-foreground">
                Track your productivity and task completion metrics.
              </p>
            </div>
          </div>
          
          <AnalyticsDashboard />
        </div>
      </div>
    </PageTransition>
  );
};

export default Analytics;
