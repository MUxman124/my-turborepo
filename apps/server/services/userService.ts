import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { IUser } from '../types/index.js';
import logger from '../config/logger.js';

// Register a new user
export const register = async (userData: any): Promise<IUser> => {
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    throw new Error('User already exists');
  }

  // Handle string boolean values
  const processedData = {
    ...userData,
    password: await bcrypt.hash(userData.password, 10),
    isActive: userData.isActive === "true" ? true : userData.isActive === "false" ? false : userData.isActive
  };
  
  const user = new User(processedData);

  const savedUser = await user.save();
  logger.info('User registered successfully', { userId: savedUser._id });
  return savedUser;
};


// Login user and return token
export const login = async (email: string, password: string): Promise<{ token: string }> => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error('User not found');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Invalid credentials');
  }

  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET as string,
    { expiresIn: '7d' }
  );

  logger.info('User logged in successfully', { userId: user._id });
  return { token };
};


// Get users with optional filters and pagination
export const getUsers = async (
  searchQuery?: string,
  role?: string,
  page: number = 1,
  limit: number = 10
) => {
  const query: any = {};
  
  if (searchQuery) {
    query.name = { $regex: searchQuery, $options: 'i' };
  }
  if (role) {
    query.role = role;
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password -__v -createdAt -updatedAt -projects')
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(query)
  ]);

  logger.info('Users retrieved', { searchQuery, role, page, total });
  
  return {
    data: users,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      limit
    }
  };
};


// Create a new user
export const createUser = async (userData: any, profilePicture?: string): Promise<IUser> => {
  // Handle string boolean values
  const processedData = {
    ...userData,
    password: await bcrypt.hash(userData.password, 10),
    profilePicture,
    isActive: userData.isActive === "true" ? true : userData.isActive === "false" ? false : userData.isActive
  };
  
  const user = new User(processedData);

  const savedUser = await user.save();
  logger.info('User created', { userId: savedUser._id });
  return savedUser;
};


// Update user status
export const updateUserStatus = async (userId: string, isActive: boolean): Promise<void> => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isActive } },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new Error('User not found');
  }

  logger.info('User status updated', { userId, isActive });
};


// Update user
export const updateUser = async (userId: string, updateData: any, profilePicture?: string): Promise<IUser> => {
  // Handle string boolean values
  const processedData = {
    ...updateData,
    isActive: updateData.isActive === "true" ? true : updateData.isActive === "false" ? false : updateData.isActive
  };

  if (profilePicture) {
    processedData.profilePicture = profilePicture;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: processedData },
    { new: true, runValidators: true }
  ).select('-password -__v');

  if (!user) {
    throw new Error('User not found');
  }

  logger.info('User updated', { userId });
  return user;
};


// Get current user by ID
export const getCurrentUser = async (userId: string): Promise<IUser> => {
  const user = await User.findById(userId)
    .select('-password -__v -updatedAt -projects');

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

// Delete user
export const deleteUser = async (userId: string): Promise<void> => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  await User.findByIdAndDelete(userId);
  logger.info('User deleted successfully', { userId });
};