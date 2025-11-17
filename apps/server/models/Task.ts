import mongoose, { Schema, Document } from 'mongoose';
import { ITask } from '../types/index.js';

const taskSchema = new Schema<ITask>({
  name: {
    type: String,
    required: [true, 'Task name is required.'],
    minlength: [3, 'Task name must be at least 3 characters.'],
    maxlength: [255, 'Task name cannot exceed 255 characters.'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Task description is required.'],
    minlength: [3, 'Description must be at least 3 characters.'],
    maxlength: [1000, 'Description cannot exceed 1000 characters.'],
    trim: true
  },
  status: {
    type: String,
    enum: ['backlog', 'todo', 'in_progress', 'in_review', 'testing', 'ready_for_deployment', 'done'],
    default: 'todo'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'A project is required.']
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'A task must be assigned to someone.']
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
      message: 'A task cannot have more than 50 team members.'
    }
  },
  comments: [{
    type: Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  dueDate: {
    type: Date,
    required: [true, 'Due date is required.']
  },
  tags: [{
    type: String,
    trim: true
  }],
  attachments: [{
    filename: String,
    url: String
  }],
  timeLogs: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    hours: {
      type: Number,
      required: true,
      min: [0.1, 'Hours must be at least 0.1'],
      max: [24, 'Hours cannot exceed 24 per entry']
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    date: {
      type: Date,
      required: true,
      default: Date.now
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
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

taskSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<ITask>('Task', taskSchema);