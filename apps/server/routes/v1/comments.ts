import express from 'express';
import { createComment, getComments, updateComment, deleteComment } from '../../controller/commentController.js';
import { authenticate } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = express.Router();

// Comment CRUD routes
router.get('/', authenticate, asyncHandler(getComments));
router.post('/', authenticate, asyncHandler(createComment));
router.put('/:id', authenticate, asyncHandler(updateComment));
router.delete('/:id', authenticate, asyncHandler(deleteComment));

export default router;