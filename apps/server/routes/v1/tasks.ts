import express from 'express';
import { addTask, getTasks, getTask, updateTask, deleteTask, getAllTasks, addTimeLog, deleteTimeLog } from '../../controller/taskController.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleAuth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = express.Router();

// Task routes
router.get('/', authenticate, asyncHandler(getAllTasks)); // Get tasks based on user role
router.post('/', authenticate, requireRole('admin', 'project_manager'), asyncHandler(addTask)); // Create new task (admin/PM only)
router.get('/project/:projectId', authenticate, asyncHandler(getTasks)); // Get tasks by project ID
router.get('/:id', authenticate, asyncHandler(getTask)); // Get specific task
router.put('/:id', authenticate, asyncHandler(updateTask)); // Update task
router.delete('/:id', authenticate, requireRole('admin', 'project_manager'), asyncHandler(deleteTask)); // Delete task (admin/PM only)

// Time log routes
router.post('/:id/timelogs', authenticate, asyncHandler(addTimeLog)); // Add time log to task
router.delete('/:id/timelogs/:timeLogId', authenticate, asyncHandler(deleteTimeLog)); // Delete time log from task

export default router;