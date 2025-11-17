import React, { useState } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { Task, TaskStatus } from '@/types/types';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';
import { toast } from 'react-toastify';

interface KanbanBoardProps {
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

const COLUMNS: { status: TaskStatus; title: string; color: string }[] = [
  { status: 'todo', title: 'To Do', color: '#d9d9d9' },
  { status: 'in_progress', title: 'In Progress', color: '#1890ff' },
  { status: 'in_review', title: 'In Review', color: '#722ed1' },
  { status: 'testing', title: 'Testing / QA', color: '#fa8c16' },
  { status: 'ready_for_deployment', title: 'Ready for Deployment', color: '#13c2c2' },
  { status: 'done', title: 'Done', color: '#52c41a' },
  { status: 'backlog', title: 'Backlog', color: '#8c8c8c' },
];

const KanbanBoard: React.FC<KanbanBoardProps> = ({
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
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find(t => t._id === active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveTask(null);
      return;
    }

    const taskId = active.id as string;
    const task = tasks.find(t => t._id === taskId);
    
    if (!task) {
      setActiveTask(null);
      return;
    }

    // Check if user has permission to update this task
    if (!canUpdateTask(task)) {
      toast.error("You don't have permission to update this task");
      setActiveTask(null);
      return;
    }

    const newStatus = over.id as TaskStatus;
    
    if (COLUMNS.find(col => col.status === newStatus) && task.status !== newStatus) {
      onStatusChange(taskId, newStatus);
    }

    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map(({ status, title, color }) => (
          <KanbanColumn
            key={status}
            status={status}
            title={title}
            color={color}
            tasks={getTasksByStatus(status)}
            onEdit={onEdit}
            onDelete={onDelete}
            onComment={onComment}
            onTimeLog={onTimeLog}
            onView={onView}
            canDelete={canDelete}
            canUpdateTask={canUpdateTask}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="rotate-3 opacity-80">
            <TaskCard
              task={activeTask}
              isDragging
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default KanbanBoard;
