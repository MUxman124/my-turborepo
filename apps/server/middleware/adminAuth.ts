import jwt from 'jsonwebtoken';
import { Response, NextFunction } from 'express';
import User from '../models/User.js';
import { AuthenticatedRequest } from '../types/index.js';

export const adminAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Check if Authorization header exists
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      res.status(401).json({ message: 'No authorization token provided.' });
      return;
    }

    // Verify token format
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Invalid token format.' });
      return;
    }

    const token = authHeader.replace('Bearer ', '');

    // Verify and decode token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string) as { id: string };
    if (!decoded.id) {
      res.status(401).json({ message: 'Invalid token.' });
      return;
    }

    // Find user and check if they still exist
    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401).json({ message: 'User not found.' });
      return;
    }

    // Check if user is active
    if (!user.isActive) {
      res.status(401).json({ message: 'User account is deactivated.' });
      return;
    }

    // Verify admin role
    if (user.role !== 'admin') {
      res.status(403).json({ message: 'Access denied. Admin privileges required.' });
      return;
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: 'Invalid token.' });
      return;
    }
    console.error('Error in adminAuth middleware:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};