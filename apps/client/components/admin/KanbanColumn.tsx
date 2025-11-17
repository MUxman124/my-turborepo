import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus } from '@/types/types';
import KanbanTaskCard from './KanbanTaskCard';
import { Badge } from 'antd';

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onComment: (task: Task) => void;
  onTimeLog: (task: Task) => void;
  onView?: (task: Task) => void;
  canDelete: boolean;
  canUpdateTask: (task: Task) => boolean;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  title,
  tasks,
  color,
  onEdit,
  onDelete,
  onComment,
  onTimeLog,
  onView,
  canDelete,
  canUpdateTask,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  const taskIds = tasks.map(task => task._id);

  return (
    <div className="flex-1 min-w-[280px] max-w-[350px]">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-700">{title}</h3>
          <Badge 
            count={tasks.length} 
            style={{ backgroundColor: color }}
            showZero
          />
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`bg-gray-50 rounded-lg p-3 min-h-[calc(100vh-240px)] transition-all duration-200 ${
          isOver ? 'bg-blue-50 ring-2 ring-blue-300' : ''
        }`}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="text-center text-gray-400 py-8 text-sm">
              No tasks
            </div>
          ) : (
            tasks.map((task) => (
              <KanbanTaskCard
                key={task._id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
                onComment={onComment}
                onTimeLog={onTimeLog}
                onView={onView}
                canDelete={canDelete}
                canUpdate={canUpdateTask(task)}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
};

export default KanbanColumn;
