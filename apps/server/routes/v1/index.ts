import express from 'express';
import userRoutes from './users.js';
import projectRoutes from './projects.js';
import taskRoutes from './tasks.js';
import commentRoutes from './comments.js';
import dashboardRoutes from './dashboard.js';

const router = express.Router();

// Mount all v1 routes
router.use('/users', userRoutes);
router.use('/auth', userRoutes); // Mount user routes under /auth for login/register
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);
router.use('/comments', commentRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;