import express from 'express';
import {
  register,
  login,
  getUsers,
  addUser,
  updateUserStatus,
  updateUser,
  getCurrentUser,
  deleteUser,
  refreshToken,
  logout,
} from '../../controller/userController.js';
import { adminAuth } from '../../middleware/adminAuth.js';
import { authenticate } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { upload } from '../../middleware/fileUpload.js';

const router = express.Router();

// Public routes (no auth required)
router.post('/register', asyncHandler(register));
router.post('/login', asyncHandler(login));
router.post('/refresh', asyncHandler(refreshToken));
router.post('/logout', asyncHandler(logout));

// User profile routes (authenticated user)
router.get('/me', authenticate, asyncHandler(getCurrentUser));
router.put('/me', authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    const userId = req.user._id;
    const { name, phone, bio, address, jobTitle, department } = req.body;
    
    // Only allow updating specific fields (not email or password)
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (bio !== undefined) updateData.bio = bio;
    if (address !== undefined) updateData.address = address;
    if (jobTitle !== undefined) updateData.jobTitle = jobTitle;
    if (department !== undefined) updateData.department = department;
    
    const User = await import('../../models/User.js').then(m => m.default);
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password -__v -createdAt -updatedAt -projects');
    
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: (error as Error).message });
  }
}));

// Get assignable users (for task assignment - accessible by admin, PM, team lead)
router.get('/assignable', authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    const User = await import('../../models/User.js').then(m => m.default);
    const { role, _id: currentUserId } = req.user;
    
    let query: any = { isActive: true };
    
    if (role === 'admin') {
      // Admins can see all active users
      // No additional filter needed
    } else if (role === 'project_manager' || role === 'team_lead') {
      // PMs and team leads can see all active users for assignment
      // In a real scenario, you might filter by projects they manage
      // For now, allow all active users
    } else {
      // Regular users can only see themselves
      query._id = currentUserId;
    }
    
    const users = await User.find(query)
      .select('name email role profilePicture')
      .sort({ name: 1 });
    
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: (error as Error).message });
  }
}));

// User management routes (admin only)
router.get('/', adminAuth, asyncHandler(getUsers));
router.post('/', adminAuth, upload.single('profilePicture'), asyncHandler(addUser));
router.put('/:id', adminAuth, upload.single('profilePicture'), asyncHandler(updateUser));
router.patch('/:id/status', adminAuth, asyncHandler(updateUserStatus));
router.delete('/:id', adminAuth, asyncHandler(deleteUser));

// Temporary endpoint to activate user (remove in production)
router.post('/activate', asyncHandler(async (req: any, res: any) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    const User = await import('../../models/User.js').then(m => m.default);
    const user = await User.findOneAndUpdate(
      { email },
      { isActive: true },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'User activated successfully', user: { email: user.email, isActive: user.isActive } });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: (error as Error).message });
  }
}));

// Temporary endpoint to list all users (remove in production)
router.get('/list-all', asyncHandler(async (req: any, res: any) => {
  try {
    const User = await import('../../models/User.js').then(m => m.default);
    const users = await User.find({}).select('email name role isActive createdAt');
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: (error as Error).message });
  }
}));

export default router;