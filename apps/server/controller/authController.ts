import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { 
  loginUser, 
  refreshAccessToken, 
  logoutUser, 
  logoutAllDevices 
} from '../services/authService.js';
import { AuthenticatedRequest } from '../types/index.js';
import logger from '../config/logger.js';

/**
 * Register new user
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, jobTitle, phone, address, department, bio } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      jobTitle,
      phone,
      address,
      department,
      bio
    });

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      message: 'User registered successfully',
      user: userResponse
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
};

/**
 * Login user
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const { user, tokens } = await loginUser(email, password);

    res.json({
      message: 'Login successful',
      user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    });
  } catch (error) {
    logger.error('Login error:', error);
    const message = (error as Error).message;
    
    if (message.includes('Invalid credentials') || message.includes('deactivated')) {
      res.status(401).json({ message });
    } else {
      res.status(500).json({ message: 'Login failed' });
    }
  }
};

/**
 * Refresh access token
 */
export const refresh = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(401).json({ message: 'Refresh token required' });
      return;
    }

    const tokens = await refreshAccessToken(refreshToken);

    res.json({
      message: 'Token refreshed',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    });
  } catch (error) {
    logger.error('Refresh error:', error);
    res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
};

/**
 * Logout user
 */
export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await logoutUser(refreshToken);
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Logout error:', error);
    res.json({ message: 'Logged out successfully' }); // Always succeed
  }
};

/**
 * Logout from all devices
 */
export const logoutAll = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    await logoutAllDevices(req.user._id.toString());

    res.json({ message: 'Logged out from all devices' });
  } catch (error) {
    logger.error('Logout all error:', error);
    res.status(500).json({ message: 'Logout failed' });
  }
};

/**
 * Get current user profile
 */
export const getProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    // Get fresh user data
    const user = await User.findById(req.user._id).select('-password');

    res.json({ user });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};