import React from 'react';
import { Card, Statistic, Progress } from 'antd';
import {
  TrophyOutlined,
  FlagOutlined,
  TeamOutlined,
  CalendarOutlined
} from '@ant-design/icons';

interface ProjectMetricsProps {
  progress: number;
  totalTasks: number;
  teamSize: number;
  daysRemaining: number;
}

const ProjectMetrics: React.FC<ProjectMetricsProps> = ({
  progress,
  totalTasks,
  teamSize,
  daysRemaining,
}) => {
  return (
    <div className="grid grid-cols-4 gap-4">
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <Statistic
          title="Progress"
          value={progress}
          suffix="%"
          prefix={<TrophyOutlined className="text-blue-500" />}
          valueStyle={{ color: progress === 100 ? '#52c41a' : '#1890ff' }}
        />
        <Progress
          percent={progress}
          showInfo={false}
          strokeColor={{
            '0%': '#108ee9',
            '100%': '#87d068',
          }}
          className="mt-2"
        />
      </Card>

      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <Statistic
          title="Total Tasks"
          value={totalTasks}
          prefix={<FlagOutlined className="text-purple-500" />}
        />
      </Card>

      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <Statistic
          title="Team Size"
          value={teamSize}
          prefix={<TeamOutlined className="text-green-500" />}
        />
      </Card>

      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <Statistic
          title={daysRemaining >= 0 ? "Days Left" : "Overdue"}
          value={Math.abs(daysRemaining)}
          prefix={<CalendarOutlined className={daysRemaining >= 0 ? "text-orange-500" : "text-red-500"} />}
          valueStyle={{ color: daysRemaining >= 0 ? '#fa8c16' : '#f5222d' }}
        />
      </Card>
    </div>
  );
};

export default ProjectMetrics;
