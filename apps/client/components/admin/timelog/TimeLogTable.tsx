import React from 'react';
import { Table, Tag, Avatar, Space, Button, Popconfirm } from 'antd';
import { DeleteOutlined, ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import { TimeLog, User } from '@/types/types';
import dayjs from 'dayjs';

interface TimeLogTableProps {
  timeLogs: TimeLog[];
  loading: boolean;
  baseUrl: string;
  currentUserId?: string;
  currentUserRole?: string;
  onDelete: (timeLogId: string) => void;
}

const TimeLogTable: React.FC<TimeLogTableProps> = ({
  timeLogs,
  loading,
  baseUrl,
  currentUserId,
  currentUserRole,
  onDelete,
}) => {
  const columns = [
    {
      title: 'User',
      dataIndex: 'user',
      key: 'user',
      render: (user: User | string) => {
        const userData = typeof user === 'object' ? user : null;
        return (
          <Space>
            <Avatar
              size="small"
              src={userData?.profilePicture ? `${baseUrl}/${userData.profilePicture.replace(/\\/g, "/")}` : undefined}
              icon={!userData?.profilePicture && <UserOutlined />}
            />
            <span>{userData?.name || 'Unknown'}</span>
          </Space>
        );
      },
    },
    {
      title: 'Duration',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => {
        const wholeHours = Math.floor(hours);
        const minutes = Math.round((hours - wholeHours) * 60);
        return (
          <Tag color="blue" icon={<ClockCircleOutlined />}>
            {wholeHours > 0 && `${wholeHours}h `}
            {minutes > 0 && `${minutes}m`}
            {wholeHours === 0 && minutes === 0 && `${hours}h`}
          </Tag>
        );
      },
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Date & Time',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => (
        <div>
          <div>{dayjs(date).format('MMM DD, YYYY')}</div>
          <div className="text-xs text-gray-500">{dayjs(date).format('h:mm A')}</div>
        </div>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: TimeLog) => {
        const logUser = typeof record.user === 'object' ? record.user : null;
        const canDelete = currentUserRole === 'admin' || logUser?._id === currentUserId;
        
        return canDelete ? (
          <Popconfirm
            title="Delete this time log?"
            onConfirm={() => onDelete(record._id!)}
            okText="Yes"
            cancelText="No"
          >
            <Button danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        ) : null;
      },
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={timeLogs}
      rowKey={(record) => record._id || record.date}
      loading={loading}
      pagination={{ pageSize: 5 }}
      size="small"
    />
  );
};

export default TimeLogTable;
