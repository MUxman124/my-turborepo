import mongoose, { Schema, Document } from 'mongoose';
import { IProject } from '../types/index.js';

const projectSchema = new Schema<IProject>({
  name: {
    type: String,
    required: [true, 'Project name is required.'],
    minlength: [3, 'Project name must be at least 3 characters.'],
    maxlength: [255, 'Project name cannot exceed 255 characters.'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Project description is required.'],
    minlength: [3, 'Description must be at least 3 characters.'],
    maxlength: [1000, 'Description cannot exceed 1000 characters.'],
    trim: true
  },
  status: {
    type: String,
    enum: ['backlog', 'todo', 'in_progress', 'in_review', 'testing', 'ready_for_deployment', 'done'],
    default: 'todo'
  },
  project_manager: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'A project manager is required.']
  },
  team: {
    type: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    validate: {
      validator: function (arr: string[]) {
        return arr.length <= 50;
      },
      message: 'A project cannot have more than 50 team members.'
    }
  },
  tasks: [{
    type: Schema.Types.ObjectId,
    ref: 'Task'
  }],
  startDate: {
    type: Date,
    required: [true, 'Start date is required.']
  },
  endDate: {
    type: Date,
    validate: {
      validator: function (this: IProject, value: Date) {
        return !this.startDate || value > this.startDate;
      },
      message: 'End date must be after the start date.'
    }
  },
  tags: [{
    type: String,
    trim: true
  }],
  category: {
    type: String,
    enum: ['web', 'mobile', 'desktop', 'other'],
    required: [true, 'Category is required.']
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

projectSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<IProject>('Project', projectSchema);