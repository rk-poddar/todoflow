import TaskForm from '@/components/tasks/TaskForm';
import TaskItem from '@/components/tasks/TaskItem';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMemberStore } from '@/store/memberStore';
import { Project, useProjectStore } from '@/store/projectStore';
import { Task, useTaskStore } from '@/store/taskStore';
import { differenceInDays, format, formatDistanceToNow } from 'date-fns';
import { Calendar, CalendarRange, Clock, Edit, FileText, Filter, Plus, Trash, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

type TaskFilter = 'all' | 'todo' | 'in-progress' | 'completed';

interface ProjectDetailsProps {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
  hideButtons?: boolean;
}

export default function ProjectDetails({
  project,
  onEdit,
  onDelete,
  hideButtons = false,
}: ProjectDetailsProps) {
  const { members } = useMemberStore();
  const { tasks, addTask } = useTaskStore();
  const { getProjectById } = useProjectStore();
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  
  // Get the latest project data directly from the store
  const currentProject = getProjectById(project.id) || project;
  
  // Get member details for assigned team members
  const assignedMembers = members.filter(member => 
    currentProject.teamMembers.includes(member.id)
  );

  // Calculate project duration in days if both start and end dates are available
  const duration = currentProject.startDate && currentProject.endDate 
    ? differenceInDays(new Date(currentProject.endDate), new Date(currentProject.startDate)) + 1 
    : null;

  // Filter tasks related to this project
  const projectTasks = tasks.filter(task => task.projectId === currentProject.id);
  const filteredTasks = projectTasks.filter(task => {
    if (taskFilter === 'all') return true;
    return task.status === taskFilter;
  });
  
  const [todoTasksCount, setTodoTasksCount] = useState(0);
  const [inProgressTasksCount, setInProgressTasksCount] = useState(0);
  const [completedTasksCount, setCompletedTasksCount] = useState(0);
  const [taskCompletionPercentage, setTaskCompletionPercentage] = useState(0);

  // Recalculate task statistics whenever tasks or project changes
  useEffect(() => {
    setTodoTasksCount(projectTasks.filter(task => task.status === 'todo').length);
    setInProgressTasksCount(projectTasks.filter(task => task.status === 'in-progress').length);
    setCompletedTasksCount(projectTasks.filter(task => task.status === 'completed').length);
    
    const completionPercentage = projectTasks.length > 0 
      ? Math.round((projectTasks.filter(task => task.status === 'completed').length / projectTasks.length) * 100) 
      : 0;
    
    setTaskCompletionPercentage(completionPercentage);
  }, [projectTasks, currentProject]);
    
  const handleAddTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    // Add the projectId to the task data
    addTask({
      ...taskData,
      projectId: currentProject.id
    });
    setIsAddTaskOpen(false);
  };

  return (
    <div className="grid gap-3 xs:gap-4 md:gap-6 py-2 xs:py-3 md:py-4">
      {/* Header with main info */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base xs:text-lg md:text-xl font-semibold">{currentProject.name}</h2>
          <div className="flex flex-col xs:flex-row xs:items-center gap-1 xs:gap-2 mt-0.5 xs:mt-1">
            <Badge 
              variant={currentProject.status === 'Completed' ? 'default' : 'outline'}
              className={`text-[10px] xs:text-xs w-fit ${
                currentProject.status === 'Completed' ? 'bg-green-500/20 text-green-600' : 
                currentProject.status === 'In Progress' ? 'bg-amber-500/20 text-amber-600' : 
                'bg-blue-500/20 text-blue-600'
              }`}
            >
              {currentProject.status}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Created {format(new Date(currentProject.createdAt), 'MMM d, yyyy')}
            </span>
          </div>
          
          {currentProject.description && (
            <div className="flex items-start xs:items-center gap-1 xs:gap-2 mt-2 xs:mt-3 text-muted-foreground">
              <FileText className="h-3 w-3 xs:h-4 xs:w-4 mt-0.5 xs:mt-0" />
              <p className="text-xs xs:text-sm">{currentProject.description}</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Timeline information */}
      {(currentProject.startDate || currentProject.endDate) && (
        <div className="space-y-1 xs:space-y-2 border rounded-md p-2 xs:p-3 md:p-4">
          <h3 className="text-xs md:text-sm font-medium flex items-center">
            <CalendarRange className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
            Project Timeline
          </h3>
          <div className="grid grid-cols-1 gap-2 xs:gap-3 sm:grid-cols-2 mt-1 xs:mt-2">
            {currentProject.startDate && (
              <div>
                <span className="text-[10px] xs:text-xs text-muted-foreground">Start Date</span>
                <p className="text-xs xs:text-sm font-medium">{format(new Date(currentProject.startDate), 'PPP')}</p>
              </div>
            )}
            {currentProject.endDate && (
              <div>
                <span className="text-[10px] xs:text-xs text-muted-foreground">End Date</span>
                <p className="text-xs xs:text-sm font-medium">{format(new Date(currentProject.endDate), 'PPP')}</p>
              </div>
            )}
            {duration !== null && (
              <div className="sm:col-span-2">
                <span className="text-[10px] xs:text-xs text-muted-foreground">Duration</span>
                <p className="text-xs xs:text-sm font-medium">{duration} day{duration === 1 ? '' : 's'}</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Stats */}
      <div className="grid grid-cols-1 gap-2 xs:gap-3 md:gap-4 xs:grid-cols-3">
        <Card className="bg-muted/30 p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
          <div className="flex items-center gap-1 xs:gap-2">
            <Calendar className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
            <h3 className="text-xs md:text-sm font-medium">Last Updated</h3>
          </div>
          <p className="text-sm xs:text-base md:text-lg font-bold">
            {formatDistanceToNow(new Date(currentProject.updatedAt), { addSuffix: true })}
          </p>
        </Card>
        
        <Card className="bg-muted/30 p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
          <div className="flex items-center gap-1 xs:gap-2">
            <Clock className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
            <h3 className="text-xs md:text-sm font-medium">Completion Rate</h3>
          </div>
          <div className="flex items-center gap-2">
            <p className={`text-sm xs:text-base md:text-lg font-bold ${
              currentProject.completion >= 100 ? 'text-green-600' : 
              currentProject.completion > 0 ? 'text-amber-600' : 
              'text-blue-600'
            }`}>{currentProject.completion}%</p>
          </div>
          <div className="text-[10px] xs:text-xs text-muted-foreground">
            Auto-calculated based on completed tasks
          </div>
        </Card>
        
        <Card className="bg-muted/30 p-2 xs:p-3 md:p-4 space-y-1 xs:space-y-2">
          <div className="flex items-center gap-1 xs:gap-2">
            <Users className="h-3 w-3 xs:h-4 xs:w-4 text-primary" />
            <h3 className="text-xs md:text-sm font-medium">Team Size</h3>
          </div>
          <p className="text-sm xs:text-base md:text-lg font-bold">
            {assignedMembers.length}
          </p>
          <div className="text-[10px] xs:text-xs text-muted-foreground">
            Team members assigned
          </div>
        </Card>
      </div>
      
      {/* Team Members */}
      <div className="space-y-1.5 xs:space-y-2 md:space-y-3">
        <h3 className="text-sm xs:text-base font-medium">Team Members</h3>
        
        {assignedMembers.length > 0 ? (
          <div className="grid grid-cols-1 gap-1.5 xs:gap-2 sm:grid-cols-2">
            {assignedMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center p-2 xs:p-3 rounded-md border"
              >
                <Avatar className="h-6 w-6 xs:h-8 xs:w-8 mr-2 xs:mr-3">
                  <AvatarFallback className="text-[10px] xs:text-xs">{member.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-xs xs:text-sm font-medium">{member.name}</div>
                  <div className="text-[10px] xs:text-xs text-muted-foreground">{member.role}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-3 xs:p-4 border border-dashed rounded-md">
            <p className="text-xs text-muted-foreground">No team members assigned to this project</p>
          </div>
        )}
      </div>
      
      {/* Project Tasks Section */}
      <div className="space-y-2 xs:space-y-3">
        <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2 xs:gap-0">
          <h3 className="text-sm xs:text-base font-medium">Project Tasks</h3>
          
          <div className="flex gap-2 w-full xs:w-auto">
            <div className="flex-1 xs:flex-initial xs:w-40">
              <Select
                value={taskFilter}
                onValueChange={(value) => setTaskFilter(value as TaskFilter)}
              >
                <SelectTrigger className="h-7 text-xs">
                  <Filter className="mr-2 h-3 w-3" />
                  <SelectValue placeholder="Filter tasks" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs">All Tasks</SelectItem>
                  <SelectItem value="todo" className="text-xs">Todo</SelectItem>
                  <SelectItem value="in-progress" className="text-xs">In Progress</SelectItem>
                  <SelectItem value="completed" className="text-xs">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => setIsAddTaskOpen(true)}
            >
              <Plus className="mr-1.5 h-3 w-3" />
              Add Task
            </Button>
          </div>
        </div>
        
        {projectTasks.length > 0 ? (
          <div>
            <div className="mb-3">
              <Tabs defaultValue="stats" className="w-full rounded-md border">
                <TabsList className="grid w-full grid-cols-2 h-9 bg-muted/50 p-1 rounded-t-md">
                  <TabsTrigger value="stats" className="text-xs xs:text-sm font-medium rounded-sm">Task Stats</TabsTrigger>
                  <TabsTrigger value="progress" className="text-xs xs:text-sm font-medium rounded-sm">Progress</TabsTrigger>
                </TabsList>
                <TabsContent value="stats" className="p-3 xs:p-4 pt-3 border-t">
                  <div className="grid grid-cols-3 gap-3 xs:gap-4">
                    <Card className="p-3 border shadow-sm overflow-hidden bg-background">
                      <div className="text-xs xs:text-sm text-muted-foreground">Todo</div>
                      <div className="text-lg xs:text-xl font-bold mt-1 text-blue-600">{todoTasksCount}</div>
                    </Card>
                    <Card className="p-3 border shadow-sm overflow-hidden bg-background">
                      <div className="text-xs xs:text-sm text-muted-foreground">In Progress</div>
                      <div className="text-lg xs:text-xl font-bold mt-1 text-amber-600">{inProgressTasksCount}</div>
                    </Card>
                    <Card className="p-3 border shadow-sm overflow-hidden bg-background">
                      <div className="text-xs xs:text-sm text-muted-foreground">Completed</div>
                      <div className="text-lg xs:text-xl font-bold mt-1 text-green-600">{completedTasksCount}</div>
                    </Card>
                  </div>
                </TabsContent>
                <TabsContent value="progress" className="p-3 xs:p-4 pt-3 border-t">
                  <Card className="p-4 border shadow-sm overflow-hidden bg-background">
                    <div className="flex justify-between text-xs xs:text-sm mb-2">
                      <span>Task Completion:</span>
                      <span className={`font-medium ${
                        taskCompletionPercentage >= 100 ? 'text-green-600' : 
                        taskCompletionPercentage > 0 ? 'text-amber-600' : 
                        'text-blue-600'
                      }`}>{taskCompletionPercentage}%</span>
                    </div>
                    <div className="text-xs xs:text-sm mt-3 text-center text-muted-foreground">
                      {completedTasksCount} of {projectTasks.length} tasks completed
                    </div>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
            
            {filteredTasks.length > 0 ? (
              <div className="space-y-2 max-h-[300px] overflow-y-auto rounded border p-2">
                {filteredTasks.map(task => (
                  <TaskItem key={task.id} task={task} isDraggable={false} />
                ))}
              </div>
            ) : (
              <div className="text-center p-4 border rounded-md">
                <p className="text-muted-foreground text-sm">No tasks match the current filter.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center p-4 border rounded-md">
            <p className="text-muted-foreground text-sm">No tasks associated with this project yet.</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2 h-7 text-xs"
              onClick={() => setIsAddTaskOpen(true)}
            >
              <Plus className="mr-1.5 h-3 w-3" />
              Add Your First Task
            </Button>
          </div>
        )}
      </div>
      
      {!hideButtons && (
        <div className="flex justify-between gap-2 pt-2 xs:pt-3 md:pt-4">
          <Button 
            variant="destructive" 
            onClick={onDelete}
            className="h-7 xs:h-8 text-xs xs:text-sm"
          >
            <Trash className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
            Delete Project
          </Button>
          <Button 
            variant="outline" 
            onClick={onEdit}
            className="h-7 xs:h-8 text-xs xs:text-sm"
          >
            <Edit className="h-3 w-3 xs:h-4 xs:w-4 mr-1 xs:mr-2" />
            Edit Project
          </Button>
        </div>
      )}
      
      {/* Add Task Dialog */}
      <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-6 pt-6 pb-3 border-b">
            <DialogTitle className="text-lg">Add Task to Project</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 overflow-y-auto flex-1">
            <TaskForm
              initialValues={{
                title: '',
                description: '',
                status: 'todo',
                priority: 'medium',
                tags: [],
                projectId: currentProject.id
              }}
              onComplete={handleAddTask}
              onCancel={() => setIsAddTaskOpen(false)}
              compact={true}
              hideButtons={true}
              formId="add-task-to-project-form"
            />
          </div>
          <div className="px-6 py-4 border-t mt-auto">
            <div className="flex justify-end space-x-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddTaskOpen(false)}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                form="add-task-to-project-form"
                className="h-8 text-xs"
              >
                Create Task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 