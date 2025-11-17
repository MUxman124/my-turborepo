import Task from '../models/Task.js';
import { ITask, IUser } from '../types/index.js';
import logger from '../config/logger.js';

// Create a new task
export const createTask = async (taskData: any): Promise<ITask> => {
  const task = new Task(taskData);
  const savedTask = await task.save();
  logger.info('Task created', { taskId: savedTask._id });
  return savedTask;
};


// Get tasks by project ID (role-based)
export const getTasks = async (projectId: string, user?: IUser): Promise<ITask[]> => {
  let query: any = { project: projectId };

  // Role-based filtering
  if (user) {
    if (user.role === 'developer' || user.role === 'tester') {
      // Developers and testers only see tasks assigned to them
      query.assignedTo = user._id;
    }
    // Admins and project managers see all tasks in the project (no additional filter)
  }

  const tasks = await Task.find(query)
    .populate('assignedTo', 'name email profilePicture')
    .populate('team', 'name email profilePicture')
    .populate('timeLogs.user', 'name email profilePicture')
    .populate('comments');

  logger.info('Tasks retrieved', { projectId, userRole: user?.role, filter: JSON.stringify(query), count: tasks.length });
  return tasks;
};


// Get single task by ID
export const getTask = async (taskId: string): Promise<ITask> => {
  const task = await Task.findById(taskId)
    .populate('assignedTo', 'name email profilePicture')
    .populate('project', 'name')
    .populate('team', 'name email profilePicture')
    .populate('timeLogs.user', 'name email profilePicture')
    .populate('comments');

  if (!task) {
    throw new Error('Task not found');
  }

  return task;
};


// Get all tasks (role-based)
export const getAllTasks = async (user?: IUser, filters: any = {}): Promise<ITask[]> => {
  let query: any = { ...filters };

  // Role-based filtering
  if (user) {
    if (user.role === 'admin') {
      // Admins can see all tasks
      query = { ...filters };
    } else if (user.role === 'project_manager') {
      // Project managers can see all tasks in their projects
      // TODO: Filter by projects they manage - for now showing all
      query = { ...filters };
    } else if (user.role === 'developer' || user.role === 'tester') {
      // Developers and testers only see tasks assigned to them
      query = { ...filters, assignedTo: user._id };
    }
  }

  const tasks = await Task.find(query)
    .populate('assignedTo', 'name email profilePicture')
    .populate('project', 'name')
    .populate('team', 'name email profilePicture')
    .populate('timeLogs.user', 'name email profilePicture')
    .populate('comments');

  logger.info('All tasks retrieved', { userRole: user?.role, filter: JSON.stringify(query), count: tasks.length });
  return tasks;
};


// Update task
export const updateTask = async (taskId: string, updateData: any): Promise<ITask> => {
  const task = await Task.findByIdAndUpdate(
    taskId,
    { $set: updateData },
    { new: true, runValidators: true }
  )
    .populate('assignedTo', 'name email profilePicture')
    .populate('project', 'name')
    .populate('team', 'name email profilePicture')
    .populate('timeLogs.user', 'name email profilePicture')
    .populate('comments');

  if (!task) {
    throw new Error('Task not found');
  }

  logger.info('Task updated', { taskId });
  return task;
};


// Delete task
export const deleteTask = async (taskId: string): Promise<void> => {
  const task = await Task.findByIdAndDelete(taskId);

  if (!task) {
    throw new Error('Task not found');
  }

  logger.info('Task deleted', { taskId });
};


// Add time log to task
export const addTimeLog = async (taskId: string, timeLogData: any): Promise<ITask> => {
  const task = await Task.findById(taskId);

  if (!task) {
    throw new Error('Task not found');
  }

  // Add the time log to the task
  task.timeLogs = task.timeLogs || [];
  task.timeLogs.push(timeLogData);

  const savedTask = await task.save();

  // Populate the task with user details
  const populatedTask = await Task.findById(savedTask._id)
    .populate('assignedTo', 'name email profilePicture')
    .populate('project', 'name')
    .populate('team', 'name email profilePicture')
    .populate('timeLogs.user', 'name email profilePicture')
    .populate('comments');

  logger.info('Time log added to task', { taskId, hours: timeLogData.hours });
  return populatedTask!;
};


// Delete time log from task
export const deleteTimeLog = async (taskId: string, timeLogId: string): Promise<ITask> => {
  const task = await Task.findById(taskId);

  if (!task) {
    throw new Error('Task not found');
  }

  // Remove the time log
  task.timeLogs = task.timeLogs?.filter((log: any) => log._id?.toString() !== timeLogId) || [];

  const savedTask = await task.save();

  // Populate the task with user details
  const populatedTask = await Task.findById(savedTask._id)
    .populate('assignedTo', 'name email profilePicture')
    .populate('project', 'name')
    .populate('team', 'name email profilePicture')
    .populate('timeLogs.user', 'name email profilePicture')
    .populate('comments');

  logger.info('Time log deleted from task', { taskId, timeLogId });
  return populatedTask!;
};