import React from 'react';
import { Card, Timeline, Tag, Typography } from 'antd';
import {
  CheckCircleOutlined,
  RocketOutlined,
  SyncOutlined,
  FlagOutlined,
  TrophyOutlined,
  CalendarOutlined
} from '@ant-design/icons';

const { Text } = Typography;

interface ProjectTimelineProps {
  createdAt: string;
  startDate: string;
  updatedAt: string;
  endDate: string;
  status: string;
  daysRemaining: number;
}

const ProjectTimeline: React.FC<ProjectTimelineProps> = ({
  createdAt,
  startDate,
  updatedAt,
  endDate,
  status,
  daysRemaining,
}) => {
  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <CalendarOutlined className="text-orange-500" />
          <Text strong className="text-base">Project Timeline</Text>
        </div>
      }
      className="shadow-sm"
    >
      <Timeline
        items={[
          {
            color: 'green',
            dot: <CheckCircleOutlined className="text-lg" />,
            children: (
              <div>
                <Text strong>Project Created</Text>
                <div className="text-gray-500 text-sm">
                  {new Date(createdAt).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            )
          },
          {
            color: 'blue',
            dot: <RocketOutlined className="text-lg" />,
            children: (
              <div>
                <Text strong>Project Started</Text>
                <div className="text-gray-500 text-sm">
                  {new Date(startDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>
            )
          },
          {
            color: 'orange',
            dot: <SyncOutlined className="text-lg" />,
            children: (
              <div>
                <Text strong>Last Updated</Text>
                <div className="text-gray-500 text-sm">
                  {new Date(updatedAt).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            )
          },
          {
            color: status === 'completed' ? 'green' : daysRemaining < 0 ? 'red' : 'purple',
            dot: status === 'completed'
              ? <TrophyOutlined className="text-lg" />
              : <FlagOutlined className="text-lg" />,
            children: (
              <div>
                <Text strong>
                  {status === 'completed' ? 'Completed' : 'Expected Completion'}
                </Text>
                <div className="text-gray-500 text-sm">
                  {new Date(endDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
                {daysRemaining < 0 && status !== 'completed' && (
                  <Tag color="error" className="mt-1">Overdue by {Math.abs(daysRemaining)} days</Tag>
                )}
              </div>
            )
          },
        ]}
      />
    </Card>
  );
};

export default ProjectTimeline;
