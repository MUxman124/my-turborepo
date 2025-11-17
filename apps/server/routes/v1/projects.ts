import express from 'express';
import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
} from '../../controller/projectController.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleAuth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = express.Router();

// Project CRUD routes
router.get('/', authenticate, asyncHandler(getProjects)); // All users can view their projects
router.post('/', authenticate, requireRole('admin', 'project_manager'), asyncHandler(createProject)); // Create (admin/PM only)
router.get('/:id', authenticate, asyncHandler(getProject)); // All users can view a project
router.put('/:id', authenticate, requireRole('admin', 'project_manager'), asyncHandler(updateProject)); // Update (admin/PM only)
router.delete('/:id', authenticate, requireRole('admin'), asyncHandler(deleteProject)); // Delete (admin only)

export default router;