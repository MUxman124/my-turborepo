import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import RefreshToken from '../models/RefreshToken.js';
import { IUser } from '../types/index.js';
import logger from '../config/logger.js';

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const ACCESS_TOKEN_EXPIRY: string = process.env.ACCESS_TOKEN_EXPIRY || '15m';
const REFRESH_TOKEN_EXPIRY: string = process.env.REFRESH_TOKEN_EXPIRY || '7d';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: Omit<IUser, 'password'>;
  tokens: TokenPair;
}

/**
 * Generate access token (short-lived, contains user info)
 */
export const generateAccessToken = (user: IUser): string => {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role
    },
    JWT_ACCESS_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY } as jwt.SignOptions
  );
};

/**
 * Generate refresh token (long-lived, stored in DB)
 */
export const generateRefreshToken = async (userId: string): Promise<string> => {
  // Generate random token
  const token = crypto.randomBytes(32).toString('hex');
  
  // Calculate expiry
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  // Save to database
  await RefreshToken.create({
    token,
    userId,
    expiresAt
  });

  return token;
};

/**
 * Generate both tokens
 */
export const generateTokenPair = async (user: IUser): Promise<TokenPair> => {
  const accessToken = generateAccessToken(user);
  const refreshToken = await generateRefreshToken(user._id.toString());
  
  return { accessToken, refreshToken };
};

/**
 * Verify access token
 */
export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, JWT_ACCESS_SECRET) as {
    id: string;
    email: string;
    role: string;
  };
};

/**
 * Refresh access token using refresh token
 */
export const refreshAccessToken = async (refreshToken: string): Promise<TokenPair> => {
  // Find refresh token in database
  const tokenDoc = await RefreshToken.findOne({
    token: refreshToken,
    expiresAt: { $gt: new Date() }
  });

  if (!tokenDoc) {
    throw new Error('Invalid or expired refresh token');
  }

  // Get user
  const user = await User.findById(tokenDoc.userId);
  if (!user || !user.isActive) {
    throw new Error('User not found or inactive');
  }

  // Delete old refresh token (rotation)
  await RefreshToken.deleteOne({ _id: tokenDoc._id });

  // Generate new token pair
  const newTokens = await generateTokenPair(user);
  
  logger.info('Tokens refreshed', { userId: user._id });
  return newTokens;
};

/**
 * Login user
 */
export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  // Find user (case-insensitive search)
  const user = await User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
  if (!user) {
    throw new Error('Invalid credentials');
  }

  // Check if active
  if (!user.isActive) {
    throw new Error('Account is deactivated');
  }

  // Verify password
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new Error('Invalid credentials');
  }

  // Generate tokens
  const tokens = await generateTokenPair(user);

  // Remove password from response
  const userObj = user.toObject();
  const { password: _, ...userResponse } = userObj;

  logger.info('User logged in', { userId: user._id, email });
  
  return { user: userResponse as Omit<IUser, 'password'>, tokens };
};

/**
 * Logout (revoke refresh token)
 */
export const logoutUser = async (refreshToken: string): Promise<void> => {
  await RefreshToken.deleteOne({ token: refreshToken });
  logger.info('User logged out');
};

/**
 * Logout from all devices
 */
export const logoutAllDevices = async (userId: string): Promise<void> => {
  await RefreshToken.deleteMany({ userId });
  logger.info('User logged out from all devices', { userId });
};