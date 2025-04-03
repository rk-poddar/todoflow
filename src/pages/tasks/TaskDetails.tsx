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
        <div className="page-container py-6">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <h1 className="text-2xl font-bold mb-4">Task not found</h1>
            <p className="text-muted-foreground mb-6">
              The task you're looking for doesn't exist or has been deleted.
            </p>
            <Button variant="outline" asChild>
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
      <div className="page-container py-6">
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-2xl font-bold">Task Details</h1>
            </div>
            <Button onClick={handleToggleComplete}>
              {task.status === 'completed' ? 'Mark as Incomplete' : 'Mark as Complete'}
            </Button>
          </div>

          {/* Task Details Card */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-2xl flex items-center gap-3">
                    {task.title}
                    {task.status === 'completed' && (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    )}
                  </CardTitle>
                  <div className="flex items-center gap-2 text-sm">
                    <span className={`px-2 py-1 rounded-full ${getStatusColor(task.status)}`}>
                      {task.status === 'todo' ? 'To Do' : task.status}
                    </span>
                    <span className={`flex items-center gap-1 ${getPriorityColor(task.priority)}`}>
                      <Flag className="h-4 w-4" />
                      {task.priority} priority
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Description */}
              {task.description && (
                <div className="space-y-2">
                  <h3 className="font-medium">Description</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {task.description}
                  </p>
                </div>
              )}

              {/* Metadata */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Due Date */}
                {task.dueDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Due {format(new Date(task.dueDate), 'PPP')}</span>
                  </div>
                )}

                {/* Created & Updated */}
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div className="flex flex-col text-sm">
                    <span>Created {format(new Date(task.createdAt), 'PPP')}</span>
                    <span className="text-muted-foreground">
                      Updated {format(new Date(task.updatedAt), 'PPP')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {task.tags && task.tags.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {task.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-muted rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Assigned To */}
              {task.assignedTo && (
                <div className="space-y-2">
                  <h3 className="font-medium">Assigned To</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{task.assignedTo}</span>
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