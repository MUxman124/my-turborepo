import { Response, NextFunction } from 'express';
import { projectService } from '../services/index.js';
import { AuthenticatedRequest } from '../types/index.js';

export const createProject = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { dates, ...rest } = req.body;
    const user = req.user;

    // Role-based creation check - only admins and project managers can create projects
    if (user?.role === 'developer' || user?.role === 'tester') {
      res.status(403).json({ message: 'Access denied. Only admins and project managers can create projects.' });
      return;
    }
    
    const projectData = {
      ...rest,
      startDate: new Date(dates[0]),
      endDate: new Date(dates[1])
    };

    const project = await projectService.createProject(projectData);
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    const userId = req.user._id;
    const { page = 1, limit = 10, startDate, endDate, team, category, project_manager, status, name } = req.query;
    
    const pageNum = Number(page);
    const limitNum = Number(limit);

    const filters = {
      startDate: startDate as string,
      endDate: endDate as string,
      team: team as string | string[],
      category: category as string,
      project_manager: project_manager as string,
      status: status as string,
      name: name as string
    };

    const result = await projectService.getProjects(
      userId,
      req.user.role,
      filters,
      pageNum,
      limitNum
    );

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await projectService.getProject(id);
    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params || req.body;
    const updateData = req.body;
    const user = req.user;

    // Get the project first to check ownership
    const existingProject = await projectService.getProject(id);
    if (!existingProject) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    // Role-based update check
    if (user?.role === 'developer' || user?.role === 'tester') {
      res.status(403).json({ message: 'Access denied. Only admins and project managers can update projects.' });
      return;
    }

    // Project managers can only update their own projects
    if (user?.role === 'project_manager') {
      // Check if the user is the project manager
      if (existingProject.project_manager?._id !== user._id) {
        res.status(403).json({ message: 'Access denied. You can only update your own projects.' });
        return;
      }
    }

    // Convert date strings to Date objects if provided
    if (updateData.startDate) {
      updateData.startDate = new Date(updateData.startDate);
    }
    if (updateData.endDate) {
      updateData.endDate = new Date(updateData.endDate);
    }

    const project = await projectService.updateProject(id, updateData);
    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params || req.body;
    const user = req.user;

    // Role-based deletion check - only admins can delete projects
    if (user?.role !== 'admin') {
      res.status(403).json({ message: 'Access denied. Only admins can delete projects.' });
      return;
    }

    await projectService.deleteProject(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};