import React from 'react';
import { Card, Tag, Typography } from 'antd';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  StopOutlined
} from '@ant-design/icons';

const { Text } = Typography;

interface ProjectStatusBannerProps {
  status: string;
  category: string;
  daysRemaining: number;
  projectDuration: number;
}

const ProjectStatusBanner: React.FC<ProjectStatusBannerProps> = ({
  status,
  category,
  daysRemaining,
  projectDuration,
}) => {
  const getStatusConfig = (status: string) => {
    const configs: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
      'planning': { color: 'default', icon: <ClockCircleOutlined />, label: 'Planning' },
      'active': { color: 'processing', icon: <SyncOutlined spin />, label: 'Active' },
      'completed': { color: 'success', icon: <CheckCircleOutlined />, label: 'Completed' },
      'on_hold': { color: 'warning', icon: <StopOutlined />, label: 'On Hold' },
      'cancelled': { color: 'error', icon: <StopOutlined />, label: 'Cancelled' }
    };
    return configs[status] || configs['planning'];
  };

  const statusConfig = getStatusConfig(status);

  return (
    <Card
      className="shadow-sm"
      style={{
        background: status === 'completed'
          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          : status === 'active'
            ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
            : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        border: 'none'
      }}
    >
      <div className="flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{statusConfig.icon}</div>
          <div>
            <Text className="text-white text-lg font-semibold">{statusConfig.label}</Text>
            <div className="text-white/80 text-sm">
              {status === 'completed'
                ? 'Project successfully completed!'
                : status === 'active'
                  ? `${daysRemaining} days remaining`
                  : `${projectDuration} days duration`
              }
            </div>
          </div>
        </div>
        <Tag color={statusConfig.color} className="!text-base !px-4 !py-1">
          {category}
        </Tag>
      </div>
    </Card>
  );
};

export default ProjectStatusBanner;
