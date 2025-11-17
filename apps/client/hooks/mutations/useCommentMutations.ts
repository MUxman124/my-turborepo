import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'react-toastify';
import { commentKeys } from '../queries/useComments';
import type { Comment, CreateCommentData } from '@/types/types';

// Add comment mutation
export const useAddComment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (commentData: CreateCommentData) => {
      const data = await api.post('/comments', commentData);
      return data as Comment;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: commentKeys.byTask(variables.taskId) });
      toast.success('Comment added successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to add comment';
      toast.error(message);
    },
  });
};
