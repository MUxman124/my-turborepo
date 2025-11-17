import mongoose from 'mongoose';
import Project from '../models/Project.js';
import User from '../models/User.js';
import { IProject } from '../types/index.js';
import logger from '../config/logger.js';

// Create a new project
export const createProject = async (projectData: any): Promise<IProject> => {
  const teamIds = projectData.team && Array.isArray(projectData.team) 
    ? projectData.team.map((id: string) => new mongoose.Types.ObjectId(id))
    : [];
  
  const project = new Project({
    ...projectData,
    team: teamIds
  });

  const savedProject = await project.save();
  
  // Add project to project manager's projects
  if (projectData.project_manager) {
    await User.findByIdAndUpdate(
      projectData.project_manager,
      { $push: { projects: savedProject._id } }
    );
  }

  // Add project to team members' projects
  if (teamIds.length > 0) {
    await User.updateMany(
      { _id: { $in: teamIds } },
      { $push: { projects: savedProject._id } }
    );
  }

  logger.info('Project created', { projectId: savedProject._id });
  return savedProject;
};


// Get projects with filters and pagination
export const getProjects = async (
  userId: string,
  userRole: string,
  filters: any = {},
  page: number = 1,
  limit: number = 10
) => {
  const filter: any = {};
  const userObjectId = new mongoose.Types.ObjectId(userId);

  // Role-based filtering
  if (userRole === 'developer' || userRole === 'tester') {
    // Developers and testers only see projects they're assigned to
    filter.team = { $in: [userObjectId] };
  } else if (userRole === 'project_manager') {
    // Project managers see projects they manage OR are part of the team
    filter.$or = [
      { project_manager: userObjectId },
      { team: { $in: [userObjectId] } }
    ];
  }
  // Admins see all projects (no filter needed)

  // Apply filters
  if (filters.startDate && filters.startDate !== 'undefined' && filters.startDate !== '') {
    filter.startDate = { $gte: new Date(filters.startDate) };
  }
  if (filters.endDate && filters.endDate !== 'undefined' && filters.endDate !== '') {
    filter.endDate = { $lte: new Date(filters.endDate) };
  }
  if (filters.project_manager && filters.project_manager !== '') {
    filter.project_manager = filters.project_manager;
  }
  if (filters.team && filters.team !== '') {
    const teamArray = Array.isArray(filters.team)
      ? filters.team
      : filters.team.split(',').map((id: string) => id.trim()).filter((id: string) => id !== '');
    if (teamArray.length > 0) {
      // Merge with role-based filter if exists
      if (filter.team) {
        filter.$and = [
          { team: filter.team },
          { team: { $in: teamArray } }
        ];
        delete filter.team;
      } else {
        filter.team = { $in: teamArray };
      }
    }
  }
  if (filters.status && filters.status !== '') {
    filter.status = filters.status;
  }
  if (filters.category && filters.category !== '') {
    filter.category = filters.category;
  }
  if (filters.name && filters.name !== '') {
    filter.name = { $regex: filters.name, $options: 'i' };
  }

  const skip = (page - 1) * limit;
  const [projects, totalProjects] = await Promise.all([
    Project.find(filter)
      .populate('project_manager')
      .populate({
        path: 'team',
        select: '-password -projects -createdAt -updatedAt -isActive'
      })
      .populate('tasks')
      .skip(skip)
      .limit(limit),
    Project.countDocuments(filter)
  ]);

  logger.info('Projects retrieved', { 
    userId, 
    userRole, 
    filter: JSON.stringify(filter), 
    count: projects.length,
    totalProjects 
  });
  
  return {
    projects,
    totalPages: Math.ceil(totalProjects / limit),
    currentPage: page,
    totalProjects
  };
};


// Get single project by ID
export const getProject = async (projectId: string): Promise<IProject> => {
  const project = await Project.findById(projectId)
    .populate('project_manager')
    .populate('team')
    .populate('tasks');
  
  if (!project) {
    throw new Error('Project not found');
  }

  return project;
};


// Update project
export const updateProject = async (projectId: string, updateData: any): Promise<IProject> => {
  const project = await Project.findByIdAndUpdate(
    projectId,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!project) {
    throw new Error('Project not found');
  }

  logger.info('Project updated', { projectId });
  return project;
};


// Delete project
export const deleteProject = async (projectId: string): Promise<void> => {
  const project = await Project.findByIdAndDelete(projectId);
  
  if (!project) {
    throw new Error('Project not found');
  }

  logger.info('Project deleted', { projectId });
};