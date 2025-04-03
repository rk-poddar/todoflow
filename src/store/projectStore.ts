import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ProjectStatus = 'In Progress' | 'On Hold' | 'Completed';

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
    }),
    {
      name: 'project-storage',
    }
  )
); 