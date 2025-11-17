import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Task, TaskFilters } from '@/types/types';

// Query keys factory for consistent query key generation
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (filters: TaskFilters) => [...taskKeys.lists(), filters] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
  byProject: (projectId: string, filters?: TaskFilters) => 
    [...taskKeys.all, 'project', projectId, filters] as const,
};

// Fetch all tasks with filters
export const useTasks = (filters: TaskFilters = {}) => {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const data = await api.get(
        `/tasks${params.toString() ? '?' + params.toString() : ''}`
      ) as { tasks: Task[] };
      return data.tasks || [];
    },
  });
};

// Fetch single task
export const useTask = (taskId: string | undefined) => {
  return useQuery({
    queryKey: taskKeys.detail(taskId!),
    queryFn: async () => {
      const data = await api.get(`/tasks/${taskId}`);
      return data as Task;
    },
    enabled: !!taskId, // Only run if taskId exists
  });
};

// Fetch tasks by project
export const useProjectTasks = (projectId: string, filters: TaskFilters = {}) => {
  return useQuery({
    queryKey: taskKeys.byProject(projectId, filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const data = await api.get(
        `/tasks/project/${projectId}${params.toString() ? '?' + params.toString() : ''}`
      ) as { tasks: Task[] };
      return data.tasks || [];
    },
  });
};
