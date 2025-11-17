import Task from '../models/Task.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const STATUS_MIGRATION_MAP: Record<string, string> = {
  'not_started': 'todo',
  'in_progress': 'in_progress',
  'completed': 'done',
  'on_hold': 'backlog',
};

async function migrateTaskStatuses() {
  try {
    // Standardize on MONGODB_URI and uppercase database name to avoid case conflicts
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/PMS';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    const tasks = await Task.find({});
    console.log(`Found ${tasks.length} tasks to check`);

    let updatedCount = 0;

    for (const task of tasks) {
      const oldStatus = task.status;
      const newStatus = STATUS_MIGRATION_MAP[oldStatus];

      if (newStatus && newStatus !== oldStatus) {
        // Use updateOne to bypass validation temporarily
        await Task.updateOne(
          { _id: task._id },
          { $set: { status: newStatus } }
        );
        console.log(`Updated task ${task._id}: ${oldStatus} -> ${newStatus}`);
        updatedCount++;
      }
    }

    console.log(`\nMigration completed!`);
    console.log(`Total tasks: ${tasks.length}`);
    console.log(`Updated tasks: ${updatedCount}`);
    console.log(`Unchanged tasks: ${tasks.length - updatedCount}`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateTaskStatuses();
