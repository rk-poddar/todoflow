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
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="space-y-1 md:space-y-2">
            <h1 className="text-lg xs:text-xl md:text-2xl font-bold tracking-tight">Projects</h1>
            <p className="text-muted-foreground text-xs xs:text-sm">
              Organize and track your team's projects and their progress.
            </p>
          </div>
          
          {/* Project Analytics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 xs:gap-3 md:gap-4 mt-1 xs:mt-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-3 xs:p-4 md:p-6 md:pb-2">
                <CardTitle className="text-xs xs:text-sm font-medium">Total Projects</CardTitle>
                <BarChart3 className="h-3 w-3 xs:h-4 xs:w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
                <div className="text-base xs:text-xl md:text-2xl font-bold">{projects.length}</div>
                <p className="text-[10px] xs:text-xs text-muted-foreground">
                  Active and completed projects
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-3 xs:p-4 md:p-6 md:pb-2">
                <CardTitle className="text-xs xs:text-sm font-medium">Project Completion</CardTitle>
                <CheckCircle className="h-3 w-3 xs:h-4 xs:w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
                <div className="text-base xs:text-xl md:text-2xl font-bold">{projectCompletionRate}%</div>
                <TaskProgress 
                  status={projectCompletionRate >= 100 ? 'completed' : projectCompletionRate > 0 ? 'in-progress' : 'todo'} 
                  className="mt-1 xs:mt-2" 
                />
                <p className="text-[10px] xs:text-xs text-muted-foreground mt-1 xs:mt-2">
                  {completedProjects} of {projects.length} projects completed
                </p>
              </CardContent>
            </Card>
            
            <Card className="col-span-2 lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 xs:pb-2 p-3 xs:p-4 md:p-6 md:pb-2">
                <CardTitle className="text-xs xs:text-sm font-medium">Project Status</CardTitle>
                <Clock className="h-3 w-3 xs:h-4 xs:w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="p-3 xs:p-4 md:p-6 pt-0">
                <div className="text-base xs:text-xl md:text-2xl font-bold">{inProgressProjects}</div>
                <div className="text-[10px] xs:text-xs text-muted-foreground mt-1 xs:mt-2">
                  <div className="flex flex-col gap-0.5 xs:gap-1">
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