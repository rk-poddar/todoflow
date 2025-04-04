import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageTransition from '@/components/ui/PageTransition';
import { Task, useTaskStore } from '@/store/taskStore';
import { format } from 'date-fns';
import { ArrowLeft, Calendar, CheckCircle2, Clock, Flag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

export default function TaskDetails() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const tasks = useTaskStore(state => state.tasks);
  const updateTask = useTaskStore(state => state.updateTask);

  useEffect(() => {
    const foundTask = tasks.find(t => t.id === taskId);
    if (foundTask) {
      setTask(foundTask);
    }
  }, [taskId, tasks]);

  if (!task) {
    return (
      <PageTransition>
        <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <h1 className="text-xl xs:text-2xl font-bold mb-2 xs:mb-4">Task not found</h1>
            <p className="text-sm xs:text-base text-muted-foreground mb-4 xs:mb-6">
              The task you're looking for doesn't exist or has been deleted.
            </p>
            <Button variant="outline" asChild size="sm" className="h-9">
              <Link to="/tasks">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tasks
              </Link>
            </Button>
          </div>
        </div>
      </PageTransition>
    );
  }

  const handleToggleComplete = () => {
    updateTask(task.id, {
      status: task.status === 'completed' ? 'in-progress' : 'completed'
    });
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'text-red-500';
      case 'medium':
        return 'text-yellow-500';
      case 'low':
        return 'text-blue-500';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 text-green-500';
      case 'in-progress':
        return 'bg-blue-500/10 text-blue-500';
      case 'todo':
        return 'bg-yellow-500/10 text-yellow-500';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-4 md:gap-6">
          {/* Header */}
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-3 xs:gap-0">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(-1)}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-lg xs:text-xl md:text-2xl font-bold">Task Details</h1>
            </div>
            <Button onClick={handleToggleComplete} size="sm" className="text-xs h-8 w-full xs:w-auto">
              {task.status === 'completed' ? 'Mark as Incomplete' : 'Mark as Complete'}
            </Button>
          </div>

          {/* Task Details Card */}
          <Card>
            <CardHeader className="px-3 xs:px-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-lg xs:text-xl md:text-2xl flex items-center gap-2 xs:gap-3 flex-wrap">
                    {task.title}
                    {task.status === 'completed' && (
                      <CheckCircle2 className="h-4 w-4 xs:h-5 xs:w-5 text-green-500" />
                    )}
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-2 text-xs xs:text-sm">
                    <span className={`px-1.5 xs:px-2 py-0.5 xs:py-1 rounded-full ${getStatusColor(task.status)}`}>
                      {task.status === 'todo' ? 'To Do' : task.status}
                    </span>
                    <span className={`flex items-center gap-1 ${getPriorityColor(task.priority)}`}>
                      <Flag className="h-3 w-3 xs:h-4 xs:w-4" />
                      {task.priority} priority
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 md:space-y-6 px-3 xs:px-6">
              {/* Description */}
              {task.description && (
                <div className="space-y-1 xs:space-y-2">
                  <h3 className="text-sm xs:text-base font-medium">Description</h3>
                  <p className="text-xs xs:text-sm text-muted-foreground whitespace-pre-wrap">
                    {task.description}
                  </p>
                </div>
              )}

              {/* Metadata */}
              <div className="grid gap-3 xs:gap-4 md:grid-cols-2">
                {/* Due Date */}
                {task.dueDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3 w-3 xs:h-4 xs:w-4 text-muted-foreground" />
                    <span className="text-xs xs:text-sm">Due {format(new Date(task.dueDate), 'PPP')}</span>
                  </div>
                )}

                {/* Created & Updated */}
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3 xs:h-4 xs:w-4 text-muted-foreground" />
                  <div className="flex flex-col text-xs xs:text-sm">
                    <span>Created {format(new Date(task.createdAt), 'PPP')}</span>
                    <span className="text-muted-foreground">
                      Updated {format(new Date(task.updatedAt), 'PPP')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {task.tags && task.tags.length > 0 && (
                <div className="space-y-1 xs:space-y-2">
                  <h3 className="text-sm xs:text-base font-medium">Tags</h3>
                  <div className="flex flex-wrap gap-1.5 xs:gap-2">
                    {task.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-1.5 xs:px-2 py-0.5 xs:py-1 bg-muted rounded-full text-xs xs:text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Assigned To */}
              {task.assignedTo && (
                <div className="space-y-1 xs:space-y-2">
                  <h3 className="text-sm xs:text-base font-medium">Assigned To</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs xs:text-sm text-muted-foreground">{task.assignedTo}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
} 