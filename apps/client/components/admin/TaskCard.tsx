import React from 'react';
import { Card, Avatar, Tag, Badge, Tooltip, Space, Button } from 'antd';
import { ClockCircleOutlined, EditOutlined, CommentOutlined, DeleteOutlined, UserOutlined, EyeOutlined } from '@ant-design/icons';
import { Task, User } from '@/types/types';
import dayjs from 'dayjs';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onComment?: (task: Task) => void;
  onTimeLog?: (task: Task) => void;
  onView?: (task: Task) => void;
  canDelete?: boolean;
  isDragging?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onComment,
  onTimeLog,
  onView,
  canDelete,
  isDragging = false,
}) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";
  
  const priorityColors: Record<'High' | 'Medium' | 'Low', string> = {
    High: 'red',
    Medium: 'orange',
    Low: 'green',
  };

  const assignedUser = typeof task.assignedTo === 'object' ? task.assignedTo : null;
  const daysUntilDue = dayjs(task.dueDate).diff(dayjs(), 'day');
  const isOverdue = daysUntilDue < 0;
  const isDueSoon = daysUntilDue >= 0 && daysUntilDue <= 3;

  return (
    <Card
      size="small"
      className={`mb-3 hover:shadow-md transition-all duration-200 ${isDragging ? 'opacity-50 rotate-2' : ''}`}
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex justify-between items-start gap-2">
          <h4 className="font-semibold text-sm flex-1 line-clamp-2">{task.name}</h4>
          <Badge color={priorityColors[task.priority]} />
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-gray-500 line-clamp-2">{task.description}</p>
        )}

        {/* Due Date */}
        <div className="flex items-center gap-1 text-xs">
          <ClockCircleOutlined className={isOverdue ? 'text-red-500' : isDueSoon ? 'text-orange-500' : 'text-gray-400'} />
          <span className={isOverdue ? 'text-red-500 font-medium' : isDueSoon ? 'text-orange-500' : 'text-gray-500'}>
            {dayjs(task.dueDate).format('MMM DD, YYYY')}
            {isOverdue && ' (Overdue)'}
            {isDueSoon && !isOverdue && ` (${daysUntilDue}d left)`}
          </span>
        </div>

        {/* Team & Assigned User */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {assignedUser && (
              <Tooltip title={assignedUser.name}>
                <Avatar
                  size="small"
                  src={assignedUser.profilePicture ? `${baseUrl}/${assignedUser.profilePicture.replace(/\\/g, "/")}` : undefined}
                  icon={!assignedUser.profilePicture && <UserOutlined />}
                />
              </Tooltip>
            )}
            {task.team && task.team.length > 0 && (
              <Avatar.Group max={{ count: 2 }} size="small">
                {task.team.map((member) => (
                  <Tooltip key={member._id} title={member.name}>
                    <Avatar
                      src={member.profilePicture ? `${baseUrl}/${member.profilePicture.replace(/\\/g, "/")}` : undefined}
                      icon={!member.profilePicture && <UserOutlined />}
                    />
                  </Tooltip>
                ))}
              </Avatar.Group>
            )}
          </div>

          {/* Time Logs Info */}
          {task.timeLogs && task.timeLogs.length > 0 && (
            <Tag color="blue" className="text-xs">
              {task.timeLogs.reduce((sum, log) => sum + log.hours, 0).toFixed(1)}h
            </Tag>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-1 pt-2 border-t">
          {onView && (
            <Tooltip title="View Details">
              <Button
                size="small"
                type="text"
                icon={<EyeOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  onView(task);
                }}
                className="flex-1"
              />
            </Tooltip>
          )}
          <Tooltip title="Time Logs">
            <Button
              size="small"
              type="text"
              icon={<ClockCircleOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onTimeLog?.(task);
              }}
            />
          </Tooltip>
          <Tooltip title="Comments">
            <Button
              size="small"
              icon={<CommentOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onComment?.(task);
              }}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.(task);
              }}
            />
          </Tooltip>
          {canDelete && (
            <Tooltip title="Delete">
              <Button
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(task._id);
                }}
              />
            </Tooltip>
          )}
        </div>
      </div>
    </Card>
  );
};

export default TaskCard;
