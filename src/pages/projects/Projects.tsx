import ProjectForm from '@/components/collaboration/ProjectForm';
import ProjectView from '@/components/collaboration/ProjectView';
import PageTransition from '@/components/ui/PageTransition';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useProjectStore } from '@/store/projectStore';
import { useTaskStore } from '@/store/taskStore';
import { BarChart3, CheckCircle, Clock, UsersRound } from 'lucide-react';
import { useState } from 'react';

// Types for filtering projects
type ProjectFilter = 'all' | 'todo' | 'in-progress' | 'completed';

export default function Projects() {
  const { projects, addProject } = useProjectStore();
  const { tasks } = useTaskStore();
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<ProjectFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Calculate project statistics
  const completedProjects = projects.filter(p => 
    p.status === 'Completed' || p.completion >= 100
  ).length;
  const inProgressProjects = projects.filter(p => 
    p.status === 'In Progress' && p.completion < 100
  ).length;
  const todoProjects = projects.filter(p => 
    p.status === 'Todo' && p.completion < 100
  ).length;
  const projectCompletionRate = projects.length > 0 
    ? Math.round(
        projects.reduce((total, project) => total + project.completion, 0) / projects.length
      ) 
    : 0;
    
  // Calculate task statistics
  const totalTasks = tasks.length;
  const tasksAssignedToMembers = tasks.filter(task => 
    task.assignedTo && task.assignedTo !== 'unassigned'
  ).length;
  const memberAssignmentRate = totalTasks > 0 
    ? Math.round((tasksAssignedToMembers / totalTasks) * 100)
    : 0;
    
  // Determine status for analytics cards
  
    
  const handleAddProject = (projectData) => {
    addProject(projectData);
    setIsAddProjectOpen(false);
  };

  return (
    <PageTransition>
      <div className="page-container py-4 px-2 xs:px-3 md:py-6 md:px-6">
        <div className="flex flex-col gap-3 md:gap-6">
          <div className="flex flex-col gap-3 xs:gap-4">
            <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-0">
              <div className="space-y-1 md:space-y-2">
                <h1 className="text-lg xs:text-xl md:text-2xl font-bold tracking-tight">Projects</h1>
                <p className="text-muted-foreground text-xs xs:text-sm">
                  Organize and track your team's projects and their progress.
                </p>
              </div>
            </div>
          </div>
          
          {/* Project Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <Card className="overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-background to-muted/20 border border-border/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 md:p-5">
                <CardTitle className="font-medium flex items-center gap-2 text-sm md:text-base">
                  <BarChart3 className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  Total Projects
                </CardTitle>
                <div className="bg-primary/10 text-primary rounded-full h-8 w-8 flex items-center justify-center font-semibold text-sm">
                  {projects.length}
                </div>
              </CardHeader>
              <CardContent className="p-4 md:p-5 pt-0">
                <p className="text-sm text-muted-foreground">
                  Active and completed projects
                </p>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-background to-muted/20 border border-border/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 md:p-5">
                <CardTitle className="font-medium flex items-center gap-2 text-sm md:text-base">
                  <CheckCircle className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  Project Completion
                </CardTitle>
                <div className={`rounded-full h-8 w-8 flex items-center justify-center font-semibold text-sm
                  ${projectCompletionRate >= 75 ? 'bg-green-500/20 text-green-600' : 
                    projectCompletionRate >= 40 ? 'bg-amber-500/20 text-amber-600' : 
                    'bg-blue-500/20 text-blue-600'}`
                }>
                  {projectCompletionRate}%
                </div>
              </CardHeader>
              <CardContent className="p-4 md:p-5 pt-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="rounded-full h-2 w-2 bg-amber-500"></div>
                    <p className="text-xs text-muted-foreground">In Progress</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {completedProjects} of {projects.length} projects completed
                  </p>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-background to-muted/20 border border-border/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 md:p-5">
                <CardTitle className="font-medium flex items-center gap-2 text-sm md:text-base">
                  <Clock className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  Project Status
                </CardTitle>
                <div className={`rounded-full h-8 w-8 flex items-center justify-center font-semibold text-sm
                  ${inProgressProjects > todoProjects && inProgressProjects > completedProjects ? 'bg-amber-500/20 text-amber-600' : 
                    todoProjects > inProgressProjects && todoProjects > completedProjects ? 'bg-blue-500/20 text-blue-600' : 
                    'bg-green-500/20 text-green-600'}`
                }>
                  {inProgressProjects + todoProjects + completedProjects}
                </div>
              </CardHeader>
              <CardContent className="p-4 md:p-5 pt-0">
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="flex flex-col items-center">
                    <span className="text-muted-foreground mb-1">Todo</span>
                    <div className="bg-blue-500/20 text-blue-600 rounded-md py-1 px-2 font-medium">{todoProjects}</div>
                  </div>  
                  <div className="flex flex-col items-center">
                    <span className="text-muted-foreground mb-1">In Progress</span>
                    <div className="bg-amber-500/20 text-amber-600 rounded-md py-1 px-2 font-medium">{inProgressProjects}</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-muted-foreground mb-1">Completed</span>
                    <div className="bg-green-500/20 text-green-600 rounded-md py-1 px-2 font-medium">{completedProjects}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-background to-muted/20 border border-border/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 md:p-5">
                <CardTitle className="font-medium flex items-center gap-2 text-sm md:text-base">
                  <UsersRound className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  Task Assignment
                </CardTitle>
                <div className={`rounded-full h-8 w-8 flex items-center justify-center font-semibold text-sm
                  ${memberAssignmentRate >= 75 ? 'bg-green-500/20 text-green-600' : 
                    memberAssignmentRate >= 40 ? 'bg-amber-500/20 text-amber-600' : 
                    'bg-blue-500/20 text-blue-600'}`
                }>
                  {memberAssignmentRate}%
                </div>
              </CardHeader>
              <CardContent className="p-4 md:p-5 pt-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="rounded-full h-2 w-2 bg-amber-500"></div>
                    <p className="text-xs text-muted-foreground">In Progress</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {tasksAssignedToMembers} of {totalTasks} tasks assigned to members
                  </p>
              </CardContent>
            </Card>
          </div>
          
          {/* Main Project View */}
          <ProjectView 
            parentFilterStatus={filterStatus as string} 
            parentSearchQuery={searchQuery} 
          />
        </div>
      </div>
      
      {/* Add Project Dialog */}
      <Dialog open={isAddProjectOpen} onOpenChange={setIsAddProjectOpen}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-6 pt-6 pb-3 border-b">
            <DialogTitle className="text-lg">Add New Project</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 overflow-y-auto flex-1">
            <ProjectForm 
              onSubmit={handleAddProject} 
              onCancel={() => setIsAddProjectOpen(false)}
              compact={true}
              hideButtons={true}
              formId="main-add-project-form"
            />
          </div>
          <div className="px-6 py-4 border-t mt-auto">
            <div className="flex justify-end space-x-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddProjectOpen(false)}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                form="main-add-project-form"
                className="h-8 text-xs"
              >
                Create Project
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
} 