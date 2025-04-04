import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { TaskProgress } from '@/components/ui/task-progress';
import { useMemberStore } from '@/store/memberStore';
import { Project, useProjectStore } from '@/store/projectStore';
import { format } from 'date-fns';
import { BarChart, Calendar, CalendarRange, Plus } from 'lucide-react';
import { useState } from 'react';
import ProjectDetails from './ProjectDetails';
import ProjectForm from './ProjectForm';

export default function ProjectView() {
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [isViewProjectOpen, setIsViewProjectOpen] = useState(false);
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  const { projects, addProject, updateProject, deleteProject } = useProjectStore();
  const { members } = useMemberStore();
  
  const handleAddProject = (projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    addProject(projectData);
    setIsAddProjectOpen(false);
  };
  
  const handleViewProject = (project: Project) => {
    setSelectedProject(project);
    setIsViewProjectOpen(true);
  };
  
  const handleEditProject = () => {
    setIsViewProjectOpen(false);
    setIsEditProjectOpen(true);
  };
  
  const handleUpdateProject = (projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (selectedProject) {
      updateProject(selectedProject.id, projectData);
      setIsEditProjectOpen(false);
    }
  };
  
  const confirmDeleteProject = () => {
    if (selectedProject) {
      deleteProject(selectedProject.id);
      setIsDeleteAlertOpen(false);
      setIsViewProjectOpen(false);
      setSelectedProject(null);
    }
  };
  

  return (
    <div className="space-y-4 xs:space-y-6 md:space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-base xs:text-lg md:text-xl font-semibold">All Projects</h2>
        <Button 
          onClick={() => setIsAddProjectOpen(true)}
          className="h-7 xs:h-8 text-xs xs:text-sm"
        >
          <Plus className="mr-1 xs:mr-2 h-3 w-3 xs:h-4 xs:w-4" />
          New Project
        </Button>
      </div>
      
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 gap-2 xs:gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <CardHeader className="p-3 xs:p-4 md:p-5 pb-1 xs:pb-2 md:pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm xs:text-base">{project.name}</CardTitle>
                  <Badge 
                    variant={project.status === 'Completed' ? 'default' : 'outline'}
                    className="text-[10px] xs:text-xs h-5"
                  >
                    {project.status}
                  </Badge>
                </div>
                <CardDescription className="flex items-center mt-0.5 xs:mt-1 text-[10px] xs:text-xs">
                  <Calendar className="mr-1 h-2.5 w-2.5 xs:h-3 xs:w-3" />
                  <span>Updated {format(new Date(project.updatedAt), 'MMM d, yyyy')}</span>
                </CardDescription>
                {project.startDate && project.endDate && (
                  <CardDescription className="flex items-center mt-0.5 xs:mt-1 text-[10px] xs:text-xs">
                    <CalendarRange className="mr-1 h-2.5 w-2.5 xs:h-3 xs:w-3" />
                    <span>
                      {format(new Date(project.startDate), 'MMM d')} - {format(new Date(project.endDate), 'MMM d, yyyy')}
                    </span>
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="p-3 xs:p-4 md:p-5 pt-0">
                <div className="space-y-3 xs:space-y-4">
                  <div className="space-y-1 xs:space-y-2 mt-2 xs:mt-3 md:mt-4">
                    <div className="flex items-center justify-between text-[10px] xs:text-xs md:text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{project.completion}%</span>
                    </div>
                    <TaskProgress 
                      status={project.completion >= 100 ? 'completed' : project.completion > 0 ? 'in-progress' : 'todo'} 
                    />
                  </div>
                  
                  <div className="pt-1 xs:pt-2 flex items-center justify-between">
                    <div className="flex -space-x-1 xs:-space-x-2">
                      {project.teamMembers.slice(0, 3).map((memberId, i) => {
                        const member = members.find(m => m.id === memberId);
                        return member ? (
                          <Avatar key={i} className="h-5 w-5 xs:h-6 xs:w-6 border-2 border-background">
                            <AvatarFallback className="text-[8px] xs:text-[10px]">
                              {member.initials}
                            </AvatarFallback>
                          </Avatar>
                        ) : null;
                      })}
                      {project.teamMembers.length > 3 && (
                        <div className="h-5 w-5 xs:h-6 xs:w-6 rounded-full bg-muted flex items-center justify-center text-[8px] xs:text-[10px] font-medium border-2 border-background">
                          +{project.teamMembers.length - 3}
                        </div>
                      )}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleViewProject(project)}
                      className="h-6 xs:h-7 text-[10px] xs:text-xs"
                    >
                      Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="p-4 xs:p-6 md:p-8 flex flex-col items-center justify-center text-center">
            <BarChart className="h-8 w-8 xs:h-10 xs:w-10 md:h-12 md:w-12 text-muted-foreground/60 mb-2 xs:mb-3 md:mb-4" />
            <h3 className="text-base xs:text-lg font-medium mb-1 xs:mb-2">No Projects Yet</h3>
            <p className="text-xs xs:text-sm text-muted-foreground mb-3 xs:mb-4 md:mb-6 max-w-md">
              You haven't created any projects yet. Start a new project to track progress and assign team members.
            </p>
            <Button 
              onClick={() => setIsAddProjectOpen(true)}
              className="h-7 xs:h-8 text-xs xs:text-sm"
            >
              <Plus className="mr-1 xs:mr-2 h-3 w-3 xs:h-4 xs:w-4" />
              Create Your First Project
            </Button>
          </CardContent>
        </Card>
      )}
      
      {/* Add Project Dialog */}
      <Dialog open={isAddProjectOpen} onOpenChange={setIsAddProjectOpen}>
        <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-3 xs:p-4 md:p-6">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base xs:text-lg">Add New Project</DialogTitle>
          </DialogHeader>
          <ProjectForm 
            onSubmit={handleAddProject} 
            onCancel={() => setIsAddProjectOpen(false)} 
          />
        </DialogContent>
      </Dialog>
      
      {/* View Project Dialog */}
      {selectedProject && (
        <Dialog open={isViewProjectOpen} onOpenChange={setIsViewProjectOpen}>
          <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-3 xs:p-4 md:p-6">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-base xs:text-lg">Project Details</DialogTitle>
            </DialogHeader>
            <ProjectDetails
              project={selectedProject}
              onEdit={handleEditProject}
              onDelete={() => setIsDeleteAlertOpen(true)}
            />
          </DialogContent>
        </Dialog>
      )}
      
      {/* Edit Project Dialog */}
      {selectedProject && (
        <Dialog open={isEditProjectOpen} onOpenChange={setIsEditProjectOpen}>
          <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-3 xs:p-4 md:p-6">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-base xs:text-lg">Edit Project</DialogTitle>
            </DialogHeader>
            <ProjectForm
              project={selectedProject}
              onSubmit={handleUpdateProject}
              onCancel={() => setIsEditProjectOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent className="max-w-[95vw] sm:max-w-[450px] p-3 xs:p-4 md:p-6">
          <AlertDialogHeader className="space-y-1">
            <AlertDialogTitle className="text-base xs:text-lg">Delete Project</AlertDialogTitle>
            <AlertDialogDescription className="text-xs md:text-sm">
              Are you sure you want to delete this project? This action cannot be undone
              and all associated data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-2 xs:mt-3">
            <AlertDialogCancel className="h-7 xs:h-8 text-xs xs:text-sm">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteProject} 
              className="bg-destructive text-destructive-foreground h-7 xs:h-8 text-xs xs:text-sm"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
} 