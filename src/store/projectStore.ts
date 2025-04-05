import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task } from './taskStore';

export type ProjectStatus = 'Todo' | 'In Progress' | 'Completed';

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  completion: number;
  startDate?: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  teamMembers: string[]; // Array of member IDs
}

interface ProjectStore {
  projects: Project[];
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  setProjects: (projects: Project[]) => void;
  getProjectById: (id: string) => Project | undefined;
  getProjectsByStatus: (status: ProjectStatus) => Project[];
  updateProjectCompletionFromTasks: (tasks: Task[]) => void;
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      projects: [],
      
      addProject: (projectData) => {
        const project: Project = {
          id: crypto.randomUUID(),
          ...projectData,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        set((state) => ({
          projects: [...state.projects, project],
        }));
      },
      
      updateProject: (id, updatedProject) => {
        set((state) => ({
          projects: state.projects.map((project) =>
            project.id === id
              ? { ...project, ...updatedProject, updatedAt: new Date() }
              : project
          ),
        }));
      },
      
      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((project) => project.id !== id),
        }));
      },
      
      getProjectById: (id) => {
        return get().projects.find((project) => project.id === id);
      },
      
      getProjectsByStatus: (status) => {
        return get().projects.filter((project) => project.status === status);
      },
      
      setProjects: (projects) => {
        set({ projects });
      },
      
      // New function to update project completion based on tasks
      updateProjectCompletionFromTasks: (tasks) => {
        const { projects, updateProject } = get();
        
        // Group tasks by project
        const tasksByProject = tasks.reduce((acc, task) => {
          if (task.projectId) {
            if (!acc[task.projectId]) {
              acc[task.projectId] = [];
            }
            acc[task.projectId].push(task);
          }
          return acc;
        }, {} as Record<string, Task[]>);
        
        // Update each project's completion percentage
        Object.entries(tasksByProject).forEach(([projectId, projectTasks]) => {
          const project = projects.find(p => p.id === projectId);
          if (project) {
            const totalTasks = projectTasks.length;
            if (totalTasks === 0) return;
            
            const completedTasks = projectTasks.filter(task => task.status === 'completed').length;
            const completionPercentage = Math.round((completedTasks / totalTasks) * 100);
            
            // Only update if the completion percentage has changed
            if (project.completion !== completionPercentage) {
              // Also update status if needed
              let newStatus: ProjectStatus = project.status;
              if (completionPercentage === 100) {
                newStatus = 'Completed';
              } else if (completionPercentage > 0) {
                newStatus = 'In Progress';
              } else {
                newStatus = 'Todo';
              }
              
              updateProject(projectId, { 
                completion: completionPercentage,
                status: newStatus
              });
            }
          }
        });
      }
    }),
    {
      name: 'project-storage',
    }
  )
); 