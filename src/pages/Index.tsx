import TaskList from '@/components/tasks/TaskList';
import PageTransition from '@/components/ui/PageTransition';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FocusMode } from '@/components/ui/focus-mode';
import { useTaskStore } from '@/store/taskStore';
import { AnimatePresence } from 'framer-motion';
import { Brain, CalendarDays, CheckSquare, Focus, PlusCircle, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const Index = () => {
  const { tasks, getTasksDueToday } = useTaskStore();
  const todayTasks = getTasksDueToday();
  const completedTasks = tasks.filter(task => task.status === 'completed');
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const [focusModeOpen, setFocusModeOpen] = useState(false);

  return (
    <PageTransition>
      <AnimatePresence>
        {focusModeOpen && <FocusMode onClose={() => setFocusModeOpen(false)} />}
      </AnimatePresence>
      
      <div className="page-container py-6">
        <div className="flex flex-col gap-4 md:gap-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-muted-foreground text-sm md:text-base">
                Welcome back! Here's an overview of your tasks and projects.
              </p>
            </div>
            
            <Button 
              onClick={() => setFocusModeOpen(true)}
              variant="outline"
              className="gap-2"
            >
              <Focus className="h-4 w-4" />
              <span>Focus Mode</span>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card className="group hover:shadow-md transition-all cursor-pointer relative overflow-hidden" onClick={() => setFocusModeOpen(true)}>
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center">
                  <Brain className="h-4 w-4 mr-2 text-primary" />
                  Focus Mode
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">New</div>
                <p className="text-xs text-muted-foreground mt-1">Click to enter Focus Mode</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{tasks.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedTasks.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completionRate}%</div>
                <div className="h-1.5 w-full bg-muted rounded-full mt-2 overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full" 
                    style={{ width: `${completionRate}%` }}
                  ></div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-medium">Due Today</h2>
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
            
            <div className="space-y-4">
              <h2 className="text-xl font-medium">Quick Access</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="hover:shadow-md transition-all">
                  <CardHeader>
                    <CardTitle className="text-lg">Tasks</CardTitle>
                    <CardDescription>
                      Manage your to-do list
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CheckSquare className="h-8 w-8 text-primary/80" />
                  </CardContent>
                  <CardFooter>
                    <Button asChild variant="ghost" className="w-full">
                      <Link to="/tasks">
                        View All Tasks
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
                
                <Card className="hover:shadow-md transition-all">
                  <CardHeader>
                    <CardTitle className="text-lg">Calendar</CardTitle>
                    <CardDescription>
                      Schedule and plan ahead
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CalendarDays className="h-8 w-8 text-primary/80" />
                  </CardContent>
                  <CardFooter>
                    <Button asChild variant="ghost" className="w-full">
                      <Link to="/calendar">
                        Open Calendar
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
                
                <Card className="hover:shadow-md transition-all">
                  <CardHeader>
                    <CardTitle className="text-lg">Team</CardTitle>
                    <CardDescription>
                      Collaborate with team members
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Users className="h-8 w-8 text-primary/80" />
                  </CardContent>
                  <CardFooter>
                    <Button asChild variant="ghost" className="w-full">
                      <Link to="/team">
                        Team Overview
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
                
                <Card className="hover:shadow-md transition-all">
                  <CardHeader>
                    <CardTitle className="text-lg">New Task</CardTitle>
                    <CardDescription>
                      Create a new task quickly
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <PlusCircle className="h-8 w-8 text-primary/80" />
                  </CardContent>
                  <CardFooter>
                    <Button asChild variant="ghost" className="w-full">
                      <Link to="/tasks?new=true">
                        Add Task
                      </Link>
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
