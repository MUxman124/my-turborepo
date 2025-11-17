// User Role Types
export type UserRole = 'admin' | 'project_manager' | 'team_lead' | 'developer' | 'tester';
export type ProjectStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'testing' | 'ready_for_deployment' | 'done';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'testing' | 'ready_for_deployment' | 'done';
export type TaskPriority = 'Low' | 'Medium' | 'High';
export type ProjectCategory = 'web' | 'mobile' | 'desktop' | 'other';

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrev: boolean;
    limit: number;
  };
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterResponse {
  user: User;
  token: string;
}

export interface DashboardStats {
  // Common fields
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  pendingTasks?: number;
  tasksToShow: Task[];
  
  // Admin-specific fields
  totalUsers?: number;
  totalProjects?: number;
  projects?: number; // Alias for totalProjects
  developers?: number;
  activeProjects?: number;
  completedProjects?: number;
  usersByRole?: {
    admin: number;
    project_manager: number;
    developer: number;
    tester: number;
  };
  recentProjects?: any[];
  recentTasks?: any[];
  
  // User-specific fields
  tasks?: number; // User's total tasks
  myProjects?: number;
  thisWeekCompleted?: number;
  currentStreak?: number;
  performanceScore?: number;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormData {
  fullName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

// Component Props Types
export interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  onIconClick?: () => void;
  helperText?: string;
}

export interface ErrorAlertProps {
  message: string;
  className?: string;
}

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  fullScreen?: boolean;
  text?: string;
  overlay?: boolean;
  spinning?: boolean;
  children?: React.ReactNode;
}

// Modal and Drawer Props
export interface BaseModalProps {
  visible: boolean;
  onCancel: () => void;
  loading?: boolean;
}

export interface ProjectModalProps extends BaseModalProps {
  onSubmit: (data: CreateProjectData | UpdateProjectData) => void;
  initialValues?: Partial<Project>;
  title?: string;
}

export interface TaskModalProps extends BaseModalProps {
  onSubmit: (data: CreateTaskData | UpdateTaskData) => void;
  initialValues?: Partial<Task>;
  title?: string;
}

// Drawer props are defined locally in components; keep domain types centralized here

export interface Comment {
  _id: string;
  text: string;
  user: User;
  task: string; // Task ID
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

// Comment creation DTO
export interface CreateCommentData {
  text: string;
  taskId: string;
}

 export interface Project {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  project_manager: User;
  team: User[];
  tasks: Task[];
  startDate: string;
  endDate: string;
  tags: string[];
  category: ProjectCategory;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

// Project creation/update DTOs
export interface CreateProjectData {
  name: string;
  description: string;
  project_manager: string;
  team: string[];
  category: ProjectCategory;
  startDate: string;
  endDate: string;
  tags?: string[];
  status?: ProjectStatus;
}

export interface UpdateProjectData extends Partial<CreateProjectData> {
  _id: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  password?: string; // Optional for security - shouldn't be exposed in frontend
  role: UserRole;
  projects: string[];
  profilePicture: string | null;
  isActive: boolean;
  jobTitle?: string;
  phone?: string;
  address?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

// User without sensitive data for frontend use
export interface SafeUser extends Omit<User, 'password'> {
  password?: never;
}

export interface TimeLog {
  _id?: string;
  user: string | User;
  hours: number;
  description: string;
  date: string;
  createdAt?: string;
}

export interface Task {
  _id: string;
  name: string;
  description: string;
  dueDate: string;
  assignedTo: string | User; // User object when populated, string when not
  team?: User[]; // populated team members
  priority: TaskPriority;
  status: TaskStatus;
  project?: string | Project; // Project object when populated, string when not
  comments?: Comment[];
  attachments?: { name?: string; url?: string; uploadDate?: string }[];
  estimatedHours?: number;
  actualHours?: number;
  timeLogs?: TimeLog[];
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

// Task creation/update DTOs
export interface CreateTaskData {
  name: string;
  description: string;
  assignedTo: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  project: string;
  estimatedHours?: number;
}

export interface UpdateTaskData extends Partial<CreateTaskData> {
  _id: string;
  actualHours?: number;
}

// Utility Types
export type EntityId = string;
export type Timestamp = string;

// Table Column Types
export interface TableColumn<T = unknown> {
  title: string;
  dataIndex: keyof T;
  key: string;
  render?: (value: unknown, record: T, index: number) => React.ReactNode;
  sorter?: boolean | ((a: T, b: T) => number);
  width?: number;
  fixed?: 'left' | 'right';
}

// Filter and Search Types
export interface ProjectFilters {
  name?: string;
  status?: ProjectStatus;
  category?: ProjectCategory;
  project_manager?: EntityId;
  team?: EntityId[];
  startDate?: string;
  endDate?: string;
}

export interface TaskFilters {
  name?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedTo?: EntityId;
  project?: EntityId;
  dueDate?: string;
}

export interface UserFilters {
  name?: string;
  email?: string;
  role?: UserRole;
  isActive?: boolean;
}

// Hook Return Types
export interface UseAsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  execute: (...args: unknown[]) => Promise<T | undefined>;
  reset: () => void;
}

export interface UseFormState<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isValid: boolean;
  isSubmitting: boolean;
}

// Event Handler Types
export type ChangeHandler<T = string> = (value: T) => void;
export type SubmitHandler<T> = (data: T) => void | Promise<void>;
export type ClickHandler = () => void;
export type AsyncClickHandler = () => Promise<void>;

// Authentication Types
export interface AuthState {
  user: SafeUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  isInitialized: boolean;
}

export interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (updatedData: Partial<SafeUser>) => void;
  users: SafeUser[] | null;
  setUsers: React.Dispatch<React.SetStateAction<SafeUser[] | null>>;
}

// Error Types
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: Record<string, unknown>;
}

export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

// Theme and UI Types
export type ThemeMode = 'light' | 'dark' | 'system';
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'link';
export type ButtonSize = 'small' | 'medium' | 'large';
export type AlertType = 'success' | 'info' | 'warning' | 'error';

// Generic Types for Reusability
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Database Entity Base
export interface BaseEntity {
  _id: EntityId;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  __v?: number;
}

// Re-export commonly used React types
export type { FC, ReactNode, ComponentProps, PropsWithChildren } from 'react';
