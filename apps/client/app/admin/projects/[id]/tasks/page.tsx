"use client";
import React, { useState, useMemo } from "react";
import {
  Button,
  Input,
  Modal,
} from "antd";
import {
  PlusOutlined,
} from "@ant-design/icons";
import TaskModal from "@/components/admin/TaskModal";
import TimeLogModal from "@/components/admin/TimeLogModal";
import { TaskFilters, TaskTable } from "@/components/admin/tasks";
import { useAuth } from "@/context/AuthContext";
import { Task, TaskFilters as TaskFilterType } from "@/types/types";
import TaskDetailsDrawer from "@/components/admin/TaskDetailDrawer";
import { useParams } from "next/navigation";
import { useCanAccess } from "@/hooks/useCanAccess";
import { migrateTasks } from "@/utils/statusMigration";
import { useProjectTasks } from "@/hooks/queries/useTasks";
import { useUpdateTaskStatus, useDeleteTask } from "@/hooks/mutations/useTaskMutations";
import { useAddComment } from "@/hooks/mutations/useCommentMutations";
import DeleteConfirmationModal from "@/components/common/DeleteConfirmationModal";

const TasksPage = () => {
  const { users } = useAuth();
  const param = useParams();
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || "http://localhost:5000";
  const { canCreateTask, canDeleteTask, canUpdateSpecificTask } = useCanAccess();
  
  // Filter states
  const [searchText, setSearchText] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  
  // Modal states
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [timeLogModalVisible, setTimeLogModalVisible] = useState(false);
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [newComment, setNewComment] = useState("");
  const [drawerVisible, setDrawerVisible] = useState(false);

  // Build filters object for TanStack Query
  const filters = useMemo<TaskFilterType>(() => ({
    name: searchText || undefined,
    assignedTo: selectedAssignee || undefined,
    status: selectedStatus as any || undefined,
    priority: selectedPriority as any || undefined,
    dueDate: dateRange?.[0] || undefined,
  }), [searchText, selectedAssignee, selectedStatus, selectedPriority, dateRange]);

  // Fetch project tasks with TanStack Query
  const projectId = param.id as string;
  const { data: fetchedTasks = [], isLoading: loading } = useProjectTasks(projectId, filters);
  
  // Apply status migration to tasks
  const tasks = useMemo(() => migrateTasks(fetchedTasks), [fetchedTasks]);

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
    setIsModalVisible(true);
  };

  const handleTaskSubmit = () => {
    // TanStack Query will automatically refetch and update the cache
    setIsModalVisible(false);
    setCurrentTask(null);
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

  const handleTimeLogUpdate = () => {
    // TanStack Query will automatically refetch and update the cache
    setTimeLogModalVisible(false);
  };



  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Project Tasks</h1>
        {canCreateTask() && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentTask(null);
              setIsModalVisible(true);
            }}
          >
            Create Task
          </Button>
        )}
      </div>

      <TaskFilters
        searchText={searchText}
        selectedAssignee={selectedAssignee}
        selectedStatus={selectedStatus}
        selectedPriority={selectedPriority}
        dateRange={dateRange}
        users={users || []}
        onSearchTextChange={setSearchText}
        onAssigneeChange={setSelectedAssignee}
        onStatusChange={setSelectedStatus}
        onPriorityChange={setSelectedPriority}
        onDateRangeChange={setDateRange}
      />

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
      />

      <Modal
        title="Add Comment"
        open={commentModalVisible}
        onOk={handleCommentSubmit}
        onCancel={() => setCommentModalVisible(false)}
      >
        <Input.TextArea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          rows={4}
          placeholder="Type your comment here..."
        />
      </Modal>

      <TaskModal
        visible={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setCurrentTask(null);
        }}
        onSubmit={handleTaskSubmit}
        initialValues={currentTask}
      />

      <TimeLogModal
        visible={timeLogModalVisible}
        onCancel={() => setTimeLogModalVisible(false)}
        task={currentTask}
        onUpdate={handleTimeLogUpdate}
      />

      {currentTask && (
        <TaskDetailsDrawer
          task={currentTask}
          visible={drawerVisible}
          onClose={() => setDrawerVisible(false)}
          onCommentSubmit={handleCommentSubmit}
          onAttachmentUpload={async (file: File) => console.log("Uploading file:", file)}
        />
      )}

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

export default TasksPage;

