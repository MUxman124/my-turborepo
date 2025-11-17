import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/index.js';

export type UserRole = 'admin' | 'project_manager' | 'developer' | 'tester';

// Define role-based permissions
const rolePermissions: Record<UserRole, string[]> = {
  admin: [
    'manage_users',
    'manage_projects',
    'manage_tasks',
    'manage_comments',
    'view_dashboard',
    'delete_any',
    'edit_any',
  ],
  project_manager: [
    'manage_projects',
    'manage_tasks',
    'manage_comments',
    'view_dashboard',
    'create_tasks',
    'edit_own_projects',
  ],
  developer: [
    'manage_tasks',
    'manage_comments',
    'view_dashboard',
    'create_comments',
    'update_own_tasks',
  ],
  tester: [
    'manage_comments',
    'view_dashboard',
    'create_comments',
    'report_bugs',
  ],
};

export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Authentication required.' });
        return;
      }

      const userRole = req.user.role as UserRole;
      
      if (!allowedRoles.includes(userRole)) {
        res.status(403).json({ 
          message: `Access denied. Required roles: ${allowedRoles.join(', ')}. Your role: ${userRole}` 
        });
        return;
      }

      next();
    } catch (error) {
      console.error('Role auth error:', error);
      res.status(500).json({ message: 'Internal server error.' });
    }
  };
};

export const requirePermission = (permission: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Authentication required.' });
        return;
      }

      const userRole = req.user.role as UserRole;
      const permissions = rolePermissions[userRole] || [];

      if (!permissions.includes(permission)) {
        res.status(403).json({ 
          message: `Access denied. Permission required: ${permission}` 
        });
        return;
      }

      next();
    } catch (error) {
      console.error('Permission auth error:', error);
      res.status(500).json({ message: 'Internal server error.' });
    }
  };
};

export { rolePermissions };
