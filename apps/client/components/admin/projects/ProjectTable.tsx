import React from 'react';
import { Table, Avatar, Tag, Tooltip, Button, Popconfirm } from 'antd';
import {
  EditOutlined,
  EyeOutlined,
  DeleteOutlined,
  UserOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import type { User, Project } from '@/types/types';
import { useQueryClient } from '@tanstack/react-query';
import { taskKeys } from '@/hooks/queries/useTasks';
import api from '@/lib/api';

interface ProjectTableProps {
  projects: Project[];
  loading: boolean;
  baseUrl: string;
  canUpdateProject: boolean;
  canDeleteProject: boolean;
  onEdit: (project: Project) => void;
  onView: (project: Project) => void;
  onDelete: (id: string) => void;
}

const ProjectTable: React.FC<ProjectTableProps> = ({
  projects,
  loading,
  baseUrl,
  canUpdateProject,
  canDeleteProject,
  onEdit,
  onView,
  onDelete,
}) => {
  const queryClient = useQueryClient();

  // Prefetch project tasks on hover
  const handleRowHover = (project: Project) => {
    queryClient.prefetchQuery({
      queryKey: taskKeys.byProject(project._id),
      queryFn: async () => {
        const { data } = await api.get(`/tasks/project/${project._id}`);
        return data.tasks || [];
      },
      staleTime: 1000 * 60 * 5, // 5 minutes
    });
  };

  const statusConfig: Record<string, { color: string; label: string; bgColor: string; textColor: string; borderColor: string }> = {
    backlog: { color: 'default', label: 'Backlog', bgColor: 'bg-gray-50', textColor: 'text-gray-700', borderColor: 'border-gray-200' },
    todo: { color: 'default', label: 'To Do', bgColor: 'bg-slate-50', textColor: 'text-slate-700', borderColor: 'border-slate-200' },
    in_progress: { color: 'processing', label: 'In Progress', bgColor: 'bg-blue-50', textColor: 'text-blue-700', borderColor: 'border-blue-200' },
    in_review: { color: 'warning', label: 'In Review', bgColor: 'bg-purple-50', textColor: 'text-purple-700', borderColor: 'border-purple-200' },
    testing: { color: 'warning', label: 'Testing', bgColor: 'bg-orange-50', textColor: 'text-orange-700', borderColor: 'border-orange-200' },
    ready_for_deployment: { color: 'processing', label: 'Ready for Deployment', bgColor: 'bg-cyan-50', textColor: 'text-cyan-700', borderColor: 'border-cyan-200' },
    done: { color: 'success', label: 'Done', bgColor: 'bg-green-50', textColor: 'text-green-700', borderColor: 'border-green-200' },
  };

  const columns = [
    {
      title: <span className="text-sm font-semibold text-gray-700">Project</span>,
      dataIndex: "name",
      key: "name",
      width: '25%',
      render: (name: string, record: Project) => (
        <div className="space-y-1">
          <Link 
            href={`/admin/projects/${record._id}/tasks`}
            className="font-medium text-blue-600 hover:text-blue-800 text-sm leading-tight line-clamp-2"
          >
            {name}
          </Link>
          {record.description && (
            <div 
              className="text-xs text-gray-500 line-clamp-1"
              dangerouslySetInnerHTML={{ 
                __html: record.description.replace(/<[^>]*>/g, ' ').trim() 
              }}
            />
          )}
        </div>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Project Manager</span>,
      dataIndex: "project_manager",
      key: "project_manager",
      width: '15%',
      render: (project_manager: User) => {
        return project_manager ? (
          <div className="flex items-center gap-2">
            <Avatar
              size="small"
              src={project_manager.profilePicture ? `${baseUrl}/${project_manager.profilePicture.replace(/\\/g, "/")}` : undefined}
              icon={!project_manager.profilePicture && <UserOutlined />}
              className="border border-gray-200"
            />
            <span className="text-sm text-gray-700 font-medium">{project_manager.name}</span>
          </div>
        ) : (
          <span className="text-gray-400 text-sm">-</span>
        );
      },
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Category</span>,
      dataIndex: "category",
      key: "category",
      width: '12%',
      render: (category: string) => (
        <span className="text-sm text-gray-700 capitalize">
          {category || '-'}
        </span>
      ),
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Team</span>,
      dataIndex: "team",
      key: "team",
      width: '15%',
      render: (team: User[]) => (
        <div className="flex items-center">
          {team && team.length > 0 ? (
            <Avatar.Group max={{ count: 4 }} size="small">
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
      title: <span className="text-sm font-semibold text-gray-700">Status</span>,
      dataIndex: "status",
      key: "status",
      width: '12%',
      render: (status: Project['status']) => {
        const config = statusConfig[status] || { 
          color: 'default', 
          label: status || 'Unknown', 
          bgColor: 'bg-gray-50', 
          textColor: 'text-gray-700', 
          borderColor: 'border-gray-200' 
        };
        return (
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${config.bgColor} ${config.textColor} ${config.borderColor}`}>
            {config.label}
          </div>
        );
      },
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Timeline</span>,
      key: "timeline",
      width: '18%',
      render: (_: any, record: Project) => {
        const startDate = new Date(record.startDate);
        const endDate = new Date(record.endDate);
        const today = new Date();
        const isOverdue = endDate < today && record.status !== 'done';
        
        return (
          <div className={`text-sm ${isOverdue ? 'text-red-600' : 'text-gray-600'}`}>
            <div className="flex items-center gap-1">
              <span>{startDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
              <span>→</span>
              <span>{endDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
            {isOverdue && <div className="text-xs font-medium">Overdue</div>}
          </div>
        );
      },
    },
    {
      title: <span className="text-sm font-semibold text-gray-700">Actions</span>,
      key: "actions",
      width: '13%',
      render: (_: any, record: Project) => (
        <div className="flex items-center gap-1">
          <Tooltip title="View Details">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => onView(record)}
              className="text-blue-600 hover:text-blue-800"
            />
          </Tooltip>
          {canUpdateProject && (
            <Tooltip title="Edit">
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => onEdit(record)}
                className="text-green-600 hover:text-green-800"
              />
            </Tooltip>
          )}
          {canDeleteProject && (
            <Popconfirm
              title="Are you sure you want to delete this project?"
              onConfirm={() => onDelete(record._id)}
              okText="Yes"
              cancelText="No"
            >
              <Tooltip title="Delete">
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                />
              </Tooltip>
            </Popconfirm>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <Table
        columns={columns}
        dataSource={projects}
        loading={loading}
        rowKey="_id"
        size="middle"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} projects`,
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

export default ProjectTable;
