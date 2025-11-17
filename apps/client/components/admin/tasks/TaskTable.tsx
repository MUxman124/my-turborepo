import React from 'react';
import { Table, Select, Avatar, Badge, Tooltip, Button } from 'antd';
import {
  ClockCircleOutlined,
  CommentOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  EyeOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Task, User, TaskStatus } from '@/types/types';
import { useQueryClient } from '@tanstack/react-query';
import { taskKeys } from '@/hooks/queries/useTasks';
import { commentKeys } from '@/hooks/queries/useComments';
import api from '@/lib/api';

const { Option } = Select;

interface TaskTableProps {
  tasks: Task[];
  loading: boolean;
  baseUrl: string;
  canUpdateSpecificTask: (task: Task) => boolean;
  canDeleteTask: () => boolean;
  onStatusChange: (taskId: string | undefined, newStatus: Task['status']) => void;
  onTimeLogClick: (task: Task) => void;
  onCommentClick: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onViewTask?: (task: Task) => void;
}

const TaskTable: React.FC<TaskTableProps> = ({
  tasks,
  loading,
  baseUrl,
  canUpdateSpecificTask,
  canDeleteTask,
  onStatusChange,
  onTimeLogClick,
  onCommentClick,
  onEditTask,
  onDeleteTask,
  onViewTask,
}) => {
  const queryClient = useQueryClient();

  // Prefetch task details and comments on hover
  const handleRowHover = (task: Task) => {
    // Prefetch task details
    queryClient.prefetchQuery({
      queryKey: taskKeys.detail(task._id),
      queryFn: async () => {
        const { data } = await api.get(`/tasks/${task._id}`);
        return data;
      },
      staleTime: 1000 * 60 * 5, // 5 minutes
    });

    // Prefetch task comments
    queryClient.prefetchQuery({
      queryKey: commentKeys.task(task._id),
      queryFn: async () => {
        const { data } = await api.get(`/comments/task/${task._id}`);
        return data.comments || [];
      },
      staleTime: 1000 * 60 * 5, // 5 minutes
    });
  };

  const columns = [
    {
      title: <span className="text-sm font-semibold text-gray-700">Task</span>,
      dataIndex: "name",
      key: "name",
      width: '25%',
      render: (name: string, record: Task) => (
        <div className="space-y-1">
          <div className="font-medium text-gray-900 text-sm leading-tight line-clamp-2">
            {name}
          </div>
          {record.description && (
            <div className="text-xs text-gray-500 line-clamp-1">
              {record.description}
            </div>
          )}
        </div>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Assignee</span>,
      dataIndex: "assignedTo",
      key: "assignedTo",
      width: '15%',
      render: (assignedTo: any) => {
        const user = typeof assignedTo === 'object' ? assignedTo : null;
        return user ? (
          <div className="flex items-center gap-2">
            <Avatar
              size="small"
              src={user.profilePicture ? `${baseUrl}/${user.profilePicture.replace(/\\/g, "/")}` : undefined}
              icon={!user.profilePicture && <UserOutlined />}
              className="border border-gray-200"
            />
            <span className="text-sm text-gray-700 font-medium">{user.name}</span>
          </div>
        ) : (
          <span className="text-gray-400 text-sm">Unassigned</span>
        );
      },
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Status</span>,
      dataIndex: "status",
      key: "status",
      width: '15%',
      render: (status: Task['status'], record: Task) => (
        <Select
          value={status}
          onChange={(newStatus) => {
            if (canUpdateSpecificTask(record)) {
              onStatusChange(record._id, newStatus as Task['status']);
            }
          }}
          size="small"
          className="min-w-[120px]"
          dropdownStyle={{ minWidth: '140px' }}
          options={[
            { value: 'backlog', label: 'Backlog' },
            { value: 'todo', label: 'To Do' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'in_review', label: 'In Review' },
            { value: 'testing', label: 'Testing / QA' },
            { value: 'ready_for_deployment', label: 'Ready for Deployment' },
            { value: 'done', label: 'Done' },
          ]}
        />
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Priority</span>,
      dataIndex: 'priority',
      key: 'priority',
      width: '10%',
      render: (priority: 'High' | 'Medium' | 'Low' | 'Critical') => {
        const priorityConfig = {
          Critical: { color: 'red', bgColor: 'bg-red-50', textColor: 'text-red-700', borderColor: 'border-red-200' },
          High: { color: 'orange', bgColor: 'bg-orange-50', textColor: 'text-orange-700', borderColor: 'border-orange-200' },
          Medium: { color: 'blue', bgColor: 'bg-blue-50', textColor: 'text-blue-700', borderColor: 'border-blue-200' },
          Low: { color: 'gray', bgColor: 'bg-gray-50', textColor: 'text-gray-700', borderColor: 'border-gray-200' },
        };
        const config = priorityConfig[priority];
        return (
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${config.bgColor} ${config.textColor} ${config.borderColor}`}>
            {priority}
          </div>
        );
      },
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Due Date</span>,
      dataIndex: "dueDate",
      key: "dueDate",
      width: '15%',
      render: (dueDate: string) => {
        const date = new Date(dueDate);
        const today = new Date();
        const diffTime = date.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const isOverdue = diffDays < 0;
        const isDueSoon = diffDays >= 0 && diffDays <= 3;

        let dateClass = "text-gray-600";
        if (isOverdue) dateClass = "text-red-600 font-medium";
        else if (isDueSoon) dateClass = "text-orange-600 font-medium";

        return (
          <div className={`text-sm ${dateClass}`}>
            <div>{date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
            {isOverdue && <div className="text-xs">Overdue</div>}
            {isDueSoon && !isOverdue && <div className="text-xs">{diffDays}d left</div>}
          </div>
        );
      },
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Team</span>,
      dataIndex: "team",
      key: "team",
      width: '15%',
      render: (team: User[]) => (
        <div className="flex items-center">
          {team && team.length > 0 ? (
            <Avatar.Group max={{ count: 3 }} size="small">
              {team.map((member) => (
                <Tooltip key={member._id} title={member.name}>
                  <Avatar
                    src={member.profilePicture ? `${baseUrl}/${member.profilePicture.replace(/\\/g, "/")}` : undefined}
                    icon={!member.profilePicture && <UserOutlined />}
                    className="border border-gray-200"
                  />
                </Tooltip>
              ))}
            </Avatar.Group>
          ) : (
            <span className="text-gray-400 text-sm">-</span>
          )}
        </div>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Actions</span>,
      key: "actions",
      width: '15%',
      render: (_: any, record: Task) => (
        <div className="flex items-center gap-1">
          {onViewTask && (
            <Tooltip title="View Details">
              <Button
                size="small"
                icon={<EyeOutlined />}
                onClick={() => onViewTask(record)}
                className="text-purple-600 hover:text-purple-800"
              />
            </Tooltip>
          )}
          <Tooltip title="Time Logs">
            <Button
              size="small"
              icon={<ClockCircleOutlined />}
              onClick={() => onTimeLogClick(record)}
              className="text-blue-600 hover:text-blue-800"
            />
          </Tooltip>
          <Tooltip title="Comments">
            <Button
              size="small"
              icon={<CommentOutlined />}
              onClick={() => onCommentClick(record)}
              className="text-gray-600 hover:text-gray-800"
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEditTask(record)}
              className="text-green-600 hover:text-green-800"
            />
          </Tooltip>
          {canDeleteTask() && (
            <Tooltip title="Delete">
              <Button
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => onDeleteTask(record._id)}
              />
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <Table
        columns={columns}
        dataSource={tasks}
        loading={loading}
        rowKey="_id"
        size="middle"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} tasks`,
          className: "px-4 py-3"
        }}
        rowClassName={(record, index) =>
          index % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/30 hover:bg-gray-50'
        }
        onRow={(record) => ({
          onMouseEnter: () => handleRowHover(record),
        })}
        className="[&_.ant-table-thead>tr>th]:bg-gradient-to-r [&_.ant-table-thead>tr>th]:from-gray-50 [&_.ant-table-thead>tr>th]:to-gray-100 [&_.ant-table-thead>tr>th]:border-b-2 [&_.ant-table-thead>tr>th]:border-gray-200 [&_.ant-table-thead>tr>th]:font-semibold [&_.ant-table-thead>tr>th]:text-gray-700 [&_.ant-table-tbody>tr>td]:border-b [&_.ant-table-tbody>tr>td]:border-gray-100"
        scroll={{ x: 1200 }}
      />
    </div>
  );
};

export default TaskTable;
