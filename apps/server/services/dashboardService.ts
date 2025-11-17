import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Comment from '../models/Comments.js';
import logger from '../config/logger.js';
import { IUser } from '../types/index.js';

interface DashboardData {
  totalUsers?: number;
  totalProjects: number;
  totalTasks: number;
  totalComments?: number;
  activeProjects?: number;
  completedProjects?: number;
  pendingTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  developers?: number;
  projects?: number;
  myProjects?: number;
  tasksToShow: any[];
  recentProjects?: any[];
  recentTasks?: any[];
  usersByRole?: {
    admin: number;
    project_manager: number;
    developer: number;
    tester: number;
  };
  tasksByStatus?: {
    backlog: number;
    todo: number;
    in_progress: number;
    in_review: number;
    testing: number;
    ready_for_deployment: number;
    done: number;
  };
}

// Get dashboard data with statistics
export const getDashboardData = async (user?: IUser): Promise<DashboardData> => {
  if (!user) {
    throw new Error('User not authenticated');
  }
  
  // Filter data based on user role
  const isAdmin = user?.role === 'admin';
  const isProjectManager = user?.role === 'project_manager';
  
  // Task filter based on role
  let taskFilter: any = {};
  if (isAdmin) {
    // Admins can see all tasks
    taskFilter = {};
  } else if (isProjectManager) {
    // Project managers can see tasks in their projects
    const userProjects = await Project.find({ project_manager: user._id }).select('_id');
    const projectIds = userProjects.map(p => p._id);
    taskFilter = projectIds.length > 0 ? { project: { $in: projectIds } } : { assignedTo: user._id };
  } else {
    // Regular users only see their assigned tasks
    taskFilter = { assignedTo: user._id };
  }
  
  const projectFilter = isProjectManager ? { project_manager: user._id } : {};
  
  // Get tasks for this user
  const [
    totalTasksResult,
    completedTasksResult,
    inProgressTasksResult,
    overdueTasksResult
  ] = await Promise.all([
    Task.countDocuments(taskFilter),
    Task.countDocuments({ ...taskFilter, status: 'done' }),
    Task.countDocuments({ ...taskFilter, status: 'in_progress' }),
    Task.countDocuments({ 
      ...taskFilter, 
      dueDate: { $lt: new Date() }, 
      status: { $ne: 'done' }
    })
  ]);

  // Debug logging
  logger.info('Dashboard task counts', { 
    user: user.email, 
    role: user.role, 
    taskFilter, 
    totalTasks: totalTasksResult,
    completedTasks: completedTasksResult,
    inProgressTasks: inProgressTasksResult
  });

  const totalTasks = totalTasksResult;
  const completedTasks = completedTasksResult;
  const inProgressTasks = inProgressTasksResult;
  const overdueTasks = overdueTasksResult;
  const pendingTasks = totalTasks - completedTasks;

  // Get projects the user is assigned to
  const myProjectsCount = await User.findById(user?._id)
    .populate('projects')
    .then(user => user?.projects?.length || 0);

  // Get user's tasks with details
  const tasksToShow = await Task.find(taskFilter)
    .populate('assignedTo', 'name profilePicture')
    .populate('project', 'name')
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  // Get task status breakdown
  const tasksByStatus = {
    backlog: await Task.countDocuments({ ...taskFilter, status: 'backlog' }),
    todo: await Task.countDocuments({ ...taskFilter, status: 'todo' }),
    in_progress: inProgressTasks,
    in_review: await Task.countDocuments({ ...taskFilter, status: 'in_review' }),
    testing: await Task.countDocuments({ ...taskFilter, status: 'testing' }),
    ready_for_deployment: await Task.countDocuments({ ...taskFilter, status: 'ready_for_deployment' }),
    done: completedTasks
  };

  let dashboardData: DashboardData = {
    totalTasks,
    completedTasks,
    inProgressTasks,
    overdueTasks,
    pendingTasks,
    myProjects: myProjectsCount,
    tasksToShow,
    tasksByStatus
  };

  // Add admin/PM specific data
  if (isAdmin || isProjectManager) {
    const [
      totalUsersResult,
      totalProjectsResult, 
      totalCommentsResult
    ] = await Promise.all([
      isAdmin ? User.countDocuments() : 0,
      Project.countDocuments(projectFilter),
      0 // Comment count
    ]);

    const [activeProjects, completedProjects] = await Promise.all([
      Project.countDocuments({ ...projectFilter, status: 'active' }),
      Project.countDocuments({ ...projectFilter, status: 'completed' })
    ]);

    // Get recent projects and tasks for admin/PM
    const [recentProjects, recentTasks] = await Promise.all([
      Project.find(projectFilter)
        .populate('project_manager', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Task.find(taskFilter)
        .populate('assignedTo', 'name')
        .populate('project', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    // Get user counts by role (only for admins)
    let userRoleStats = {
      admin: 0,
      project_manager: 0,
      developer: 0,
      tester: 0
    };

    if (isAdmin) {
      const usersByRole = await User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        }
      ]);

      usersByRole.forEach(role => {
        if (role._id in userRoleStats) {
          userRoleStats[role._id as keyof typeof userRoleStats] = role.count;
        }
      });
    }

    dashboardData = {
      ...dashboardData,
      totalUsers: totalUsersResult,
      totalProjects: totalProjectsResult,
      projects: totalProjectsResult,
      developers: isProjectManager ? 0 : isAdmin ? await User.countDocuments({ role: 'developer' }) : 0,
      activeProjects,
      completedProjects,
      recentProjects,
      recentTasks,
      usersByRole: userRoleStats
    };
  }

  logger.info('Dashboard data retrieved');
  return dashboardData;
};