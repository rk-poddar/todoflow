import ProjectView from '@/components/collaboration/ProjectView';
import PageTransition from '@/components/ui/PageTransition';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskProgress } from '@/components/ui/task-progress';
import { useProjectStore } from '@/store/projectStore';
import { BarChart3, CheckCircle, Clock } from 'lucide-react';

export default function Projects() {
  const { projects } = useProjectStore();
  
  // Calculate project statistics
  const completedProjects = projects.filter(p => 
    p.status === 'Completed' || p.completion >= 100
  ).length;
  const inProgressProjects = projects.filter(p => 
    p.status === 'In Progress' && p.completion < 100
  ).length;
  const onHoldProjects = projects.filter(p => 
    p.status === 'On Hold' && p.completion < 100
  ).length;
  const projectCompletionRate = projects.length > 0 
    ? Math.round(
        projects.reduce((total, project) => total + project.completion, 0) / projects.length
      ) 
    : 0;

  return (
    <PageTransition>
      <div className="page-container py-6">
        <div className="flex flex-col gap-4 md:gap-6">
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Projects</h1>
            <p className="text-muted-foreground text-sm md:text-base">
              Organize and track your team's projects and their progress.
            </p>
          </div>
          
          {/* Project Analytics Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mt-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{projects.length}</div>
                <p className="text-xs text-muted-foreground">
                  Active and completed projects
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Project Completion</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{projectCompletionRate}%</div>
                <TaskProgress 
                  status={projectCompletionRate >= 100 ? 'completed' : projectCompletionRate > 0 ? 'in-progress' : 'todo'} 
                  className="mt-2" 
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {completedProjects} of {projects.length} projects completed
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Project Status</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{inProgressProjects}</div>
                <div className="text-xs text-muted-foreground mt-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between">
                      <span>In Progress:</span>
                      <span className="font-medium">{inProgressProjects}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>On Hold:</span>
                      <span className="font-medium">{onHoldProjects}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Completed:</span>
                      <span className="font-medium">{completedProjects}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <ProjectView />
        </div>
      </div>
    </PageTransition>
  );
} 