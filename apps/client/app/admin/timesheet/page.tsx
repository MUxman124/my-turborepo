'use client';

import React, { useState } from 'react';
import { Card, DatePicker, Select, Input, Avatar, Space, Spin, Empty, Statistic, Row, Col } from 'antd';
import { ClockCircleOutlined, UserOutlined, SearchOutlined, CalendarOutlined, TeamOutlined } from '@ant-design/icons';
import { TimeLog } from '@/types/types';
import { TimeSheetTable } from '@/components/admin/timesheet';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { useAuth } from '@/context/AuthContext';
import { migrateTasks } from '@/utils/statusMigration';
import { useTasks } from '@/hooks/queries/useTasks';
import { useUsers } from '@/hooks/queries/useUsers';

dayjs.extend(isBetween);

const { RangePicker } = DatePicker;
const { Option } = Select;

interface TimeLogWithTask extends TimeLog {
  taskName: string;
  projectName?: string;
}

const TimeSheetPage: React.FC = () => {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>([
    dayjs().startOf('month'),
    dayjs().endOf('month')
  ]);
  const [selectedUser, setSelectedUser] = useState<string | undefined>(undefined);
  const [searchText, setSearchText] = useState('');
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";

  // Fetch tasks and users using TanStack Query hooks
  const { data: fetchedTasks = [], isLoading: tasksLoading } = useTasks();
  
  // Only fetch users if the current user is admin or project manager
  const shouldFetchUsers = user?.role === 'admin' || user?.role === 'project_manager';
  const { data: users = [], isLoading: usersLoading } = useUsers({}, { enabled: shouldFetchUsers });

  // Process tasks into time logs
  const timeLogs = React.useMemo(() => {
    // Migrate old status values to new workflow statuses
    const tasks = migrateTasks(fetchedTasks);
    
    const allLogs: TimeLogWithTask[] = [];
    tasks.forEach((task) => {
      if (task.timeLogs && task.timeLogs.length > 0) {
        task.timeLogs.forEach((log) => {
          allLogs.push({
            ...log,
            taskName: task.name,
            projectName: typeof task.project === 'object' ? task.project.name : undefined,
          });
        });
      }
    });

    allLogs.sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());
    return allLogs;
  }, [fetchedTasks]);

  const loading = tasksLoading || usersLoading;

  // Filter logs based on current filters
  const filteredLogs = React.useMemo(() => {
    let filtered = [...timeLogs];

    if (dateRange && dateRange[0] && dateRange[1]) {
      filtered = filtered.filter(log =>
        dayjs(log.date).isBetween(dateRange[0], dateRange[1], 'day', '[]')
      );
    }

    if (selectedUser) {
      filtered = filtered.filter(log => {
        const logUser = typeof log.user === 'object' ? log.user._id : log.user;
        return logUser === selectedUser;
      });
    }

    if (searchText) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(log =>
        log.description.toLowerCase().includes(search) ||
        log.taskName.toLowerCase().includes(search) ||
        (log.projectName && log.projectName.toLowerCase().includes(search))
      );
    }

    return filtered;
  }, [timeLogs, dateRange, selectedUser, searchText]);

  const getTotalHours = () => {
    return filteredLogs.reduce((sum, log) => sum + log.hours, 0);
  };

  const getUniqueUsers = () => {
    const userMap = new Map();
    filteredLogs.forEach(log => {
      if (typeof log.user === 'object') {
        userMap.set(log.user._id, log.user);
      }
    });
    return userMap.size;
  };

  const getAverageHoursPerDay = () => {
    if (!dateRange || !dateRange[0] || !dateRange[1]) return 0;
    const days = dateRange[1].diff(dateRange[0], 'day') + 1;
    return days > 0 ? (getTotalHours() / days).toFixed(1) : 0;
  };



  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ClockCircleOutlined className="text-blue-500" />
          Time Sheet
        </h1>
        <p className="text-gray-500 mt-1">View and manage time logs across all tasks</p>
      </div>

      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Hours"
              value={getTotalHours().toFixed(2)}
              prefix={<ClockCircleOutlined />}
              suffix="hrs"
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Entries"
              value={filteredLogs.length}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Avg Hours/Day"
              value={getAverageHoursPerDay()}
              prefix={<ClockCircleOutlined />}
              suffix="hrs"
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Team Members"
              value={getUniqueUsers()}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Card className="mb-4">
        <div className="flex flex-wrap gap-4">
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs])}
            format="MMM DD, YYYY"
            className="flex-1 min-w-[200px]"
          />
          
          {(user?.role === 'admin' || user?.role === 'project_manager') && (
            <Select
              placeholder="Filter by user"
              allowClear
              value={selectedUser}
              onChange={setSelectedUser}
              className="flex-1 min-w-[200px]"
              showSearch
              optionFilterProp="children"
            >
              {users.map((u) => (
                <Option key={u._id} value={u._id}>
                  <Space>
                    <Avatar
                      size="small"
                      src={u.profilePicture ? `${baseUrl}/${u.profilePicture.replace(/\\/g, "/")}` : undefined}
                      icon={!u.profilePicture && <UserOutlined />}
                    />
                    {u.name}
                  </Space>
                </Option>
              ))}
            </Select>
          )}

          <Input
            placeholder="Search description, task, or project"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            className="flex-1 min-w-[200px]"
          />
        </div>
      </Card>

      {loading ? (
        <div className="flex justify-center items-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
          <Spin size="large" tip="Loading time logs..." />
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-20">
          <Empty description="No time logs found" />
        </div>
      ) : (
        <TimeSheetTable
          timeLogs={filteredLogs}
          loading={loading}
          baseUrl={baseUrl}
        />
      )}
    </div>
  );
};

export default TimeSheetPage;
