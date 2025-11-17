import React from 'react';
import { Table, Tag, Avatar, Space } from 'antd';
import { ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { User, TimeLog } from '@/types/types';

interface TimeLogWithTask extends TimeLog {
  taskName: string;
  projectName?: string;
}

interface TimeSheetTableProps {
  timeLogs: TimeLogWithTask[];
  loading: boolean;
  baseUrl: string;
}

const TimeSheetTable: React.FC<TimeSheetTableProps> = ({
  timeLogs,
  loading,
  baseUrl,
}) => {
  const columns = [
    {
      title: <span className="text-sm font-semibold text-gray-700">Date</span>,
      dataIndex: 'date',
      key: 'date',
      width: '12%',
      render: (date: string) => (
        <div className="space-y-0.5">
          <div className="font-medium text-gray-900 text-sm">
            {dayjs(date).format('MMM DD, YYYY')}
          </div>
          <div className="text-xs text-gray-500">
            {dayjs(date).format('dddd')}
          </div>
        </div>
      ),
      sorter: (a: TimeLogWithTask, b: TimeLogWithTask) => 
        dayjs(a.date).valueOf() - dayjs(b.date).valueOf(),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">User</span>,
      dataIndex: 'user',
      key: 'user',
      width: '18%',
      render: (user: User | string) => {
        const userData = typeof user === 'object' ? user : null;
        return userData ? (
          <div className="flex items-center gap-2">
            <Avatar
              size="small"
              src={userData.profilePicture ? `${baseUrl}/${userData.profilePicture.replace(/\\/g, "/")}` : undefined}
              icon={!userData.profilePicture && <UserOutlined />}
              className="border border-gray-200"
            />
            <span className="text-sm text-gray-700 font-medium">{userData.name}</span>
          </div>
        ) : (
          <span className="text-gray-400 text-sm">Unknown</span>
        );
      },
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Task</span>,
      dataIndex: 'taskName',
      key: 'taskName',
      width: '25%',
      render: (taskName: string, record: TimeLogWithTask) => (
        <div className="space-y-0.5">
          <div className="font-medium text-gray-900 text-sm line-clamp-1">
            {taskName}
          </div>
          {record.projectName && (
            <div className="text-xs text-gray-500 line-clamp-1">
              {record.projectName}
            </div>
          )}
        </div>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Description</span>,
      dataIndex: 'description',
      key: 'description',
      width: '30%',
      render: (description: string) => (
        <span className="text-sm text-gray-700 line-clamp-2">
          {description}
        </span>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Duration</span>,
      dataIndex: 'hours',
      key: 'hours',
      width: '15%',
      render: (hours: number) => {
        const wholeHours = Math.floor(hours);
        const minutes = Math.round((hours - wholeHours) * 60);
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border bg-blue-50 text-blue-700 border-blue-200">
            <ClockCircleOutlined className="text-xs" />
            <span>
              {wholeHours > 0 && `${wholeHours}h `}
              {minutes > 0 && `${minutes}m`}
              {wholeHours === 0 && minutes === 0 && `${hours.toFixed(2)}h`}
            </span>
          </div>
        );
      },
      sorter: (a: TimeLogWithTask, b: TimeLogWithTask) => a.hours - b.hours,
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <Table
        columns={columns}
        dataSource={timeLogs}
        loading={loading}
        rowKey={(record) => `${record._id}-${record.date}`}
        size="middle"
        pagination={{
          pageSize: 20,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} entries`,
          pageSizeOptions: ['10', '20', '50', '100'],
          className: "px-4 py-3"
        }}
        rowClassName={(record, index) =>
          index % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/30 hover:bg-gray-50'
        }
        className="[&_.ant-table-thead>tr>th]:bg-gradient-to-r [&_.ant-table-thead>tr>th]:from-gray-50 [&_.ant-table-thead>tr>th]:to-gray-100 [&_.ant-table-thead>tr>th]:border-b-2 [&_.ant-table-thead>tr>th]:border-gray-200 [&_.ant-table-thead>tr>th]:font-semibold [&_.ant-table-thead>tr>th]:text-gray-700 [&_.ant-table-tbody>tr>td]:border-b [&_.ant-table-tbody>tr>td]:border-gray-100"
        scroll={{ x: 1000 }}
      />
    </div>
  );
};

export default TimeSheetTable;
