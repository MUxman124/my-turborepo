import React from 'react';
import { Table, Switch, Avatar, Tooltip, Button, Popconfirm, Tag } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  UserOutlined
} from '@ant-design/icons';

import type { UserRole } from '@/types/types';

interface UserData {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  profilePicture?: string;
  department?: string;
  jobTitle?: string;
}

interface UserTableProps {
  users: UserData[];
  loading: boolean;
  baseUrl: string;
  onStatusToggle: (id: string, checked: boolean) => void;
  onEdit: (user: UserData) => void;
  onDelete: (id: string) => void;
}

const UserTable: React.FC<UserTableProps> = ({
  users,
  loading,
  baseUrl,
  onStatusToggle,
  onEdit,
  onDelete,
}) => {
  const roleConfig: Record<UserRole, { color: string; label: string }> = {
    admin: { color: 'red', label: 'Admin' },
    project_manager: { color: 'blue', label: 'Project Manager' },
    team_lead: { color: 'purple', label: 'Team Lead' },
    developer: { color: 'green', label: 'Developer' },
    tester: { color: 'orange', label: 'Tester' },
  };

  const columns = [
    {
      title: <span className="text-sm font-semibold text-gray-700">User</span>,
      dataIndex: "name",
      key: "name",
      width: '25%',
      render: (name: string, record: UserData) => (
        <div className="flex items-center gap-3">
          <Avatar
            size={40}
            src={record.profilePicture ? `${baseUrl}/${record.profilePicture.replace(/\\/g, "/")}` : undefined}
            icon={!record.profilePicture && <UserOutlined />}
            className="border-2 border-gray-200"
          />
          <div className="space-y-0.5">
            <div className="font-medium text-gray-900 text-sm">
              {name}
            </div>
            <div className="text-xs text-gray-500">
              {record.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Role</span>,
      dataIndex: "role",
      key: "role",
      width: '15%',
      render: (role: UserData['role']) => {
        const config = roleConfig[role];
        return (
          <Tag color={config.color} className="font-medium">
            {config.label}
          </Tag>
        );
      },
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Department</span>,
      dataIndex: "department",
      key: "department",
      width: '20%',
      render: (department: string) => (
        <span className="text-sm text-gray-700">
          {department || '-'}
        </span>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Job Title</span>,
      dataIndex: "jobTitle",
      key: "jobTitle",
      width: '20%',
      render: (jobTitle: string) => (
        <span className="text-sm text-gray-700">
          {jobTitle || '-'}
        </span>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Status</span>,
      dataIndex: "isActive",
      key: "isActive",
      width: '15%',
      render: (isActive: boolean, record: UserData) => (
        <Switch
          checkedChildren="Active"
          unCheckedChildren="Inactive"
          checked={isActive}
          onChange={(checked) => onStatusToggle(record._id, checked)}
        />
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Actions</span>,
      key: "actions",
      width: '15%',
      render: (_: any, record: UserData) => (
        <div className="flex items-center gap-1">
          <Tooltip title="Edit User">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
              className="text-green-600 hover:text-green-800"
            />
          </Tooltip>
          <Popconfirm
            title="Are you sure you want to delete this user?"
            onConfirm={() => onDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete User">
              <Button
                size="small"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <Table
        columns={columns}
        dataSource={users}
        loading={loading}
        rowKey="_id"
        size="middle"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`,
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

export default UserTable;
