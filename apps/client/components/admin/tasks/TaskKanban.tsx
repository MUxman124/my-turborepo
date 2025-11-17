import React from 'react';
import KanbanBoard from '../KanbanBoard';
import type { Task, TaskStatus } from '@/types/types';

interface TaskKanbanProps {
  tasks: Task[];
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onComment: (task: Task) => void;
  onTimeLog: (task: Task) => void;
  onView?: (task: Task) => void;
  canDelete: boolean;
  canUpdateTask: (task: Task) => boolean;
}

const TaskKanban: React.FC<TaskKanbanProps> = ({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
  onComment,
  onTimeLog,
  onView,
  canDelete,
  canUpdateTask,
}) => {
  return (
    <KanbanBoard
      tasks={tasks}
      onStatusChange={onStatusChange}
      onEdit={onEdit}
      onDelete={onDelete}
      onComment={onComment}
      onTimeLog={onTimeLog}
      onView={onView}
      canDelete={canDelete}
      canUpdateTask={canUpdateTask}
    />
  );
};

export default TaskKanban;
