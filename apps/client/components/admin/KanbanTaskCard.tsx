import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '@/types/types';
import TaskCard from './TaskCard';

interface KanbanTaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onComment: (task: Task) => void;
  onTimeLog: (task: Task) => void;
  onView?: (task: Task) => void;
  canDelete: boolean;
  canUpdate: boolean;
}

const KanbanTaskCard: React.FC<KanbanTaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onComment,
  onTimeLog,
  onView,
  canDelete,
  canUpdate,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: task._id,
    disabled: !canUpdate,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: canUpdate ? 1 : 0.7,
    cursor: canUpdate ? 'grab' : 'not-allowed',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...(canUpdate ? listeners : {})}
    >
      <TaskCard
        task={task}
        onEdit={onEdit}
        onDelete={onDelete}
        onComment={onComment}
        onTimeLog={onTimeLog}
        onView={onView}
        canDelete={canDelete}
        isDragging={isDragging}
      />
    </div>
  );
};

export default KanbanTaskCard;
