import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'react-toastify';
import { taskKeys } from '../queries/useTasks';
import type { Task, CreateTaskData, UpdateTaskData, TimeLog } from '@/types/types';

// Create task mutation
export const useCreateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (taskData: CreateTaskData) => {
      const data = await api.post('/tasks', taskData);
      return data as Task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success('Task created successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to create task';
      toast.error(message);
    },
  });
};

// Update task mutation
export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ _id, ...data }: UpdateTaskData) => {
      const response = await api.put(`/tasks/${_id}`, data);
      return response as Task;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables._id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success('Task updated successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to update task';
      toast.error(message);
    },
  });
};

// Delete task mutation
export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (taskId: string) => {
      await api.delete(`/tasks/${taskId}`);
      return taskId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success('Task deleted successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to delete task';
      toast.error(message);
    },
  });
};

// Update task status with optimistic updates
export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Task['status'] }) => {
      const data = await api.put(`/tasks/${id}`, { status });
      return data as Task;
    },
    onMutate: async ({ id, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });
      
      // Snapshot previous value
      const previousTasks = queryClient.getQueriesData({ queryKey: taskKeys.lists() });
      
      // Optimistically update all task lists
      queryClient.setQueriesData({ queryKey: taskKeys.lists() }, (old: any) => {
        if (!old) return old;
        if (Array.isArray(old)) {
          return old.map((task: Task) => 
            task._id === id ? { ...task, status } : task
          );
        }
        return old;
      });
      
      return { previousTasks };
    },
    onError: (error: any, variables, context) => {
      // Rollback on error
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      const message = error.response?.data?.message || 'Failed to update task status';
      toast.error(message);
    },
    onSuccess: () => {
      toast.success('Task status updated successfully');
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
};

// Add time log mutation
export const useAddTimeLog = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ taskId, timeLog }: { taskId: string; timeLog: Omit<TimeLog, '_id' | 'createdAt'> }) => {
      const data = await api.post(`/tasks/${taskId}/timelogs`, timeLog);
      return data as Task;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.taskId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success('Time log added successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to add time log';
      toast.error(message);
    },
  });
};

// Delete time log mutation
export const useDeleteTimeLog = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ taskId, timeLogId }: { taskId: string; timeLogId: string }) => {
      const data = await api.delete(`/tasks/${taskId}/timelogs/${timeLogId}`);
      return data as Task;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.taskId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      toast.success('Time log deleted successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to delete time log';
      toast.error(message);
    },
  });
};
