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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMemberStore } from '@/store/memberStore';
import { Project, useProjectStore } from '@/store/projectStore';
import { useTaskStore } from '@/store/taskStore';
import { format } from 'date-fns';
import { BarChart, Calendar, CalendarRange, ClipboardList, Edit, Plus, Search, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import ProjectDetails from './ProjectDetails';
import ProjectForm from './ProjectForm';

// Types for filtering and sorting
type ProjectFilter = 'all' | 'todo' | 'in-progress' | 'completed';
type ProjectSort = 'newest' | 'oldest' | 'completion-high' | 'completion-low' | 'tasks-high' | 'tasks-low';

interface ProjectViewProps {
  parentFilterStatus?: string;
  parentSearchQuery?: string;
}

export default function ProjectView({ parentFilterStatus, parentSearchQuery }: ProjectViewProps) {
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [isViewProjectOpen, setIsViewProjectOpen] = useState(false);
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [filterStatus, setFilterStatus] = useState<ProjectFilter>(parentFilterStatus as ProjectFilter || 'all');
  const [sortBy] = useState<ProjectSort>('newest');
  const [searchQuery, setSearchQuery] = useState(parentSearchQuery || '');

  // Update local state when parent props change
  useEffect(() => {
    if (parentFilterStatus) {
      setFilterStatus(parentFilterStatus as ProjectFilter);
    }
  }, [parentFilterStatus]);

  useEffect(() => {
    if (parentSearchQuery !== undefined) {
      setSearchQuery(parentSearchQuery);
    }
  }, [parentSearchQuery]);

  const { projects, addProject, updateProject, deleteProject } = useProjectStore();
  const { members } = useMemberStore();
  const { tasks } = useTaskStore();

  // Filter projects by status and search query
  const filteredProjects = projects.filter(project => {
    const matchesStatus = filterStatus === 'all' ||
      (filterStatus === 'todo' && project.status === 'Todo') ||
      (filterStatus === 'in-progress' && project.status === 'In Progress') ||
      (filterStatus === 'completed' && project.status === 'Completed');

    const matchesSearch = searchQuery === '' ||
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  // Sort projects
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    // Pre-calculate task counts to avoid redeclaration in case blocks
    const aTaskCount = tasks.filter(task => task.projectId === a.id).length;
    const bTaskCount = tasks.filter(task => task.projectId === b.id).length;

    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'completion-high':
        return b.completion - a.completion;
      case 'completion-low':
        return a.completion - b.completion;
      case 'tasks-high':
        return bTaskCount - aTaskCount;
      case 'tasks-low':
        return aTaskCount - bTaskCount;
      default:
        return 0;
    }
  });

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
      {/* Main header with title and controls */}
      <div className="grid grid-cols-1 md:grid-cols-[auto,1fr] gap-3 items-center">
        {/* Title - shows on all screen sizes, positioned differently based on size */}
        <h2 className="text-2xl font-bold order-1 md:order-1">All Projects</h2>
        
        {/* Search and controls section - grid layout */}
        <div className="grid grid-cols-1 xs:grid-cols-[1fr,auto,auto] gap-2 order-2 md:order-1 md:justify-end md:ml-auto">
          {/* Search input - full width on mobile, first column on desktop */}
          <div className="relative w-full col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 w-full bg-muted/40 border-border/50"
            />
          </div>
          
          {/* Filter dropdown - second column on desktop, full width on mobile */}
          <div className="col-span-1 xs:col-span-1">
            <Select
              value={filterStatus}
              onValueChange={(value) => setFilterStatus(value as ProjectFilter)}
            >
              <SelectTrigger className="w-full bg-muted/40 border-border/50">
                <SelectValue placeholder="All Projects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                <SelectItem value="todo">Todo</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* New Project button - third column on desktop, full width on mobile */}
          <div className="col-span-1 xs:col-span-1">
            <Button
              onClick={() => setIsAddProjectOpen(true)}
              className="w-full"
            >
              <Plus className="mr-2 h-4 w-4" />
              New Project
            </Button>
          </div>
        </div>
      </div>
      
      {sortedProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-2 xs:gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedProjects.map((project) => {
            // Get task count for this project
            const projectTasks = tasks.filter(task => task.projectId === project.id);
            const taskCount = projectTasks.length;
            const completedTaskCount = projectTasks.filter(task => task.status === 'completed').length;

            return (
              <Card 
                key={project.id} 
                className="overflow-hidden hover:shadow-md transition-all duration-300 group relative cursor-pointer bg-gradient-to-br from-background to-muted/10"
                onClick={() => handleViewProject(project)}
              >
                <div className="absolute top-3 right-3">
                  <Badge 
                    variant={project.status === 'Completed' ? 'default' : 
                             project.status === 'In Progress' ? 'secondary' : 'outline'}
                    className={`text-xs px-3 ${
                      project.status === 'Completed' ? 'bg-green-500/20 text-green-600 hover:bg-green-500/30' : 
                      project.status === 'In Progress' ? 'bg-amber-500/20 text-amber-600 hover:bg-amber-500/30' : 
                      'bg-blue-500/20 text-blue-600 hover:bg-blue-500/30'
                    }`}
                  >
                    {project.status}
                  </Badge>
                </div>
                
                <CardHeader className="p-5 pb-0">
                  <CardTitle className="text-base font-semibold tracking-tight">
                    {project.name}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="p-5 pt-4">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Updated</span>
                        </div>
                        <p className="text-xs font-medium">{format(new Date(project.updatedAt), 'MMM d, yyyy')}</p>
                      </div>
                      
                      {project.startDate && project.endDate && (
                        <div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                            <CalendarRange className="h-3.5 w-3.5" />
                            <span>Timeline</span>
                          </div>
                          <p className="text-xs font-medium">
                            {format(new Date(project.startDate), 'MMM d')} - {format(new Date(project.endDate), 'MMM d')}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                        <ClipboardList className="h-3.5 w-3.5" />
                        <span>{taskCount} task{taskCount !== 1 ? 's' : ''} ({completedTaskCount} completed)</span>
                      </div>
                      
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-muted-foreground">Progress</span>
                          <span className={`font-medium ${
                            project.completion >= 100 ? 'text-green-600' : 
                            project.completion > 0 ? 'text-amber-600' : 
                            'text-blue-600'
                          }`}>{project.completion}%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-2 pt-2 border-t border-border/40">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {project.teamMembers.length > 0 ? (
                            project.teamMembers.slice(0, 3).map((memberId, i) => {
                              const member = members.find(m => m.id === memberId);
                              return member ? (
                                <Avatar key={i} className="h-8 w-8 border-2 border-background">
                                  <AvatarFallback className="text-xs bg-primary/10 text-primary font-medium">
                                    {member.initials}
                                  </AvatarFallback>
                                </Avatar>
                              ) : null;
                            })
                          ) : (
                            <span className="text-xs text-muted-foreground">No members</span>
                          )}
                          {project.teamMembers.length > 3 && (
                            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium border-2 border-background">
                              +{project.teamMembers.length - 3}
                            </div>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-3 text-xs text-primary hover:text-primary/80"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProject(project);
                            setIsEditProjectOpen(true);
                          }}
                        >
                          Assign Members
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="h-9 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewProject(project);
                        }}
                      >
                        Details
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="h-9 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProject(project);
                          setIsEditProjectOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="p-4 xs:p-6 md:p-8 flex flex-col items-center justify-center text-center">
            <BarChart className="h-8 w-8 xs:h-10 xs:w-10 md:h-12 md:w-12 text-muted-foreground/60 mb-2 xs:mb-3 md:mb-4" />
            <h3 className="text-base xs:text-lg font-medium mb-1 xs:mb-2">
              {filterStatus === 'all'
                ? "No Projects Yet"
                : `No ${filterStatus === 'in-progress' ? 'In Progress' : filterStatus === 'todo' ? 'Todo' : 'Completed'} Projects`}
            </h3>
            <p className="text-xs xs:text-sm text-muted-foreground mb-3 xs:mb-4 md:mb-6 max-w-md">
              {filterStatus === 'all'
                ? "You haven't created any projects yet. Start a new project to track progress and assign team members."
                : `You don't have any projects with the '${filterStatus === 'in-progress' ? 'In Progress' : filterStatus === 'todo' ? 'Todo' : 'Completed'}' status.`}
            </p>
            <Button
              onClick={() => setIsAddProjectOpen(true)}
              className="h-7 xs:h-8 text-xs xs:text-sm"
            >
              <Plus className="mr-1 xs:mr-2 h-3 w-3 xs:h-4 xs:w-4" />
              {filterStatus === 'all' ? "Create Your First Project" : "Create New Project"}
            </Button>
          </CardContent>
        </Card>
      )}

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
                form="add-project-form"
                className="h-8 text-xs"
              >
                Create Project
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Project Dialog */}
      {selectedProject && (
        <Dialog open={isViewProjectOpen} onOpenChange={setIsViewProjectOpen}>
          <DialogContent className="sm:max-w-[700px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
            <DialogHeader className="px-6 pt-6 pb-3 border-b">
              <DialogTitle className="text-lg">Project Details</DialogTitle>
            </DialogHeader>
            <div className="px-6 py-4 overflow-y-auto flex-1">
              <ProjectDetails
                project={selectedProject}
                onEdit={handleEditProject}
                onDelete={() => setIsDeleteAlertOpen(true)}
                hideButtons={true}
              />
            </div>
            <div className="px-6 py-4 border-t mt-auto">
              <div className="flex justify-between">
                <Button
                  variant="destructive"
                  onClick={() => setIsDeleteAlertOpen(true)}
                  className="h-8 text-xs"
                >
                  <Trash className="h-3 w-3 mr-1" />
                  Delete Project
                </Button>
                <Button
                  variant="outline"
                  onClick={handleEditProject}
                  className="h-8 text-xs"
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Edit Project
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Project Dialog */}
      {selectedProject && (
        <Dialog open={isEditProjectOpen} onOpenChange={setIsEditProjectOpen}>
          <DialogContent className="sm:max-w-[600px] max-w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
            <DialogHeader className="px-6 pt-6 pb-3 border-b">
              <DialogTitle className="text-lg">Edit Project</DialogTitle>
            </DialogHeader>
            <div className="px-6 py-4 overflow-y-auto flex-1">
              <ProjectForm
                project={selectedProject}
                onSubmit={handleUpdateProject}
                onCancel={() => setIsEditProjectOpen(false)}
                compact={true}
                hideButtons={true}
                formId="edit-project-form"
              />
            </div>
            <div className="px-6 py-4 border-t mt-auto">
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditProjectOpen(false)}
                  className="h-8 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form="edit-project-form"
                  className="h-8 text-xs"
                >
                  Update Project
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent className="max-w-[95vw] sm:max-w-[450px] p-0 overflow-hidden">
          <div className="p-6">
            <AlertDialogHeader className="space-y-2">
              <AlertDialogTitle className="text-base xs:text-lg">Delete Project</AlertDialogTitle>
              <AlertDialogDescription className="text-xs md:text-sm">
                Are you sure you want to delete this project? This action cannot be undone
                and all associated data will be permanently removed.
              </AlertDialogDescription>
            </AlertDialogHeader>
          </div>
          <div className="px-6 py-4 border-t">
            <AlertDialogFooter className="flex items-center gap-2 mt-0">
              <AlertDialogCancel className="h-8 mt-0">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDeleteProject}
                className="bg-destructive text-destructive-foreground h-8"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
} 