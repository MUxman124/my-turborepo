import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { initializeAdmin } from '../utils/intializeAdmin.js';

dotenv.config();

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI as string, {
      // Ensure the database name uses a single, consistent case if not specified in the URI
      dbName: process.env.MONGODB_DB_NAME || 'PMS',
      useNewUrlParser: true,
      useUnifiedTopology: true
    } as mongoose.ConnectOptions);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await initializeAdmin();
  } catch (error) {
    console.error(`Error: ${(error as Error).message}`);
    process.exit(1);
  }
};

export default connectDB;
