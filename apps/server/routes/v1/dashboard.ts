import express from 'express';
import { dashboardData } from '../../controller/dashboardController.js';
import { authenticate } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = express.Router();

// Dashboard routes - accessible to all authenticated users
router.get('/', authenticate, asyncHandler(dashboardData));

// Admin dashboard route (alias for clarity)
router.get('/admin', authenticate, asyncHandler(dashboardData));

export default router;