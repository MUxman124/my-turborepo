'use client'
import React, { useMemo } from 'react';
import { Card, Badge, Table, Avatar, Button, Statistic, Row, Col } from 'antd';
import { 
  TeamOutlined,
  ProjectOutlined,
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  LineChartOutlined, 
  ReloadOutlined,
  UserOutlined,
  BarChartOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { Task } from '@/types/types';
import { useDashboard } from '@/hooks/queries/useDashboard';
import ErrorBoundary from '@/components/ui/ErrorBoundary';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { data: dashboardData, isLoading: loading, error: queryError, refetch } = useDashboard();

  // Extract data with defaults
  const stats = useMemo(() => ({
    totalUsers: dashboardData?.totalUsers,
    totalProjects: dashboardData?.totalProjects || dashboardData?.projects || 0,
    totalTasks: dashboardData?.totalTasks || 0,
    completedTasks: dashboardData?.completedTasks || 0,
    inProgressTasks: dashboardData?.inProgressTasks || 0,
    overdueTasks: dashboardData?.overdueTasks || 0,
    developers: dashboardData?.developers,
    activeProjects: dashboardData?.activeProjects,
    completedProjects: dashboardData?.completedProjects,
    usersByRole: dashboardData?.usersByRole || {
      admin: 0,
      project_manager: 0,
      developer: 0,
      tester: 0
    }
  }), [dashboardData]);

  const recentTasks = dashboardData?.tasksToShow || [];
  const recentProjects = dashboardData?.recentProjects || [];
  const error = queryError ? (queryError as any).response?.data?.message || (queryError as any).message || 'Failed to load dashboard' : null;

  // Task columns
  const taskColumns = useMemo(() => [
    {
      title: 'Task Name',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <span className="font-medium text-gray-900">{name}</span>
      )
    },
    {
      title: 'Assigned To',
      dataIndex: 'assignedTo',
      key: 'assignedTo',
      render: (assignedTo: any) => {
        const displayName = typeof assignedTo === 'object' ? assignedTo.name : assignedTo;
        return (
          <div className="flex items-center gap-2">
            <Avatar size="small" icon={<UserOutlined />} />
            <span className="text-sm">{displayName || 'Unassigned'}</span>
          </div>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, any> = {
          completed: 'success',
          in_progress: 'processing',
          not_started: 'default',
          on_hold: 'warning',
        };
        return <Badge status={colors[status]} text={status.replace('_', ' ')} />;
      },
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => {
        const colors: Record<string, string> = {
          High: 'red',
          Medium: 'orange',
          Low: 'green',
        };
        return <Badge color={colors[priority]} text={priority} />;
      },
    },
  ], []);

  // Project columns
  const projectColumns = useMemo(() => [
    {
      title: 'Project Name',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <span className="font-medium text-gray-900">{name}</span>
      )
    },
    {
      title: 'Manager',
      dataIndex: 'project_manager',
      key: 'project_manager',
      render: (manager: any) => (
        <div className="flex items-center gap-2">
          <Avatar size="small" icon={<UserOutlined />} />
          <span className="text-sm">{manager?.name || 'Not assigned'}</span>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, any> = {
          active: 'processing',
          completed: 'success',
          on_hold: 'warning',
          planning: 'default',
        };
        return <Badge status={colors[status]} text={status.charAt(0).toUpperCase() + status.slice(1)} />;
      },
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <span className="text-sm text-gray-600">
          {new Date(date).toLocaleDateString()}
        </span>
      )
    },
  ], []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} loading />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <ExclamationCircleOutlined className="text-6xl text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Dashboard</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button type="primary" icon={<ReloadOutlined />} onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Admin Dashboard, {user?.name} 
          </h1>
          <p className="text-gray-500 mt-2">
            System overview and management insights
          </p>
        </div>

        {/* Main Stats Grid */}
        <Row gutter={[16, 16]} className="mb-8">
          {stats.totalUsers !== undefined && (
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Total Users"
                  value={stats.totalUsers}
                  prefix={<TeamOutlined className="text-blue-500" />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
          )}
          
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Projects"
                value={stats.totalProjects}
                prefix={<ProjectOutlined className="text-green-500" />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Tasks"
                value={stats.totalTasks}
                prefix={<BarChartOutlined className="text-orange-500" />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Completed Tasks"
                value={stats.completedTasks}
                prefix={<CheckCircleOutlined className="text-green-500" />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Project Stats */}
        {(stats.activeProjects !== undefined || stats.completedProjects !== undefined) && (
          <Row gutter={[16, 16]} className="mb-8">
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic
                  title="Active Projects"
                  value={stats.activeProjects}
                  prefix={<LineChartOutlined className="text-blue-500" />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic
                  title="Completed Projects"
                  value={stats.completedProjects}
                  prefix={<CheckCircleOutlined className="text-green-500" />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic
                  title="In Progress Tasks"
                  value={stats.inProgressTasks}
                  prefix={<ClockCircleOutlined className="text-orange-500" />}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Card>
            </Col>
          </Row>
        )}

        {/* User Roles Distribution */}
        {stats.usersByRole && (
          <Card title="User Roles Distribution" className="mb-8">
            <Row gutter={[16, 16]}>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="Admins"
                    value={stats.usersByRole.admin}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="Project Managers"
                    value={stats.usersByRole.project_manager}
                    valueStyle={{ color: '#13c2c2' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="Developers"
                    value={stats.usersByRole.developer}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="Testers"
                    value={stats.usersByRole.tester}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        )}

        <Row gutter={[16, 16]}>
          {/* Recent Tasks */}
          <Col xs={24} lg={12}>
            <Card 
              title="Recent Tasks"
              extra={
                <Button 
                  type="text" 
                  icon={<ReloadOutlined />} 
                  onClick={() => refetch()}
                  size="small"
                >
                  Refresh
                </Button>
              }
            >
              <Table
                columns={taskColumns}
                dataSource={recentTasks.slice(0, 5)}
                pagination={false}
                rowKey="_id"
                loading={loading}
                size="small"
              />
              {recentTasks.length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  No tasks found
                </div>
              )}
            </Card>
          </Col>

          {/* Recent Projects */}
          <Col xs={24} lg={12}>
            <Card 
              title="Recent Projects"
              extra={
                <Button 
                  type="text" 
                  icon={<ReloadOutlined />} 
                  onClick={() => refetch()}
                  size="small"
                >
                  Refresh
                </Button>
              }
            >
              <Table
                columns={projectColumns}
                dataSource={recentProjects.slice(0, 5)}
                pagination={false}
                rowKey="_id"
                loading={loading}
                size="small"
              />
              {recentProjects.length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  No projects found
                </div>
              )}
            </Card>
          </Col>
        </Row>
      </div>
    </ErrorBoundary>
  );
};

export default AdminDashboard;
