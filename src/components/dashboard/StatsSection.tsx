import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain } from 'lucide-react';

interface StatsSectionProps {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  onFocusMode: () => void;
}

const StatsSection = ({
  totalTasks,
  completedTasks,
  completionRate,
  onFocusMode
}: StatsSectionProps) => {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      <Card className="group hover:shadow-md transition-all cursor-pointer relative overflow-hidden" onClick={onFocusMode}>
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <CardHeader className="pb-1 md:pb-2 px-3 md:px-6">
          <CardTitle className="text-xs md:text-sm font-medium flex items-center">
            <Brain className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2 text-primary" />
            Focus Mode
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 md:px-6 pb-3 md:pb-6">
          <div className="text-lg md:text-2xl font-bold">New</div>
          <p className="text-[10px] md:text-xs text-muted-foreground mt-1">Click to enter Focus Mode</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-1 md:pb-2 px-3 md:px-6">
          <CardTitle className="text-xs md:text-sm font-medium">Total Tasks</CardTitle>
        </CardHeader>
        <CardContent className="px-3 md:px-6 pb-3 md:pb-6">
          <div className="text-lg md:text-2xl font-bold">{totalTasks}</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-1 md:pb-2 px-3 md:px-6">
          <CardTitle className="text-xs md:text-sm font-medium">Completed</CardTitle>
        </CardHeader>
        <CardContent className="px-3 md:px-6 pb-3 md:pb-6">
          <div className="text-lg md:text-2xl font-bold">{completedTasks}</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-1 md:pb-2 px-3 md:px-6">
          <CardTitle className="text-xs md:text-sm font-medium">Completion Rate</CardTitle>
        </CardHeader>
        <CardContent className="px-3 md:px-6 pb-3 md:pb-6">
          <div className="text-lg md:text-2xl font-bold">{completionRate}%</div>
          <div className="h-1 md:h-1.5 w-full bg-muted rounded-full mt-1 md:mt-2 overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full" 
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatsSection; 