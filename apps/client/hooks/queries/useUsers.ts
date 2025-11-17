import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { SafeUser } from '@/types/types';

// Query keys factory
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters?: any) => [...userKeys.lists(), filters] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
  assignable: () => [...userKeys.all, 'assignable'] as const,
  me: () => [...userKeys.all, 'me'] as const,
  current: () => [...userKeys.all, 'current'] as const,
};

// Fetch all users (admin only)
export const useUsers = () => {
  return useQuery({
    queryKey: userKeys.lists(),
    queryFn: async () => {
      const response = await api.get('/users') as { data: SafeUser[] };
      return response.data || [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes - users don't change often
  });
};

// Fetch assignable users (for task/project assignment)
export const useAssignableUsers = () => {
  return useQuery({
    queryKey: userKeys.assignable(),
    queryFn: async () => {
      const response = await api.get('/users/assignable') as { users: SafeUser[] };
      return response.users || [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};

// Fetch current user
export const useCurrentUser = () => {
  return useQuery({
    queryKey: userKeys.me(),
    queryFn: async () => {
      const data = await api.get('/users/me');
      return data as SafeUser;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
