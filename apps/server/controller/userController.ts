import { Response, NextFunction } from "express";
import { userService } from "../services/index.js";
import { AuthenticatedRequest } from "../types/index.js";
import User from "../models/User.js";
import * as authService from "../services/authService.js";

export const register = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, jobTitle, phone, address, bio, role } = req.body;

    const user = await userService.register(req.body);

    // Generate tokens for automatic login after registration
    const { user: loggedInUser, tokens } = await authService.loginUser(email, password);

    res.status(201).json({ 
      user: loggedInUser, 
      accessToken: tokens.accessToken, 
      refreshToken: tokens.refreshToken 
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    const { user, tokens } = await authService.loginUser(email, password);
    
    res.status(200).json({ 
      user, 
      accessToken: tokens.accessToken, 
      refreshToken: tokens.refreshToken 
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { searchQuery, role, page = 1, limit = 10 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);

    const result = await userService.getUsers(searchQuery as string, role as string, pageNum, limitNum);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const addUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const profilePicture = req.file ? req.file.path : undefined;

    const user = await userService.createUser(req.body, profilePicture);

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    await userService.updateUserStatus(id, isActive);

    res.status(200).json({ success: true, message: 'User status updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const profilePicture = req.file ? req.file.path : undefined;

    const updatedUser = await userService.updateUser(id, req.body, profilePicture);

    res.status(200).json({ success: true, message: 'User updated successfully', data: updatedUser });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: "User not authenticated" });
      return;
    }

    const user = await userService.getCurrentUser(req.user._id);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// Helper function for backward compatibility
const findUserByEmail = async (email: string) => {
  try {
    return await User.findOne({ email }).select('-password -__v -createdAt -updatedAt -projects');
  } catch (error) {
    return null;
  }
};

export const deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    await userService.deleteUser(id);

    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ message: "Refresh token is required" });
      return;
    }

    const tokens = await authService.refreshAccessToken(refreshToken);
    
    res.status(200).json({ 
      accessToken: tokens.accessToken, 
      refreshToken: tokens.refreshToken 
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await authService.logoutUser(refreshToken);
    }
    
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};
