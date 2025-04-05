import TaskList from '@/components/tasks/TaskList';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Task } from '@/store/taskStore';
import { Link, useSearchParams } from 'react-router-dom';

interface TaskListSectionProps {
  tasks: Task[];
  title?: string;
  emptyMessage?: string;
  maxTasks?: number;
}

const TaskListSection = ({ 
  tasks, 
  title = "Due Today",
  maxTasks
}: TaskListSectionProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'all';

  // Handle tab change
  const handleTabChange = (value: string) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      newParams.set('tab', value);
      return newParams;
    });
  };

  // Filter tasks by status
  const todoTasks = tasks.filter(task => task.status === 'todo');
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress');
  const completedTasks = tasks.filter(task => task.status === 'completed');

  // Apply maxTasks limit if provided
  const limitTasks = (taskArray: Task[]) => {
    if (maxTasks && maxTasks > 0) {
      return taskArray.slice(0, maxTasks);
    }
    return taskArray;
  };

  // Limit tasks in each category
  const limitedTasks = limitTasks(tasks);
  const limitedTodoTasks = limitTasks(todoTasks);
  const limitedInProgressTasks = limitTasks(inProgressTasks);
  const limitedCompletedTasks = limitTasks(completedTasks);

  return (
    <div className="space-y-3 md:space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg md:text-xl font-medium">{title}</h2>
        <Button variant="ghost" size="sm" asChild className="text-xs xs:text-sm h-7 xs:h-8">
          <Link to={`/tasks/today?tab=${activeTab}`}>View All</Link>
        </Button>
      </div>
      <Card className="border-primary/10 hover:border-primary/20 transition-all flex flex-col h-[550px] max-h-[70vh]">
        <Tabs 
          value={activeTab} 
          onValueChange={handleTabChange}
          className="flex flex-col h-full"
        >
          <CardHeader className="p-0 sticky top-0 bg-card z-10">
            <TabsList className="w-full rounded-md bg-muted/30 grid grid-cols-4 h-12">
              <TabsTrigger 
                value="all" 
                className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-white font-medium"
              >
                All Tasks
              </TabsTrigger>
              <TabsTrigger 
                value="todo" 
                className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-white font-medium"
              >
                Todo
              </TabsTrigger>
              <TabsTrigger 
                value="in-progress" 
                className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-white font-medium"
              >
                In Progress
              </TabsTrigger>
              <TabsTrigger 
                value="completed" 
                className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-white font-medium"
              >
                Completed
              </TabsTrigger>
            </TabsList>
          </CardHeader>
          
          <CardContent className="p-0 overflow-y-auto flex-1">
            <TabsContent value="all" className="m-0 h-full">
              <div className="p-3 xs:p-4 md:p-6 pt-2 xs:pt-3 md:pt-4">
                <TaskList 
                  title="" 
                  emptyMessage="No tasks found."
                  tasks={limitedTasks}
                  hideControls={true}
                />
              </div>
            </TabsContent>
            
            <TabsContent value="todo" className="m-0 h-full">
              <div className="p-3 xs:p-4 md:p-6 pt-2 xs:pt-3 md:pt-4">
                <TaskList 
                  title="" 
                  emptyMessage="No to-do tasks."
                  tasks={limitedTodoTasks}
                  hideControls={true}
                />
              </div>
            </TabsContent>
            
            <TabsContent value="in-progress" className="m-0 h-full">
              <div className="p-3 xs:p-4 md:p-6 pt-2 xs:pt-3 md:pt-4">
                <TaskList 
                  title="" 
                  emptyMessage="No in-progress tasks."
                  tasks={limitedInProgressTasks}
                  hideControls={true}
                />
              </div>
            </TabsContent>
            
            <TabsContent value="completed" className="m-0 h-full">
              <div className="p-3 xs:p-4 md:p-6 pt-2 xs:pt-3 md:pt-4">
                <TaskList 
                  title="" 
                  emptyMessage="No completed tasks."
                  tasks={limitedCompletedTasks}
                  hideControls={true}
                />
              </div>
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
};

export default TaskListSection; 