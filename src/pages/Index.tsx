import TaskList from '@/components/tasks/TaskList';
import PageTransition from '@/components/ui/PageTransition';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FocusMode } from '@/components/ui/focus-mode';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTaskStore } from '@/store/taskStore';
import { format } from 'date-fns';
import { AnimatePresence } from 'framer-motion';
import { Brain, CalendarDays, CheckSquare, Focus, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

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
          
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            <Card className="group hover:shadow-md transition-all cursor-pointer relative overflow-hidden" onClick={() => setFocusModeOpen(true)}>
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
                <div className="text-lg md:text-2xl font-bold">{tasks.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-1 md:pb-2 px-3 md:px-6">
                <CardTitle className="text-xs md:text-sm font-medium">Completed</CardTitle>
              </CardHeader>
              <CardContent className="px-3 md:px-6 pb-3 md:pb-6">
                <div className="text-lg md:text-2xl font-bold">{completedTasks.length}</div>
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

          <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg md:text-xl font-medium">Due Today</h2>
                <Button variant="ghost" size="sm" asChild className="text-xs">
                  <Link to="/tasks/today">View All</Link>
                </Button>
              </div>
              <TaskList 
                title="" 
                emptyMessage="No tasks due today."
                tasks={todayTasks}
              />
            </div>
            
            <div className="space-y-3 md:space-y-4">
              <h2 className="text-lg md:text-xl font-medium">Quick Access</h2>
              <div className="grid grid-cols-2 xs:grid-cols-2 gap-2 xs:gap-3 md:gap-4">
                <Card className="group hover:shadow-md transition-all border-primary/10 hover:border-primary/30">
                  <CardHeader className="px-3 xs:px-4 md:px-6 py-2 xs:py-3 md:py-4 pb-0 xs:pb-1">
                    <div className="flex items-center gap-2">
                      <div className="size-6 xs:size-7 md:size-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <CheckSquare className="h-3 w-3 xs:h-4 xs:w-4 md:h-5 md:w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-sm xs:text-base md:text-lg">Tasks</CardTitle>
                        <CardDescription className="text-[10px] xs:text-xs md:text-sm">
                          {tasks.length} total tasks
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="px-3 xs:px-4 md:px-6 py-2">
                    <div className="text-xs text-muted-foreground">
                      {completedTasks.length} completed · {tasks.length - completedTasks.length} remaining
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
                          {todayTasks.length} due today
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
                      onClick={() => setFocusModeOpen(true)}
                    >
                      Enter Focus Mode
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Index;
