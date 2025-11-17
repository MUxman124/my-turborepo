import { useAuth } from "@/context/AuthContext";
import { Task } from "@/types/types";

export function useCanAccess() {
  const { user } = useAuth();

  const canManageUsers = () => user?.role === "admin";

  const canCreateTask = () => user?.role === "admin" || user?.role === "project_manager";

  const canDeleteTask = () => user?.role === "admin" || user?.role === "project_manager";

  const canUpdateTask = () => {
    // All authenticated users can update, but restrictions are in controller
    return !!user;
  };

  const canUpdateSpecificTask = (task: Task) => {
    if (!user) return false;
    
    // Admins and project managers can update any task
    if (user.role === "admin" || user.role === "project_manager") {
      return true;
    }
    
    // Developers and testers can only update their own tasks
    const assignedToId = typeof task.assignedTo === 'string' 
      ? task.assignedTo 
      : task.assignedTo?._id;
    
    console.log('canUpdateSpecificTask check:', {
      userRole: user.role,
      userId: user._id,
      taskId: task._id,
      assignedTo: task.assignedTo,
      assignedToId,
      isAssigned: assignedToId === user._id
    });
    
    return assignedToId === user._id;
  };

  const canCreateProject = () => user?.role === "admin" || user?.role === "project_manager";

  const canDeleteProject = () => user?.role === "admin";

  const canUpdateProject = () => user?.role === "admin" || user?.role === "project_manager";

  const hasRole = (...roles: string[]) => user && roles.includes(user.role);

  return {
    canManageUsers,
    canCreateTask,
    canDeleteTask,
    canUpdateTask,
    canUpdateSpecificTask,
    canCreateProject,
    canDeleteProject,
    canUpdateProject,
    hasRole,
  };
}
