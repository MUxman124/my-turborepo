'use client'
import React, { useMemo } from 'react';
import { Card, Badge, Table, Avatar, Button } from 'antd';
import { 
  BarChart, 
  LineChart, 
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  Bar, 
  Line,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { 
  ClockCircleOutlined, 
  UserOutlined, 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  LineChartOutlined, 
  ReloadOutlined,
  ProjectOutlined,
  TeamOutlined,
  RiseOutlined
} from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { Task, User } from '@/types/types';
import { useDashboard } from '@/hooks/queries/useDashboard';
import LoadingSpinner, { CardLoading } from '@/components/ui/LoadingSpinner';

const ProjectDashboard = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";
  const { user } = useAuth();
  const { data: dashboardData, isLoading: loading, error: queryError, refetch } = useDashboard();

  const error = queryError ? (queryError as any).response?.data?.message || (queryError as any).message || 'Failed to load dashboard' : null;

  // Chart colors
  const COLORS = {
    completed: '#10b981',
    inProgress: '#3b82f6',
    pending: '#f59e0b',
    overdue: '#ef4444',
    admin: '#8b5cf6',
    pm: '#3b82f6',
    developer: '#10b981',
    tester: '#f59e0b'
  };

  // Dynamic task status data
  const taskStatusData = useMemo(() => {
    if (!dashboardData) return [];
    return [
      { name: 'Completed', value: dashboardData.completedTasks || 0, fill: COLORS.completed },
      { name: 'In Progress', value: dashboardData.inProgressTasks || 0, fill: COLORS.inProgress },
      { name: 'Pending', value: dashboardData.pendingTasks || 0, fill: COLORS.pending },
      { name: 'Overdue', value: dashboardData.overdueTasks || 0, fill: COLORS.overdue }
    ].filter(item => item.value > 0);
  }, [dashboardData]);

  // Dynamic user role distribution (for admins)
  const userRoleData = useMemo(() => {
    if (!dashboardData?.usersByRole) return [];
    return [
      { name: 'Admin', value: dashboardData.usersByRole.admin, fill: COLORS.admin },
      { name: 'PM', value: dashboardData.usersByRole.project_manager, fill: COLORS.pm },
      { name: 'Developer', value: dashboardData.usersByRole.developer, fill: COLORS.developer },
      { name: 'Tester', value: dashboardData.usersByRole.tester, fill: COLORS.tester }
    ].filter(item => item.value > 0);
  }, [dashboardData]);

  // Mock data for project timeline (you can replace with real data)
  const projectTimelineData = useMemo(() => [
    { month: 'Jan', projects: 4, tasks: 45 },
    { month: 'Feb', projects: 6, tasks: 62 },
    { month: 'Mar', projects: 5, tasks: 58 },
    { month: 'Apr', projects: 8, tasks: 78 },
    { month: 'May', projects: 7, tasks: 85 },
    { month: 'Jun', projects: 9, tasks: 92 }
  ], []);

  // Task completion trend
  const taskTrendData = useMemo(() => [
    { week: 'Week 1', completed: 12, created: 15 },
    { week: 'Week 2', completed: 18, created: 20 },
    { week: 'Week 3', completed: 15, created: 18 },
    { week: 'Week 4', completed: 22, created: 25 }
  ], []);

  // Define columns before conditional returns to maintain hook order
  const columns = useMemo(() => [
    {
      title: 'Task ID',
      dataIndex: '_id',
      key: '_id',
      render: (id: string, record: Task) => (
        <span className="uppercase font-mono text-sm">{record.name}</span>
      )
    },
    {
      title: 'Title',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <span className="font-medium">{name}</span>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: Task['status']) => {
        const labelMap: Partial<Record<Task['status'], string>> = {
          backlog: 'Backlog',
          todo: 'To Do',
          in_progress: 'In Progress',
          in_review: 'In Review',
          testing: 'Testing',
          ready_for_deployment: 'Ready',
          done: 'Done',
        };
        const colorMap: Partial<Record<Task['status'], string>> = {
          backlog: '#d9d9d9',
          todo: '#faad14',
          in_progress: '#1890ff',
          in_review: '#722ed1',
          testing: '#fa8c16',
          ready_for_deployment: '#13c2c2',
          done: '#52c41a',
        };
        return <Badge color={colorMap[status] || '#d9d9d9'} text={labelMap[status] || status} />;
      }
    },
    {
      title: 'Assignee',
      dataIndex: ['assignedTo', 'name'],
      key: 'assignedTo',
      render: (_: string, record: Task) => {
        const src = typeof record.assignedTo === 'object' && record.assignedTo?.profilePicture
          ? `${baseUrl}/${record.assignedTo.profilePicture.replace(/\\/g, '/')}`
          : undefined;
        return <Avatar size="small" icon={<UserOutlined />} src={src} />
      }
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (dueDate: string) => new Date(dueDate).toLocaleDateString()
    }
  ], [baseUrl]);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mb-8">
          <div className="h-8 bg-gray-200 rounded w-64 mb-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-96 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <CardLoading key={index} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CardLoading />
          <CardLoading />
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="mb-4">
            <ExclamationCircleOutlined className="text-6xl text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Dashboard</h2>
            <p className="text-gray-600 mb-6">{error}</p>
          </div>
          <Button 
            type="primary" 
            icon={<ReloadOutlined />} 
            onClick={() => refetch()}
            size="large"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Project Dashboard, Welcome {user?.name}</h1>
          <p className="text-gray-500">Welcome back! Here's your project overview</p>
        </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                {dashboardData?.projects ? 'Total Projects' : 'My Projects'}
              </p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {dashboardData?.projects || dashboardData?.myProjects || 0}
              </h3>
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                <RiseOutlined /> +12% from last month
              </p>
            </div>
            <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
              <ProjectOutlined className="text-2xl text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Tasks</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {dashboardData?.totalTasks || 0}
              </h3>
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                <RiseOutlined /> +8% from last week
              </p>
            </div>
            <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <ClockCircleOutlined className="text-2xl text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Completed</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {dashboardData?.completedTasks || 0}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {dashboardData?.totalTasks ? 
                  `${((dashboardData.completedTasks / dashboardData.totalTasks) * 100).toFixed(0)}% completion rate` 
                  : '0% completion rate'}
              </p>
            </div>
            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
              <CheckCircleOutlined className="text-2xl text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">In Progress</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {dashboardData?.inProgressTasks || 0}
              </h3>
              <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                {dashboardData?.overdueTasks || 0} overdue tasks
              </p>
            </div>
            <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
              <ExclamationCircleOutlined className="text-2xl text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Task Status Pie Chart */}
        {taskStatusData.length > 0 && (
          <Card 
            title={
              <span className="flex items-center gap-2">
                <CheckCircleOutlined className="text-blue-500" />
                Task Status Distribution
              </span>
            }
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={taskStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Team Distribution Bar Chart */}
        {userRoleData.length > 0 && (
          <Card 
            title={
              <span className="flex items-center gap-2">
                <TeamOutlined className="text-purple-500" />
                Team Distribution
              </span>
            }
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={userRoleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {userRoleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Project Timeline Area Chart */}
        <Card 
          title={
            <span className="flex items-center gap-2">
              <ProjectOutlined className="text-green-500" />
              Project & Task Timeline
            </span>
          }
          className="shadow-sm hover:shadow-md transition-shadow"
        >
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={projectTimelineData}>
              <defs>
                <linearGradient id="colorProjects" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="projects" 
                stroke="#3b82f6" 
                fillOpacity={1} 
                fill="url(#colorProjects)" 
                name="Projects"
              />
              <Area 
                type="monotone" 
                dataKey="tasks" 
                stroke="#10b981" 
                fillOpacity={1} 
                fill="url(#colorTasks)" 
                name="Tasks"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Task Completion Trend Line Chart */}
        <Card 
          title={
            <span className="flex items-center gap-2">
              <RiseOutlined className="text-orange-500" />
              Task Completion Trend
            </span>
          }
          className="shadow-sm hover:shadow-md transition-shadow"
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={taskTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="completed" 
                stroke="#10b981" 
                strokeWidth={3}
                dot={{ fill: '#10b981', r: 5 }}
                activeDot={{ r: 7 }}
                name="Completed"
              />
              <Line 
                type="monotone" 
                dataKey="created" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', r: 5 }}
                activeDot={{ r: 7 }}
                name="Created"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Task Details Section */}
      <Card 
        title={
          <span>
            <LineChartOutlined className="mr-2" />
            Task Details
          </span>
        }
        className="mb-8"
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
          dataSource={dashboardData?.tasksToShow || []} 
          pagination={false}
          rowKey="_id"
          loading={loading}
        />
      </Card>

      {/* Recent Tasks */}
      {dashboardData?.recentTasks && dashboardData.recentTasks.length > 0 && (
        <Card
          title={
            <span>
              <LineChartOutlined className="mr-2" />
              Recent Tasks
            </span>
          }
          className="mb-8"
        >
          {dashboardData.recentTasks.map((task: any) => (
            <div key={task._id} className="flex items-start space-x-4 p-3 hover:bg-gray-50 rounded-lg border-b last:border-b-0">
              <Avatar size="small" icon={<UserOutlined />} />
              <div className="flex-1">
                <p className="text-sm font-medium">{task.name}</p>
                <p className="text-xs text-gray-500">
                  {task.project?.name} • {task.assignedTo?.name}
                </p>
              </div>
              <Badge 
                color={
                  task.status === 'completed' ? '#52c41a' :
                  task.status === 'in_progress' ? '#1890ff' :
                  task.status === 'on_hold' ? '#d9d9d9' : '#faad14'
                }
                text={task.status.replace('_', ' ')}
              />
            </div>
          ))}
        </Card>
      )}

      {/* Recent Projects (for admins/PMs) */}
      {dashboardData?.recentProjects && dashboardData.recentProjects.length > 0 && (
        <Card
          title={
            <span>
              <LineChartOutlined className="mr-2" />
              Recent Projects
            </span>
          }
        >
          {dashboardData.recentProjects.map((project: any) => (
            <div key={project._id} className="flex items-start space-x-4 p-3 hover:bg-gray-50 rounded-lg border-b last:border-b-0">
              <Avatar size="small" icon={<UserOutlined />} />
              <div className="flex-1">
                <p className="text-sm font-medium">{project.name}</p>
                <p className="text-xs text-gray-500">
                  PM: {project.project_manager?.name}
                </p>
              </div>
              <Badge 
                color={project.status === 'completed' ? '#52c41a' : '#1890ff'}
                text={project.status}
              />
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};

export default ProjectDashboard;