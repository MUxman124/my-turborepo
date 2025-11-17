import { Response, NextFunction } from 'express';
import { taskService } from '../services/index.js';
import { AuthenticatedRequest } from '../types/index.js';

export const addTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { dueDate, ...rest } = req.body;
    const user = req.user;

    // Role-based creation check
    if (user?.role === 'developer' || user?.role === 'tester') {
      res.status(403).json({ message: 'Access denied. Only admins and project managers can create tasks.' });
      return;
    }

    const taskData = {
      ...rest,
      dueDate: new Date(dueDate)
    };

    const task = await taskService.createTask(taskData);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id, projectId } = req.params;
    const user = req.user;
    // Try to get projectId first (for /project/:projectId route), fallback to id (for /:id route)
    const projectIdentifier = projectId || id;
    const tasks = await taskService.getTasks(projectIdentifier, user);
    res.status(200).json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

export const getTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const task = await taskService.getTask(id);
    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

export const getAllTasks = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user;
    const {
      name,
      assignedTo,
      status,
      priority,
      startDate,
      endDate
    } = req.query;

    const filters: any = {};

    // Add filters based on query parameters
    if (name) filters.name = { $regex: name, $options: 'i' };
    if (assignedTo) filters.assignedTo = assignedTo;
    if (status) filters.status = status;
    if (priority) filters.priority = priority;
    if (startDate || endDate) {
      filters.dueDate = {};
      if (startDate) filters.dueDate.$gte = new Date(startDate as string);
      if (endDate) filters.dueDate.$lte = new Date(endDate as string);
    }

    const tasks = await taskService.getAllTasks(user, filters);
    res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const user = req.user;

    // Get the task first to check permissions
    const existingTask = await taskService.getTask(id);
    if (!existingTask) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    // Role-based update check
    if (user?.role === 'developer' || user?.role === 'tester') {
      // Regular users can only update their own tasks
      const assignedToId = typeof existingTask.assignedTo === 'string'
        ? existingTask.assignedTo
        : (existingTask.assignedTo as any)?._id?.toString();
      console.log('Server permission check:', {
        userRole: user?.role,
        userId: user?._id?.toString(),
        taskId: id,
        assignedTo: existingTask.assignedTo,
        assignedToId,
        isAssigned: assignedToId === user?._id?.toString()
      });
      if (assignedToId !== user?._id?.toString()) {
        res.status(403).json({ message: 'Access denied. You can only update your own tasks.' });
        return;
      }
    }

    // Convert date string to Date object if provided
    if (updateData.dueDate) {
      updateData.dueDate = new Date(updateData.dueDate);
    }

    const task = await taskService.updateTask(id, updateData);
    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const user = req.user;

    // Get the task first to check permissions
    const existingTask = await taskService.getTask(id);
    if (!existingTask) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    // Role-based deletion check
    if (user?.role === 'developer' || user?.role === 'tester') {
      res.status(403).json({ message: 'Access denied. Only admins and project managers can delete tasks.' });
      return;
    }

    // Project managers can only delete tasks in their projects
    if (user?.role === 'project_manager') {
      // Check if the task belongs to a project managed by this user
      // This requires checking the project_manager of the task's project
      const Project = await import('../models/Project.js').then(m => m.default);
      const project = await Project.findById(existingTask.project);

      if (!project || project.project_manager?.toString() !== user._id) {
        res.status(403).json({ message: 'Access denied. You can only delete tasks in your own projects.' });
        return;
      }
    }

    await taskService.deleteTask(id);
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const addTimeLog = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { user: bodyUser, hours, description, date } = req.body;
    const currentUser = req.user;

    // Determine which user the time log should be attributed to
    const isAdmin = currentUser?.role === 'admin';
    const targetUserId = isAdmin
      ? (bodyUser || currentUser?._id)
      : currentUser?._id; // Non-admins can only create logs for themselves

    const timeLogData = {
      user: targetUserId,
      hours,
      description,
      date: date ? new Date(date) : new Date()
    };

    const task = await taskService.addTimeLog(id, timeLogData);
    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

export const deleteTimeLog = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id, timeLogId } = req.params;
    const user = req.user;

    // Get the task to check permissions
    const existingTask = await taskService.getTask(id);
    if (!existingTask) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    // Find the time log
    const timeLog = existingTask.timeLogs?.find((log: any) => log._id?.toString() === timeLogId);
    if (!timeLog) {
      res.status(404).json({ message: 'Time log not found' });
      return;
    }

    // Only admin or the user who created the time log can delete it
    const timeLogUserId = typeof timeLog.user === 'string' ? timeLog.user : (timeLog.user as any)?._id;
    if (user?.role !== 'admin' && timeLogUserId !== user?._id) {
      res.status(403).json({ message: 'Access denied. You can only delete your own time logs.' });
      return;
    }

    const task = await taskService.deleteTimeLog(id, timeLogId);
    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};