// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
} as const;

// Authentication
export const AUTH_CONFIG = {
  TOKEN_KEY: 'token',
  TOKEN_EXPIRY_DAYS: 7,
  REFRESH_THRESHOLD: 5 * 60 * 1000, // 5 minutes
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
} as const;

// UI Constants
export const UI_CONFIG = {
  DEBOUNCE_DELAY: 300,
  THROTTLE_DELAY: 1000,
  ANIMATION_DURATION: 200,
  TOAST_DURATION: 5000,
  MODAL_ANIMATION_DURATION: 300,
} as const;

// Pagination
export const PAGINATION_CONFIG = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  MAX_PAGE_SIZE: 100,
} as const;

// File Upload
export const FILE_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  MAX_FILES_PER_UPLOAD: 10,
} as const;

// Validation
export const VALIDATION_CONFIG = {
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 20,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 1000,
  TITLE_MAX_LENGTH: 100,
  EMAIL_MAX_LENGTH: 254,
} as const;

// Status Options
export const STATUS_OPTIONS = {
  PROJECT: [
    { label: 'Planning', value: 'planning', color: 'default' },
    { label: 'Active', value: 'active', color: 'processing' },
    { label: 'On Hold', value: 'on_hold', color: 'warning' },
    { label: 'Completed', value: 'completed', color: 'success' },
    { label: 'Cancelled', value: 'cancelled', color: 'error' },
  ],
  TASK: [
    { label: 'Backlog', value: 'backlog', color: 'default' },
    { label: 'To Do', value: 'todo', color: 'default' },
    { label: 'In Progress', value: 'in_progress', color: 'processing' },
    { label: 'In Review', value: 'in_review', color: 'purple' },
    { label: 'Testing / QA', value: 'testing', color: 'warning' },
    { label: 'Ready for Deployment', value: 'ready_for_deployment', color: 'cyan' },
    { label: 'Done', value: 'done', color: 'success' },
  ],
} as const;

// Priority Options
export const PRIORITY_OPTIONS = [
  { label: 'Low', value: 'Low', color: 'green' },
  { label: 'Medium', value: 'Medium', color: 'orange' },
  { label: 'High', value: 'High', color: 'red' },
] as const;

// Category Options
export const CATEGORY_OPTIONS = [
  { label: 'Web Development', value: 'web' },
  { label: 'Mobile App', value: 'mobile' },
  { label: 'Desktop App', value: 'desktop' },
  { label: 'Other', value: 'other' },
] as const;

// User Role Options
export const ROLE_OPTIONS = [
  { label: 'Admin', value: 'admin' },
  { label: 'Project Manager', value: 'project_manager' },
  { label: 'Team Lead', value: 'team_lead' },
  { label: 'Developer', value: 'developer' },
] as const;

// Navigation Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/admin/dashboard',
  ADMIN_DASHBOARD: '/admin/dashboard',
  PROJECTS: '/admin/projects',
  TASKS: '/admin/tasks',
  USERS: '/admin/users',
  PROFILE: '/admin/profile',
  SETTINGS: '/admin/settings',
  USER_DASHBOARD: '/dashboard',
  USER_PROJECTS: '/projects',
  USER_TASKS: '/tasks',
  CALENDAR: '/calendar',
  TIMESHEET: '/timesheet',
  PROJECT_DETAILS: (id: string) => `/admin/projects/${id}`,
  PROJECT_TASKS: (id: string) => `/admin/projects/${id}/tasks`,
  TASK_DETAILS: (id: string) => `/admin/tasks/${id}`,
  USER_PROFILE: (id: string) => `/profile`,
  ADMIN_USER_PROFILE: (id: string) => `/admin/users/${id}`,
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_PREFERENCES: 'user_preferences',
  THEME: 'theme',
  LANGUAGE: 'language',
  SIDEBAR_COLLAPSED: 'sidebar_collapsed',
  TABLE_SETTINGS: 'table_settings',
  RECENT_SEARCHES: 'recent_searches',
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied. You don\'t have permission for this action.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SESSION_EXPIRED: 'Your session has expired. Please login again.',
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please try again later.',
  FILE_TOO_LARGE: 'File size exceeds the maximum allowed limit.',
  INVALID_FILE_TYPE: 'Invalid file type. Please select a supported file.',
  GENERIC_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  REGISTER_SUCCESS: 'Registration successful! Welcome aboard!',
  PROFILE_UPDATED: 'Profile updated successfully.',
  PASSWORD_CHANGED: 'Password changed successfully.',
  PROJECT_CREATED: 'Project created successfully.',
  PROJECT_UPDATED: 'Project updated successfully.',
  PROJECT_DELETED: 'Project deleted successfully.',
  TASK_CREATED: 'Task created successfully.',
  TASK_UPDATED: 'Task updated successfully.',
  TASK_DELETED: 'Task deleted successfully.',
  COMMENT_ADDED: 'Comment added successfully.',
  FILE_UPLOADED: 'File uploaded successfully.',
  SETTINGS_SAVED: 'Settings saved successfully.',
  COPIED_TO_CLIPBOARD: 'Copied to clipboard!',
} as const;

// Theme Configuration
export const THEME_CONFIG = {
  COLORS: {
    PRIMARY: '#1890ff',
    SUCCESS: '#52c41a',
    WARNING: '#faad14',
    ERROR: '#ff4d4f',
    INFO: '#1890ff',
  },
  BREAKPOINTS: {
    XS: '480px',
    SM: '576px',
    MD: '768px',
    LG: '992px',
    XL: '1200px',
    XXL: '1600px',
  },
  SHADOWS: {
    SMALL: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)',
    MEDIUM: '0 3px 6px rgba(0, 0, 0, 0.16), 0 3px 6px rgba(0, 0, 0, 0.23)',
    LARGE: '0 10px 20px rgba(0, 0, 0, 0.19), 0 6px 6px rgba(0, 0, 0, 0.23)',
  },
} as const;

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_DARK_MODE: true,
  ENABLE_NOTIFICATIONS: true,
  ENABLE_FILE_UPLOAD: true,
  ENABLE_REAL_TIME_UPDATES: false,
  ENABLE_ANALYTICS: process.env.NODE_ENV === 'production',
  ENABLE_DEBUG_MODE: process.env.NODE_ENV === 'development',
} as const;

// Date Formats
export const DATE_FORMATS = {
  SHORT: 'MMM d, yyyy',
  LONG: 'MMMM d, yyyy',
  WITH_TIME: 'MMM d, yyyy h:mm a',
  TIME_ONLY: 'h:mm a',
  ISO: 'yyyy-MM-dd',
  RELATIVE: 'relative',
} as const;

// Chart Configuration
export const CHART_CONFIG = {
  COLORS: [
    '#1890ff',
    '#52c41a',
    '#faad14',
    '#ff4d4f',
    '#722ed1',
    '#13c2c2',
    '#eb2f96',
    '#f5222d',
  ],
  ANIMATION_DURATION: 300,
  GRID_COLOR: '#f0f0f0',
  TEXT_COLOR: '#666666',
} as const;

// Export all constants as a single object for easier importing
export const CONSTANTS = {
  API_CONFIG,
  AUTH_CONFIG,
  UI_CONFIG,
  PAGINATION_CONFIG,
  FILE_CONFIG,
  VALIDATION_CONFIG,
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  CATEGORY_OPTIONS,
  ROLE_OPTIONS,
  ROUTES,
  STORAGE_KEYS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  THEME_CONFIG,
  FEATURE_FLAGS,
  DATE_FORMATS,
  CHART_CONFIG,
} as const;

export default CONSTANTS;