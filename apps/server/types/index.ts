import { Document } from 'mongoose';
import { Request } from 'express';

// Model interfaces
export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'project_manager' | 'developer' | 'tester';
  jobTitle: string;
  department?: string;
  phone: string;
  address: string;
  bio?: string;
  projects: string[];
  profilePicture?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProject extends Document {
  _id: string;
  name: string;
  description: string;
  project_manager: string;
  team: string[];
  status: 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'testing' | 'ready_for_deployment' | 'done';
  category: string;
  startDate: Date;
  endDate: Date;
  tags: string[];
  tasks: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ITimeLog {
  user: string;
  hours: number;
  description: string;
  date: Date;
  createdAt: Date;
}

export interface ITask extends Document {
  _id: string;
  name: string;
  description: string;
  project: string;
  assignedTo: string;
  team: string[];
  status: 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'testing' | 'ready_for_deployment' | 'done';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  dueDate: Date;
  comments: string[];
  tags: string[];
  attachments: {
    filename: string;
    url: string;
  }[];
  timeLogs: ITimeLog[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IComment extends Document {
  _id: string;
  text: string;
  user: string;
  task: string;
  createdAt: Date;
}

// Request types
export interface AuthenticatedRequest extends Request {
  user?: IUser;
  tokenPayload?: {
    id: string;
    role: string;
    email: string;
    type: 'access';
    iat: number;
    exp: number;
    iss: string;
    aud: string;
  };
}