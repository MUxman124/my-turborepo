import express from 'express';
import Task from '../../models/Task.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleAuth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = express.Router();

const STATUS_MIGRATION_MAP: Record<string, string> = {
  'not_started': 'todo',
  'in_progress': 'in_progress',
  'completed': 'done',
  'on_hold': 'backlog',
};

// Migration endpoint - only admins can access
router.post('/migrate-task-statuses', authenticate, requireRole('admin'), asyncHandler(async (req, res) => {
  const tasks = await Task.find({});
  let updatedCount = 0;

  for (const task of tasks) {
    const oldStatus = task.status;
    const newStatus = STATUS_MIGRATION_MAP[oldStatus];

    if (newStatus && newStatus !== oldStatus) {
      await Task.updateOne(
        { _id: task._id },
        { $set: { status: newStatus } }
      );
      updatedCount++;
    }
  }

  res.json({
    success: true,
    message: 'Task statuses migrated successfully',
    totalTasks: tasks.length,
    updatedTasks: updatedCount,
  });
}));

export default router;
