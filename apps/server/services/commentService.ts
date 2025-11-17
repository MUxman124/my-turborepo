import Comment from '../models/Comments.js';
import { IComment } from '../types/index.js';
import logger from '../config/logger.js';

// Create a new comment
export const createComment = async (commentData: any): Promise<IComment> => {
  const comment = new Comment(commentData);
  const savedComment = await comment.save();
  logger.info('Comment created', { commentId: savedComment._id });
  return savedComment;
};


// Get comments, optionally filtered by task
export const getComments = async (taskId?: string): Promise<IComment[]> => {
  const query = taskId ? { task: taskId } : {};
  const comments = await Comment.find(query)
    .populate('user', 'name email profilePicture')
    .populate('task', 'name')
    .sort({ createdAt: -1 });

  logger.info('Comments retrieved', { count: comments.length, taskId });
  return comments;
};


// Update comment
export const updateComment = async (commentId: string, updateData: any): Promise<IComment> => {
  const comment = await Comment.findByIdAndUpdate(
    commentId,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!comment) {
    throw new Error('Comment not found');
  }

  logger.info('Comment updated', { commentId });
  return comment;
};


// Delete comment
export const deleteComment = async (commentId: string): Promise<void> => {
  const comment = await Comment.findByIdAndDelete(commentId);
  
  if (!comment) {
    throw new Error('Comment not found');
  }

  logger.info('Comment deleted', { commentId });
};