import { Response, NextFunction } from 'express';
import { dashboardService } from '../services/index.js';
import { AuthenticatedRequest } from '../types/index.js';

export const dashboardData = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user;
    const data = await dashboardService.getDashboardData(user);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};