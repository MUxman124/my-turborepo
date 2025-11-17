import React from 'react';
import { Input, Select, DatePicker } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { User } from '@/types/types';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface TaskFiltersProps {
  searchText: string;
  selectedAssignee: string | null;
  selectedStatus: string | null;
  selectedPriority: string | null;
  dateRange: [string, string] | null;
  users: User[];
  onSearchTextChange: (value: string) => void;
  onAssigneeChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onDateRangeChange: (dates: [string, string] | null) => void;
}

const TaskFilters: React.FC<TaskFiltersProps> = ({
  searchText,
  selectedAssignee,
  selectedStatus,
  selectedPriority,
  dateRange,
  users,
  onSearchTextChange,
  onAssigneeChange,
  onStatusChange,
  onPriorityChange,
  onDateRangeChange,
}) => {
  return (
    <div className="grid grid-cols-5 gap-4 mb-4">
      <Input
        placeholder="Search tasks"
        prefix={<SearchOutlined />}
        value={searchText}
        onChange={(e) => onSearchTextChange(e.target.value)}
      />
      <Select
        placeholder="Filter by assignee"
        onChange={(value: string) => onAssigneeChange(value)}
        allowClear
        className="w-full"
        value={selectedAssignee}
      >
        {users?.map((user) => (
          <Option key={user._id} value={user._id}>
            {user.name}
          </Option>
        ))}
      </Select>
      <Select
        placeholder="Filter by status"
        onChange={(value: string) => onStatusChange(value)}
        allowClear
        className="w-full"
        value={selectedStatus}
      >
        <Option value="backlog">Backlog</Option>
        <Option value="todo">To Do</Option>
        <Option value="in_progress">In Progress</Option>
        <Option value="in_review">In Review</Option>
        <Option value="testing">Testing / QA</Option>
        <Option value="ready_for_deployment">Ready for Deployment</Option>
        <Option value="done">Done</Option>
      </Select>
      <Select
        placeholder="Filter by priority"
        onChange={(value: string) => onPriorityChange(value)}
        allowClear
        className="w-full"
        value={selectedPriority}
      >
        <Option value="Low">Low</Option>
        <Option value="Medium">Medium</Option>
        <Option value="High">High</Option>
        <Option value="Critical">Critical</Option>
      </Select>
      <RangePicker
        className="w-full"
        onChange={(dates: any) => {
          if (dates) {
            onDateRangeChange([
              dates[0]?.format("YYYY-MM-DD") || "",
              dates[1]?.format("YYYY-MM-DD") || "",
            ]);
          } else {
            onDateRangeChange(null);
          }
        }}
        value={dateRange ? [
          dateRange[0] ? dayjs(dateRange[0]) : null,
          dateRange[1] ? dayjs(dateRange[1]) : null,
        ] : [null, null]}
      />
    </div>
  );
};

export default TaskFilters;
