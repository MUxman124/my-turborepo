import React from 'react';
import { Card, Typography } from 'antd';
import {
  CheckCircleOutlined,
  SyncOutlined,
  ClockCircleOutlined,
  FlagOutlined
} from '@ant-design/icons';
import { Task } from '@/types/types';

const { Text } = Typography;

interface ProjectTasksBreakdownProps {
  tasks: Task[];
}

const ProjectTasksBreakdown: React.FC<ProjectTasksBreakdownProps> = ({ tasks }) => {
  const completedTasks = tasks.filter(task => task.status === 'done').length;
  const inProgressTasks = tasks.filter(task => task.status === 'in_progress').length;
  const todoTasks = tasks.filter(task => task.status === 'todo' || task.status === 'backlog').length;

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <FlagOutlined className="text-purple-500" />
          <Text strong className="text-base">Tasks Breakdown</Text>
        </div>
      }
      className="shadow-sm"
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <Text type="secondary" className="text-sm">Completed</Text>
              <div className="text-3xl font-bold text-green-600">
                {completedTasks}
              </div>
            </div>
            <CheckCircleOutlined className="text-4xl text-green-500" />
          </div>
        </div>

        <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <Text type="secondary" className="text-sm">In Progress</Text>
              <div className="text-3xl font-bold text-blue-600">
                {inProgressTasks}
              </div>
            </div>
            <SyncOutlined spin className="text-4xl text-blue-500" />
          </div>
        </div>

        <div className="p-4 rounded-lg bg-gradient-to-br from-gray-50 to-slate-50 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <Text type="secondary" className="text-sm">To Do</Text>
              <div className="text-3xl font-bold text-gray-600">
                {todoTasks}
              </div>
            </div>
            <ClockCircleOutlined className="text-4xl text-gray-500" />
          </div>
        </div>

        <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <Text type="secondary" className="text-sm">Total Tasks</Text>
              <div className="text-3xl font-bold text-purple-600">
                {tasks.length}
              </div>
            </div>
            <FlagOutlined className="text-4xl text-purple-500" />
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ProjectTasksBreakdown;
