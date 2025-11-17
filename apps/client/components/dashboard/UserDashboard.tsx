'use client'
import React, { useMemo } from 'react';
import { Card, Badge, Table, Avatar, Button, Progress, Statistic, Row, Col } from 'antd';
import { 
  ClockCircleOutlined, 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  LineChartOutlined, 
  ReloadOutlined,
  CalendarOutlined,
  FireOutlined,
  TrophyOutlined,
  UserOutlined,
  ProjectOutlined,
  BarChartOutlined
} from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { Task } from '@/types/types';
import { useDashboard } from '@/hooks/queries/useDashboard';
import ErrorBoundary from '@/components/ui/ErrorBoundary';

const UserDashboard = () => {
  const { user } = useAuth();
  const { data: dashboardData, isLoading: loading, error: queryError, refetch } = useDashboard();

  // Extract data with defaults
  const stats = useMemo(() => ({
    tasks: dashboardData?.tasks || 0,
    completedTasks: dashboardData?.completedTasks || 0,
    inProgressTasks: dashboardData?.inProgressTasks || 0,
    overdueTasks: dashboardData?.overdueTasks || 0,
    myProjects: dashboardData?.myProjects || 0,
    thisWeekCompleted: dashboardData?.thisWeekCompleted || 12, // Fallback for now
    currentStreak: dashboardData?.currentStreak || 5,          // Fallback for now
    performanceScore: dashboardData?.performanceScore || 92    // Fallback for now
  }), [dashboardData]);

  const recentTasks = dashboardData?.tasksToShow || [];
  const error = queryError ? (queryError as any).response?.data?.message || (queryError as any).message || 'Failed to load dashboard' : null;

  // Calculate derived stats
  const completionRate = useMemo(() => {
    return stats.tasks > 0 ? Math.round((stats.completedTasks / stats.tasks) * 100) : 0;
  }, [stats.tasks, stats.completedTasks]);

  const priorityColors = {
    High: 'red',
    Medium: 'orange',
    Low: 'green',
  };

  const statusColors = {
    completed: 'success',
    in_progress: 'processing',
    not_started: 'default',
    on_hold: 'warning',
  };

  const columns = useMemo(() => [
    {
      title: 'Task Name',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <span className="font-medium text-gray-900">{name}</span>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Badge 
          status={statusColors[status as keyof typeof statusColors] as any} 
          text={status.replace('_', ' ')} 
        />
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Badge color={priorityColors[priority as keyof typeof priorityColors]} text={priority} />
      ),
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (dueDate: string) => {
        const date = new Date(dueDate);
        const isOverdue = date < new Date() && !recentTasks.find(t => t.dueDate === dueDate && t.status === 'completed');
        return (
          <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
            {dueDate ? date.toLocaleDateString() : 'No due date'}
          </span>
        );
      }
    },
  ], [recentTasks]);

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
            Welcome back, {user?.name}! 🎉
          </h1>
          <p className="text-gray-500 mt-2">
            Here's your productivity overview for today
          </p>
        </div>

        {/* Main Stats Grid */}
        <Row gutter={[16, 16]} className="mb-8">
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Tasks"
                value={stats.tasks}
                prefix={<ClockCircleOutlined className="text-blue-500" />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Completed"
                value={stats.completedTasks}
                prefix={<CheckCircleOutlined className="text-green-500" />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="In Progress"
                value={stats.inProgressTasks}
                prefix={<LineChartOutlined className="text-orange-500" />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Overdue"
                value={stats.overdueTasks}
                prefix={<ExclamationCircleOutlined className="text-red-500" />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Progress and Performance */}
        <Row gutter={[16, 16]} className="mb-8">
          <Col xs={24} lg={8}>
            <Card className="text-center">
              <TrophyOutlined className="text-4xl text-yellow-500 mb-4" />
              <h3 className="text-lg font-semibold mb-4">Task Completion</h3>
              <Progress 
                type="circle" 
                percent={completionRate}
                size={120}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
              />
              <p className="text-sm text-gray-500 mt-4">
                {stats.completedTasks} of {stats.tasks} tasks completed
              </p>
            </Card>
          </Col>
          
          <Col xs={24} lg={8}>
            <Card className="text-center">
              <FireOutlined className="text-4xl text-orange-500 mb-4" />
              <h3 className="text-lg font-semibold mb-4">Current Streak</h3>
              <div className="text-4xl font-bold text-orange-500 mb-2">{stats.currentStreak}</div>
              <p className="text-sm text-gray-500">Days in a row</p>
            </Card>
          </Col>
          
          <Col xs={24} lg={8}>
            <Card className="text-center">
              <BarChartOutlined className="text-4xl text-green-500 mb-4" />
              <h3 className="text-lg font-semibold mb-4">Performance Score</h3>
              <div className="text-4xl font-bold text-green-600 mb-2">{stats.performanceScore}%</div>
              <p className="text-sm text-gray-500">Excellent performance!</p>
            </Card>
          </Col>
        </Row>

        {/* Additional Stats */}
        <Row gutter={[16, 16]} className="mb-8">
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="My Projects"
                value={stats.myProjects}
                prefix={<ProjectOutlined className="text-purple-500" />}
              />
            </Card>
          </Col>
          
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="This Week"
                value={stats.thisWeekCompleted}
                suffix="tasks completed"
                prefix={<CalendarOutlined className="text-blue-500" />}
              />
            </Card>
          </Col>
          
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Avg. Completion"
                value="3.2"
                suffix="days"
                prefix={<ClockCircleOutlined className="text-gray-500" />}
              />
            </Card>
          </Col>
        </Row>

        {/* Recent Tasks */}
        <Card 
          title={
            <span>
              <LineChartOutlined className="mr-2" />
              My Recent Tasks
            </span>
          }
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
            columns={columns}
            dataSource={recentTasks.slice(0, 10).map(task => ({
              _id: task._id,
              name: task.name,
              status: task.status,
              priority: task.priority,
              dueDate: task.dueDate,
              project: task.project
            }))}
            pagination={false}
            rowKey="_id"
            loading={loading}
            scroll={{ x: 800 }}
            size="small"
          />
          
          {recentTasks.length === 0 && (
            <div className="text-center py-8">
              <UserOutlined className="text-4xl text-gray-300 mb-4" />
              <p className="text-gray-500">No tasks assigned to you yet</p>
              <p className="text-sm text-gray-400">Tasks will appear here when they are assigned</p>
            </div>
          )}
        </Card>
      </div>
    </ErrorBoundary>
  );
};

export default UserDashboard;
