import { Response, NextFunction } from 'express';
import { commentService } from '../services/index.js';
import { AuthenticatedRequest } from '../types/index.js';

export const createComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    const userId = req.user._id;
    const { text, taskId } = req.body;
    
    const commentData = {
      text,
      user: userId,
      task: taskId
    };

    const comment = await commentService.createComment(commentData);
    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
};

export const getComments = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { taskId } = req.query;
    const comments = await commentService.getComments(taskId as string);
    res.status(200).json({ success: true, comments });
  } catch (error) {
    next(error);
  }
};

export const getComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    // For single comment, we can use getComments and filter
    const comments = await commentService.getComments();
    const comment = comments.find((c: any) => c._id === id);
    
    if (!comment) {
      res.status(404).json({ message: 'Comment not found' });
      return;
    }

    res.status(200).json(comment);
  } catch (error) {
    next(error);
  }
};

export const updateComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const comment = await commentService.updateComment(id, req.body);
    res.status(200).json(comment);
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    await commentService.deleteComment(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};