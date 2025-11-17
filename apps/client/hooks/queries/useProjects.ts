import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Project, ProjectFilters } from '@/types/types';

// Query keys factory for consistent query key generation
export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (filters: ProjectFilters) => [...projectKeys.lists(), filters] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
};

// Fetch all projects with filters
export const useProjects = (filters: ProjectFilters = {}) => {
  return useQuery({
    queryKey: projectKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v));
          } else {
            params.append(key, String(value));
          }
        }
      });

      const data = await api.get(
        `/projects${params.toString() ? '?' + params.toString() : ''}`
      ) as { projects: Project[]; totalPages: number; currentPage: number; totalProjects: number };
      // api.get already returns the parsed response, so data IS the response object
      return data.projects || [];
    },
  });
};

// Fetch single project
export const useProject = (projectId: string | undefined) => {
  return useQuery({
    queryKey: projectKeys.detail(projectId!),
    queryFn: async () => {
      const data = await api.get(`/projects/${projectId}`);
      return data as Project;
    },
    enabled: !!projectId, // Only run if projectId exists
  });
};
