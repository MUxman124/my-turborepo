'use client';

import React, { useState, useEffect } from 'react';
import { 
  Modal, 
  Tabs, 
  Descriptions, 
  Tag, 
  Avatar, 
  Input, 
  Button,
  List,
  Badge,
  Divider,
  Empty,
  Tooltip,
  Timeline,
  Card
} from 'antd';
import { 
  UserOutlined, 
  SendOutlined,
  ClockCircleOutlined,
  CommentOutlined,
  InfoCircleOutlined,
  TeamOutlined,
  CalendarOutlined,
  FlagOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Task, TimeLog } from '@/types/types';
import { useComments } from '@/hooks/queries/useComments';
import { useTask } from '@/hooks/queries/useTasks';
import { useAddComment } from '@/hooks/mutations/useCommentMutations';

dayjs.extend(relativeTime);

const { TextArea } = Input;
const { TabPane } = Tabs;

interface TaskDetailModalProps {
  task: Task | null;
  visible: boolean;
  onClose: () => void;
  onUpdate?: (task: Task) => void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ 
  task, 
  visible, 
  onClose,
  onUpdate 
}) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";
  const [activeTab, setActiveTab] = useState('details');
  const [commentText, setCommentText] = useState('');

  // Fetch comments with TanStack Query
  const { data: comments = [] } = useComments(task?._id);
  
  // Fetch full task details with TanStack Query (for time logs)
  const { data: fullTask } = useTask(task?._id);
  const timeLogs = fullTask?.timeLogs || [];

  // Mutation for adding comments
  const addComment = useAddComment();

  useEffect(() => {
    if (visible && task) {
      setActiveTab('details');
    }
  }, [visible, task]);

  const handleAddComment = () => {
    if (!commentText.trim() || !task?._id) return;
    
    addComment.mutate(
      { taskId: task._id, text: commentText.trim() },
      {
        onSuccess: () => {
          setCommentText('');
        },
      }
    );
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      Critical: 'red',
      High: 'orange',
      Medium: 'blue',
      Low: 'green'
    };
    return colors[priority] || 'default';
  };

  const getStatusColor = (status: Task['status']) => {
    const colors: Record<Task['status'], string> = {
      backlog: 'default',
      todo: 'gold',
      in_progress: 'blue',
      in_review: 'purple',
      testing: 'orange',
      ready_for_deployment: 'cyan',
      done: 'green'
    };
    return colors[status] || 'default';
  };

  const getStatusLabel = (status: Task['status']) => {
    const labels: Record<Task['status'], string> = {
      backlog: 'Backlog',
      todo: 'To Do',
      in_progress: 'In Progress',
      in_review: 'In Review',
      testing: 'Testing / QA',
      ready_for_deployment: 'Ready for Deployment',
      done: 'Done'
    };
    return labels[status] || status;
  };

  const calculateTotalHours = () => {
    return timeLogs.reduce((sum, log) => sum + log.hours, 0).toFixed(2);
  };

  if (!task) return null;

  return (
    <Modal
      title={
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
            <CheckCircleOutlined className="text-blue-600 dark:text-blue-400 text-lg" />
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {task.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Task Details
            </div>
          </div>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={900}
      footer={null}
      className="task-detail-modal"
    >
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        className="mt-4"
      >
        {/* Details Tab */}
        <TabPane 
          tab={
            <span className="flex items-center gap-2">
              <InfoCircleOutlined />
              Details
            </span>
          } 
          key="details"
        >
          <div className="space-y-6">
            {/* Status and Priority */}
            <div className="flex gap-4">
              <Card className="flex-1" size="small">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-gray-400 text-sm">Status</span>
                  <Tag color={getStatusColor(task.status)} className="m-0">
                    {getStatusLabel(task.status)}
                  </Tag>
                </div>
              </Card>
              <Card className="flex-1" size="small">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-gray-400 text-sm">Priority</span>
                  <Tag color={getPriorityColor(task.priority)} className="m-0">
                    <FlagOutlined /> {task.priority}
                  </Tag>
                </div>
              </Card>
            </div>

            {/* Description */}
            {task.description && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </h4>
                <div 
                  className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg text-sm text-gray-700 dark:text-gray-300 prose prose-sm max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{ __html: task.description }}
                />
              </div>
            )}

            {/* Key Information */}
            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item 
                label={
                  <span className="flex items-center gap-2">
                    <UserOutlined /> Assigned To
                  </span>
                }
              >
                {typeof task.assignedTo === 'object' && task.assignedTo ? (
                  <div className="flex items-center gap-2">
                    <Avatar 
                      size="small"
                      src={task.assignedTo.profilePicture ? `${baseUrl}/${task.assignedTo.profilePicture.replace(/\\/g, "/")}` : undefined}
                      icon={!task.assignedTo.profilePicture && <UserOutlined />}
                    />
                    <span>{task.assignedTo.name}</span>
                  </div>
                ) : (
                  <span className="text-gray-400">Unassigned</span>
                )}
              </Descriptions.Item>
              
              <Descriptions.Item 
                label={
                  <span className="flex items-center gap-2">
                    <CalendarOutlined /> Due Date
                  </span>
                }
              >
                {task.dueDate ? (
                  <span className={dayjs(task.dueDate).isBefore(dayjs()) && task.status !== 'done' ? 'text-red-600' : ''}>
                    {dayjs(task.dueDate).format('MMM DD, YYYY')}
                    {dayjs(task.dueDate).isBefore(dayjs()) && task.status !== 'done' && (
                      <Tag color="red" className="ml-2">Overdue</Tag>
                    )}
                  </span>
                ) : (
                  <span className="text-gray-400">No due date</span>
                )}
              </Descriptions.Item>

              <Descriptions.Item 
                label={
                  <span className="flex items-center gap-2">
                    <ClockCircleOutlined /> Total Time Logged
                  </span>
                }
              >
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {calculateTotalHours()} hours
                </span>
              </Descriptions.Item>

              <Descriptions.Item 
                label={
                  <span className="flex items-center gap-2">
                    <TeamOutlined /> Team Size
                  </span>
                }
              >
                {task.team?.length || 0} members
              </Descriptions.Item>
            </Descriptions>

            {/* Team Members */}
            {task.team && task.team.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  <TeamOutlined /> Team Members
                </h4>
                <div className="flex flex-wrap gap-3">
                  {task.team.map((member) => (
                    <Tooltip key={member._id} title={member.name}>
                      <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded-lg">
                        <Avatar 
                          size="small"
                          src={member.profilePicture ? `${baseUrl}/${member.profilePicture.replace(/\\/g, "/")}` : undefined}
                          icon={!member.profilePicture && <UserOutlined />}
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{member.name}</span>
                      </div>
                    </Tooltip>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabPane>

        {/* Comments Tab */}
        <TabPane 
          tab={
            <span className="flex items-center gap-2">
              <CommentOutlined />
              Comments
              {comments.length > 0 && (
                <Badge count={comments.length} className="ml-1" />
              )}
            </span>
          } 
          key="comments"
        >
          <div className="space-y-4">
            {/* Add Comment */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <TextArea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                autoSize={{ minRows: 3, maxRows: 6 }}
                className="mb-3"
              />
              <div className="flex justify-end">
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={handleAddComment}
                  loading={addComment.isPending}
                  disabled={!commentText.trim()}
                >
                  Add Comment
                </Button>
              </div>
            </div>

            <Divider className="my-4" />

            {/* Comments List */}
            {comments.length > 0 ? (
              <List
                dataSource={comments}
                renderItem={(comment) => (
                  <List.Item className="border-0 px-0">
                    <div className="w-full">
                      <div className="flex items-start gap-3">
                        <Avatar 
                          src={comment.user?.profilePicture ? `${baseUrl}/${comment.user.profilePicture.replace(/\\/g, "/")}` : undefined}
                          icon={!comment.user?.profilePicture && <UserOutlined />}
                        />
                        <div className="flex-1">
                          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-semibold text-sm text-gray-900 dark:text-white">
                                {comment.user?.name}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {dayjs(comment.createdAt).fromNow()}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                              {comment.text}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty 
                description="No comments yet"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </div>
        </TabPane>

        {/* Time Logs Tab */}
        <TabPane 
          tab={
            <span className="flex items-center gap-2">
              <ClockCircleOutlined />
              Time Logs
              {timeLogs.length > 0 && (
                <Badge count={timeLogs.length} className="ml-1" />
              )}
            </span>
          } 
          key="timelogs"
        >
          <div className="space-y-4">
            {/* Total Hours Summary */}
            <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Time Logged</div>
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {calculateTotalHours()} hours
                  </div>
                </div>
                <ClockCircleOutlined className="text-4xl text-blue-600 dark:text-blue-400 opacity-50" />
              </div>
            </Card>

            {/* Time Logs Timeline */}
            {timeLogs.length > 0 ? (
              <Timeline
                items={timeLogs.map((log) => ({
                  color: 'blue',
                  children: (
                    <div className="pb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Avatar 
                            size="small"
                            src={typeof log.user === 'object' && log.user?.profilePicture ? `${baseUrl}/${log.user.profilePicture.replace(/\\/g, "/")}` : undefined}
                            icon={<UserOutlined />}
                          />
                          <span className="font-semibold text-sm text-gray-900 dark:text-white">
                            {typeof log.user === 'object' ? log.user?.name : 'Unknown'}
                          </span>
                        </div>
                        <Tag color="blue">{log.hours} hours</Tag>
                      </div>
                      <div className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                        {log.description}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {dayjs(log.date).format('MMM DD, YYYY')} • {dayjs(log.date).fromNow()}
                      </div>
                    </div>
                  ),
                }))}
              />
            ) : (
              <Empty 
                description="No time logs yet"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </div>
        </TabPane>
      </Tabs>
    </Modal>
  );
};

export default TaskDetailModal;
