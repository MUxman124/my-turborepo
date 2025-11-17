import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,        // 5 minutes - data is fresh for this duration
      gcTime: 1000 * 60 * 30,          // 30 minutes - keep unused data in cache
      retry: 1,                         // Retry failed requests once
      refetchOnWindowFocus: false,      // Don't refetch on window focus
      refetchOnMount: false,            // Don't refetch on component mount if data exists
      refetchOnReconnect: false,        // Don't refetch on reconnect
    },
    mutations: {
      retry: 0,                         // Don't retry mutations
    },
  },
});
