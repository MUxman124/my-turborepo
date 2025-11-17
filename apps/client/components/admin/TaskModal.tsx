import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, DatePicker, Button, Tag } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import { Task } from '@/types/types';
import { toast } from 'react-toastify';
import moment from 'moment';
import { useAuth } from '@/context/AuthContext';
import { useProjects } from '@/hooks/queries/useProjects';
import { useCreateTask, useUpdateTask } from '@/hooks/mutations/useTaskMutations';

const { TextArea } = Input;
const { Option } = Select;

interface TaskModalProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (task: Partial<Task>) => void;
  initialValues?: Task | null;
  projectId?: string;
}

const TaskModal: React.FC<TaskModalProps> = ({
  visible,
  onCancel,
  onSubmit,
  initialValues,
  projectId,
}) => {
  const [form] = Form.useForm();
  const { users } = useAuth();
  
  // Fetch projects with TanStack Query
  const { data: projects = [] } = useProjects();
  
  // Mutations
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  useEffect(() => {
    if (visible) {
      if (initialValues) {
        form.setFieldsValue({
          ...initialValues,
          dueDate: initialValues.dueDate ? moment(initialValues.dueDate) : null,
          team: initialValues.team?.map((member) =>
            typeof member === 'object' ? member._id : member
          ) || [],
          project: typeof initialValues.project === 'object'
            ? initialValues.project?._id
            : initialValues.project || projectId,
          assignedTo: typeof initialValues.assignedTo === 'object'
            ? initialValues.assignedTo?._id
            : initialValues.assignedTo,
        });
      } else {
        form.resetFields();
        if (projectId) {
          form.setFieldsValue({ project: projectId });
        }
      }
    }
  }, [visible, initialValues, projectId, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const taskData: any = {
        ...values,
        dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
      };

      // Ensure project is included in task data
      if (!taskData.project && projectId) {
        taskData.project = projectId;
      }

      // Use appropriate mutation based on whether we're editing or creating
      if (initialValues?._id) {
        // Update existing task
        updateTask.mutate(
          { _id: initialValues._id, ...taskData },
          {
            onSuccess: (data) => {
              onSubmit(data);
              onCancel();
            },
          }
        );
      } else {
        // Create new task
        createTask.mutate(taskData, {
          onSuccess: (data) => {
            onSubmit(data);
            onCancel();
          },
        });
      }
    } catch (errorInfo) {
      console.log('Validate Failed:', errorInfo);
    }
  };

  const getTotalHours = () => {
    if (!initialValues?.timeLogs) return 0;
    return initialValues.timeLogs.reduce((sum, log) => sum + log.hours, 0).toFixed(2);
  };

  return (
    <Modal
      title={
        <div className="flex items-center justify-between">
          <span>{initialValues?._id ? 'Edit Task' : 'Create Task'}</span>
          {initialValues?._id && initialValues.timeLogs && initialValues.timeLogs.length > 0 && (
            <Tag color="blue" icon={<ClockCircleOutlined />}>
              Total: {getTotalHours()} hours logged
            </Tag>
          )}
        </div>
      }
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      footer={[
        <Button key="back" onClick={onCancel} disabled={createTask.isPending || updateTask.isPending}>
          Cancel
        </Button>,
        <Button key="submit" type="primary" onClick={handleSubmit} loading={createTask.isPending || updateTask.isPending}>
          {initialValues?._id ? 'Update' : 'Create'}
        </Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        name="task_modal_form"
        initialValues={{
          status: 'todo',
          priority: 'Medium',
        }}
      >
        <Form.Item
          name="project"
          label="Project"
          rules={[{ required: true, message: 'Please select a project' }]}
        >
          <Select placeholder="Select project" disabled={!!projectId}>
            {projects.map((project) => (
              <Option key={project._id} value={project._id}>
                {project.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="name"
          label="Task Name"
          rules={[{ required: true, message: 'Please input the task name' }]}
        >
          <Input placeholder="Enter task name" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
        >
          <TextArea rows={4} placeholder="Enter task description" />
        </Form.Item>

        <Form.Item
          name="status"
          label="Status"
          rules={[{ required: true, message: 'Please select task status' }]}
        >
          <Select placeholder="Select task status">
            <Option value="backlog">Backlog</Option>
            <Option value="todo">To Do</Option>
            <Option value="in_progress">In Progress</Option>
            <Option value="in_review">In Review</Option>
            <Option value="testing">Testing / QA</Option>
            <Option value="ready_for_deployment">Ready for Deployment</Option>
            <Option value="done">Done</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="priority"
          label="Priority"
          rules={[{ required: true, message: 'Please select task priority' }]}
        >
          <Select placeholder="Select task priority">
            <Option value="Low">Low</Option>
            <Option value="Medium">Medium</Option>
            <Option value="High">High</Option>
            <Option value="Critical">Critical</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="assignedTo"
          label="Assign To"
          rules={[{ required: true, message: 'Please select assignee' }]}
        >
          <Select placeholder="Select assignee">
            {users?.map((user) => (
              <Option key={user._id} value={user._id}>
                {user.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="team"
          label="Team Members"
        >
          <Select
            mode="multiple"
            placeholder="Select team members"
          >
            {users?.map((user) => (
              <Option key={user._id} value={user._id}>
                {user.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="dueDate"
          label="Due Date"
        >
          <DatePicker
            style={{ width: '100%' }}
            placeholder="Select due date"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TaskModal;
