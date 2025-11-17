import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { DashboardStats } from '@/types/types';

// Query keys factory for consistent query key generation
export const dashboardKeys = {
  all: ['dashboard'] as const,
  stats: () => [...dashboardKeys.all, 'stats'] as const,
};

// Fetch dashboard statistics
export const useDashboard = () => {
  return useQuery<DashboardStats>({
    queryKey: dashboardKeys.stats(),
    queryFn: async () => {
      const data = await api.get('/dashboard');
      return data as DashboardStats;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes - dashboard data changes frequently
  });
};
