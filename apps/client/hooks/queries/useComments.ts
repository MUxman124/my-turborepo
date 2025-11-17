import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Comment } from '@/types/types';

// Query keys factory for consistent query key generation
export const commentKeys = {
  all: ['comments'] as const,
  byTask: (taskId: string) => [...commentKeys.all, 'task', taskId] as const,
};

// Fetch comments for a specific task
export const useComments = (taskId: string | undefined) => {
  return useQuery({
    queryKey: commentKeys.byTask(taskId!),
    queryFn: async () => {
      const data = await api.get(`/comments?taskId=${taskId}`) as { comments: Comment[] } | Comment[];
      // Handle both response formats: { comments: [] } or []
      return Array.isArray(data) ? data : (data.comments || []);
    },
    enabled: !!taskId, // Only run if taskId exists
  });
};
