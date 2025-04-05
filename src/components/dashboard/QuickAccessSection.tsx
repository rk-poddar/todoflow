import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { CalendarDays, CheckSquare, Focus, Plus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

interface QuickAccessSectionProps {
  taskCount: number;
  completedCount: number;
  todayTaskCount: number;
  onFocusMode: () => void;
}

const QuickAccessSection = ({ 
  taskCount,
  completedCount,
  todayTaskCount,
  onFocusMode
}: QuickAccessSectionProps) => {
  return (
    <div className="space-y-3 md:space-y-4">
      <h2 className="text-lg md:text-xl font-medium">Quick Access</h2>
      <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 xs:gap-3 md:gap-4">
        <Card className="group hover:shadow-md transition-all border-primary/10 hover:border-primary/30">
          <CardHeader className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4 pb-0 xs:pb-1">
            <div className="flex items-center gap-2">
              <div className="size-6 xs:size-7 md:size-8 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckSquare className="h-3 w-3 xs:h-4 xs:w-4 md:h-5 md:w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-sm xs:text-base md:text-lg">Tasks</CardTitle>
                <CardDescription className="text-[10px] xs:text-xs md:text-sm">
                  {taskCount} total tasks
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-3 xs:px-4 md:px-6 py-2">
            <div className="text-xs text-muted-foreground">
              {completedCount} completed · {taskCount - completedCount} remaining
            </div>
          </CardContent>
          <CardFooter className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4 flex gap-2">
            <Button asChild variant="default" size="sm" className="w-full text-[10px] xs:text-xs h-7 md:h-8">
              <Link to="/tasks">
                View Tasks
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="w-full text-[10px] xs:text-xs h-7 md:h-8">
              <Link to="/tasks?new=true">
                <Plus className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-1.5" />
                Add Task
              </Link>
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="group hover:shadow-md transition-all border-primary/10 hover:border-primary/30">
          <CardHeader className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4 pb-0 xs:pb-1">
            <div className="flex items-center gap-2">
              <div className="size-6 xs:size-7 md:size-8 rounded-full bg-primary/10 flex items-center justify-center">
                <CalendarDays className="h-3 w-3 xs:h-4 xs:w-4 md:h-5 md:w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-sm xs:text-base md:text-lg">Calendar</CardTitle>
                <CardDescription className="text-[10px] xs:text-xs md:text-sm">
                  {todayTaskCount} due today
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-3 xs:px-4 md:px-6 py-2">
            <div className="text-xs text-muted-foreground">
              {format(new Date(), 'EEEE, MMM d')}
            </div>
          </CardContent>
          <CardFooter className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4">
            <Button asChild variant="default" size="sm" className="w-full text-[10px] xs:text-xs h-7 md:h-8">
              <Link to="/calendar">
                Open Calendar
              </Link>
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="group hover:shadow-md transition-all border-primary/10 hover:border-primary/30">
          <CardHeader className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4 pb-0 xs:pb-1">
            <div className="flex items-center gap-2">
              <div className="size-6 xs:size-7 md:size-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-3 w-3 xs:h-4 xs:w-4 md:h-5 md:w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-sm xs:text-base md:text-lg">Team</CardTitle>
                <CardDescription className="text-[10px] xs:text-xs md:text-sm">
                  Collaborate with others
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-3 xs:px-4 md:px-6 py-2">
            <div className="text-xs text-muted-foreground">
              Share tasks and projects with team
            </div>
          </CardContent>
          <CardFooter className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4">
            <Button asChild variant="default" size="sm" className="w-full text-[10px] xs:text-xs h-7 md:h-8">
              <Link to="/team">
                Team Overview
              </Link>
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="group hover:shadow-md transition-all border-primary/10 hover:border-primary/30">
          <CardHeader className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4 pb-0 xs:pb-1">
            <div className="flex items-center gap-2">
              <div className="size-6 xs:size-7 md:size-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Focus className="h-3 w-3 xs:h-4 xs:w-4 md:h-5 md:w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-sm xs:text-base md:text-lg">Focus Mode</CardTitle>
                <CardDescription className="text-[10px] xs:text-xs md:text-sm">
                  Minimize distractions
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-3 xs:px-4 md:px-6 py-2">
            <div className="text-xs text-muted-foreground">
              Focus on your top priorities
            </div>
          </CardContent>
          <CardFooter className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4">
            <Button 
              variant="default" 
              size="sm" 
              className="w-full text-[10px] xs:text-xs h-7 md:h-8"
              onClick={onFocusMode}
            >
              Enter Focus Mode
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default QuickAccessSection; 