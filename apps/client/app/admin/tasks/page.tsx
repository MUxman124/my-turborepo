"use client";
import React, { useState, memo, useMemo } from "react";
import {
  Button,
  Modal,
  Segmented,
  Input,
} from "antd";
import { TableOutlined, AppstoreOutlined } from "@ant-design/icons";
import type { Task, TaskFilters as TaskFilterType } from "@/types/types";
import { migrateTasks } from "@/utils/statusMigration";
import TaskModal from "@/components/admin/TaskModal";
import TimeLogModal from "@/components/admin/TimeLogModal";
import TaskDetailModal from "@/components/admin/TaskDetailModal";
import { TaskFilters, TaskTable, TaskKanban } from "@/components/admin/tasks";
import { useCanAccess } from "@/hooks/useCanAccess";
import { useAuth } from "@/context/AuthContext";
import { useTasks } from "@/hooks/queries/useTasks";
import { useAssignableUsers } from "@/hooks/queries/useUsers";
import { useUpdateTaskStatus, useDeleteTask } from "@/hooks/mutations/useTaskMutations";
import { useAddComment } from "@/hooks/mutations/useCommentMutations";
import DeleteConfirmationModal from "@/components/common/DeleteConfirmationModal";

interface TasksPageProps {
  // Add any props if needed
}

