import { Task, TaskStatus } from '@/types/types';

// Map old status values to new workflow statuses
const STATUS_MIGRATION_MAP: Record<string, TaskStatus> = {
  'not_started': 'todo',
  'in_progress': 'in_progress',
  'completed': 'done',
  'on_hold': 'backlog',
  // New statuses map to themselves
  'backlog': 'backlog',
  'todo': 'todo',
  'in_review': 'in_review',
  'testing': 'testing',
  'ready_for_deployment': 'ready_for_deployment',
  'done': 'done',
};

export const migrateTaskStatus = (status: string): TaskStatus => {
  return STATUS_MIGRATION_MAP[status] || 'todo';
};

export const migrateTask = (task: Task): Task => {
  return {
    ...task,
    status: migrateTaskStatus(task.status),
  };
};

export const migrateTasks = (tasks: Task[]): Task[] => {
  return tasks.map(migrateTask);
};