const TasksPage: React.FC<TasksPageProps> = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";
  const { canCreateTask, canDeleteTask, canUpdateSpecificTask } = useCanAccess();
  const { users: authUsers, user } = useAuth();
  
  // Modal states
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [timeLogModalVisible, setTimeLogModalVisible] = useState(false);
  const [taskDetailModalVisible, setTaskDetailModalVisible] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [newComment, setNewComment] = useState("");
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('kanban');

  // Filter states
  const [searchText, setSearchText] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);

  // Build filters object for TanStack Query
  const filters = useMemo<TaskFilterType>(() => ({
    name: searchText || undefined,
    assignedTo: selectedAssignee || undefined,
    status: selectedStatus as any || undefined,
    priority: selectedPriority as any || undefined,
    dueDate: dateRange?.[0] || undefined,
  }), [searchText, selectedAssignee, selectedStatus, selectedPriority, dateRange]);

  // Fetch tasks with TanStack Query
  const { data: fetchedTasks = [], isLoading: loading } = useTasks(filters);
  
  // Apply status migration to tasks
  const tasks = useMemo(() => migrateTasks(fetchedTasks), [fetchedTasks]);

  // Fetch assignable users with TanStack Query
  const { data: assignableUsers = [] } = useAssignableUsers();
  
  // Use auth users if available (for admins), otherwise use assignable users
  const users = useMemo(() => {
    if (authUsers && authUsers.length > 0 && user?.role === 'admin') {
      return authUsers;
    }
    return assignableUsers;
  }, [authUsers, user, assignableUsers]);

  // Mutations
  const updateTaskStatus = useUpdateTaskStatus();
  const deleteTask = useDeleteTask();
  const addComment = useAddComment();

  const handleStatusChange = (
    taskId: string | undefined,
    newStatus: Task['status']
  ) => {
    if (!taskId) return;
    updateTaskStatus.mutate({ id: taskId, status: newStatus });
  };

  const handleTimeLogClick = (task: Task) => {
    setCurrentTask(task);
    setTimeLogModalVisible(true);
  };

  const handleCommentClick = (task: Task) => {
    setCurrentTask(task);
    setCommentModalVisible(true);
  };

  const handleEditTask = (task: Task) => {
    setCurrentTask(task);
    setTaskModalVisible(true);
  };

  const handleTaskSubmit = () => {
    // TanStack Query will automatically refetch and update the cache
    setTaskModalVisible(false);
  };

  const handleCommentSubmit = () => {
    if (!currentTask || !newComment) return;

    addComment.mutate(
      { taskId: currentTask._id, text: newComment },
      {
        onSuccess: () => {
          setCommentModalVisible(false);
          setNewComment("");
        },
      }
    );
  };

  const handleCreateTask = () => {
    setCurrentTask(null);
    setTaskModalVisible(true);
  };

  const handleDeleteTask = (taskId: string) => {
    setTaskToDelete(taskId);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteTask = () => {
    if (taskToDelete) {
      deleteTask.mutate(taskToDelete);
      setIsDeleteModalOpen(false);
      setTaskToDelete(null);
    }
  };

  const cancelDeleteTask = () => {
    setIsDeleteModalOpen(false);
    setTaskToDelete(null);
  };

  const handleCancelComment = () => {
    setCommentModalVisible(false);
  };

  const handleCancelTask = () => {
    setTaskModalVisible(false);
  };

  const handleCancelTimeLog = () => {
    setTimeLogModalVisible(false);
  };

  const handleTimeLogUpdate = () => {
    // TanStack Query will automatically refetch and update the cache
    setTimeLogModalVisible(false);
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewComment(e.target.value);
  };

  const handleViewTask = (task: Task) => {
    setCurrentTask(task);
    setTaskDetailModalVisible(true);
  };

  const handleTaskDetailUpdate = () => {
    // TanStack Query will automatically refetch and update the cache
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Tasks</h1>
        <div className="flex gap-3 items-center">
          <Segmented
            value={viewMode}
            onChange={(value) => setViewMode(value as 'table' | 'kanban')}
            options={[
              {
                label: 'Table',
                value: 'table',
                icon: <TableOutlined />,
              },
              {
                label: 'Kanban',
                value: 'kanban',
                icon: <AppstoreOutlined />,
              },
            ]}
          />
          {canCreateTask() && (
            <Button 
              type="primary" 
              onClick={handleCreateTask}
            >
              Create Task
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <TaskFilters
        searchText={searchText}
        selectedAssignee={selectedAssignee}
        selectedStatus={selectedStatus}
        selectedPriority={selectedPriority}
        dateRange={dateRange}
        users={users}
        onSearchTextChange={setSearchText}
        onAssigneeChange={setSelectedAssignee}
        onStatusChange={setSelectedStatus}
        onPriorityChange={setSelectedPriority}
        onDateRangeChange={setDateRange}
      />

      {viewMode === 'table' ? (
        <TaskTable
          tasks={tasks}
          loading={loading}
          baseUrl={baseUrl}
          canUpdateSpecificTask={canUpdateSpecificTask}
          canDeleteTask={canDeleteTask}
          onStatusChange={handleStatusChange}
          onTimeLogClick={handleTimeLogClick}
          onCommentClick={handleCommentClick}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
          onViewTask={handleViewTask}
        />
      ) : (
        <TaskKanban
          tasks={tasks}
          onStatusChange={handleStatusChange}
          onEdit={handleEditTask}
          onDelete={handleDeleteTask}
          onComment={handleCommentClick}
          onTimeLog={handleTimeLogClick}
          onView={handleViewTask}
          canDelete={canDeleteTask()}
          canUpdateTask={canUpdateSpecificTask}
        />
      )}

      <Modal
        title="Add Comment"
        open={commentModalVisible}
        onOk={handleCommentSubmit}
        onCancel={handleCancelComment}
      >
        <Input.TextArea
          value={newComment}
          onChange={handleCommentChange}
          rows={4}
          placeholder="Type your comment here..."
        />
      </Modal>

      <TaskModal
        visible={taskModalVisible}
        onCancel={handleCancelTask}
        onSubmit={handleTaskSubmit}
        initialValues={currentTask}
      />

      <TimeLogModal
        visible={timeLogModalVisible}
        onCancel={handleCancelTimeLog}
        task={currentTask}
        onUpdate={handleTimeLogUpdate}
      />

      <TaskDetailModal
        task={currentTask}
        visible={taskDetailModalVisible}
        onClose={() => {
          setTaskDetailModalVisible(false);
          setCurrentTask(null);
        }}
        onUpdate={handleTaskDetailUpdate}
      />

      <DeleteConfirmationModal
        visible={isDeleteModalOpen}
        onConfirm={confirmDeleteTask}
        onCancel={cancelDeleteTask}
        type="task"
        loading={deleteTask.isPending}
      />
    </div>
  );
};

export default memo(TasksPage);
