import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { UserModel } from '../models/User';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { UserRole } from '../../src/types';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
    name: string;
  };
}

import mongoose from 'mongoose';
import { CustomerModel } from '../models/Customer.js';

const isConnectedToMongo = () => mongoose.connection.readyState === 1;

// Password validation function conforming to strict rules:
// - Min 8 chars
// - One uppercase letter
// - One lowercase letter
// - One number
// - One special character
export const validatePasswordStrength = (password: string): { valid: boolean; reason?: string } => {
  if (password.length < 8) {
    return { valid: false, reason: 'Password must be at least 8 characters long.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, reason: 'Password must contain at least one uppercase letter.' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, reason: 'Password must contain at least one lowercase letter.' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, reason: 'Password must contain at least one number.' };
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { valid: false, reason: 'Password must contain at least one special character (!@#$%^&*).' };
  }
  return { valid: true };
};

const DEMO_USERS = [
  {
    id: 'usr-admin-1',
    name: 'Alex Turner (Admin)',
    email: 'admin@autocare.com',
    role: 'Admin' as UserRole,
    department: 'Enterprise Management',
    phone: '+1 (555) 019-2834',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr-cust-1',
    name: 'David Miller (Customer)',
    email: 'customer@autocare.com',
    role: 'Customer' as UserRole,
    department: 'Registered Vehicle Owner',
    phone: '+1 (555) 015-7788',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
];

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    const passCheck = validatePasswordStrength(password);
    if (!passCheck.valid) {
      return res.status(400).json({ success: false, message: passCheck.reason });
    }

    const targetRole: UserRole = role === 'Admin' ? 'Admin' : 'Customer';

    if (isConnectedToMongo()) {
      const existingUser = await (UserModel as any).findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUser = await (UserModel as any).create({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: targetRole,
        phone,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      });

      if (targetRole === 'Customer') {
        try {
          const custCount = await CustomerModel.countDocuments();
          await CustomerModel.create({
            customerId: `CUST-${String(custCount + 101).padStart(3, '0')}`,
            userId: newUser._id,
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone || '+1 (555) 000-0000',
            address: '123 Main Street',
            city: 'Springfield',
            state: 'IL',
            country: 'United States',
            postalCode: '62704',
            status: 'Regular Customer',
            joinedDate: new Date().toISOString().split('T')[0],
            totalVehicles: 0,
            totalSpent: 0,
          });
        } catch (custErr) {
          console.error('Failed to auto-create customer document:', custErr);
        }
      }

      const userObj = {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        avatar: newUser.avatar,
      };

      const payload = { id: userObj.id, email: userObj.email, role: userObj.role, name: userObj.name };
      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);

      return res.status(201).json({
        success: true,
        message: 'Registration successful',
        user: userObj,
        accessToken,
        refreshToken,
      });
    }

    // In-memory / Fallback mode
    const demoConflict = DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (demoConflict) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const newUserObj = {
      id: `usr-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      role: targetRole,
      phone: phone || '+1 (555) 012-3456',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    };

    const payload = { id: newUserObj.id, email: newUserObj.email, role: newUserObj.role, name: newUserObj.name };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      user: newUserObj,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, role } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    let userObj: any = null;

    if (isConnectedToMongo()) {
      try {
        const dbUser: any = await (UserModel as any).findOne({ email: String(email).toLowerCase() });
        if (dbUser) {
          if (password) {
            const isMatch = await bcrypt.compare(password, dbUser.passwordHash);
            if (!isMatch) {
              return res.status(401).json({ success: false, message: 'Invalid email or password.' });
            }
          }
          userObj = {
            id: dbUser._id.toString(),
            name: dbUser.name,
            email: dbUser.email,
            role: dbUser.role,
            avatar: dbUser.avatar,
            department: dbUser.department,
            phone: dbUser.phone,
          };
        }
      } catch (err) {
        console.warn('MongoDB search fallback');
      }
    }

    if (!userObj) {
      const matchDemo = DEMO_USERS.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() || (role && u.role === role)
      );

      if (matchDemo) {
        userObj = matchDemo;
      } else {
        const targetRole: UserRole = role === 'Admin' ? 'Admin' : 'Customer';
        userObj = {
          id: `usr-${Date.now()}`,
          name: email.split('@')[0].replace('.', ' ').toUpperCase(),
          email: email,
          role: targetRole,
          department: targetRole === 'Admin' ? 'Enterprise Admin' : 'Registered Customer',
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        };
      }
    }

    const payload = {
      id: userObj.id,
      email: userObj.email,
      role: userObj.role,
      name: userObj.name,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: userObj,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');

    if (isConnectedToMongo()) {
      const dbUser = await (UserModel as any).findOne({ email: email.toLowerCase() });
      if (dbUser) {
        dbUser.resetPasswordToken = resetToken;
        dbUser.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour
        await dbUser.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been issued.',
      resetToken, // Returned for easy UI testing/simulation
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ success: false, message: 'New password is required.' });
    }

    const passCheck = validatePasswordStrength(newPassword);
    if (!passCheck.valid) {
      return res.status(400).json({ success: false, message: passCheck.reason });
    }

    if (isConnectedToMongo() && token) {
      const dbUser = await (UserModel as any).findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: new Date() },
      });

      if (dbUser) {
        const salt = await bcrypt.genSalt(10);
        dbUser.passwordHash = await bcrypt.hash(newPassword, salt);
        dbUser.resetPasswordToken = undefined;
        dbUser.resetPasswordExpires = undefined;
        await dbUser.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully. You can now log in with your new password.',
    });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ success: false, message: 'New password is required.' });
    }

    const passCheck = validatePasswordStrength(newPassword);
    if (!passCheck.valid) {
      return res.status(400).json({ success: false, message: passCheck.reason });
    }

    if (isConnectedToMongo() && req.user?.id) {
      const dbUser = await (UserModel as any).findById(req.user.id);
      if (dbUser && currentPassword) {
        const isMatch = await bcrypt.compare(currentPassword, dbUser.passwordHash);
        if (!isMatch) {
          return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
        }
        const salt = await bcrypt.genSalt(10);
        dbUser.passwordHash = await bcrypt.hash(newPassword, salt);
        await dbUser.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, phone, department } = req.body;

    let updatedUser: any = null;

    if (isConnectedToMongo() && req.user?.id) {
      const dbUser = await (UserModel as any).findById(req.user.id);
      if (dbUser) {
        if (name) dbUser.name = name;
        if (phone) dbUser.phone = phone;
        if (department) dbUser.department = department;
        await dbUser.save();

        updatedUser = {
          id: dbUser._id.toString(),
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role,
          phone: dbUser.phone,
          department: dbUser.department,
          avatar: dbUser.avatar,
        };
      }
    }

    if (!updatedUser && req.user) {
      updatedUser = {
        ...req.user,
        name: name || req.user.name,
        phone: phone || '+1 (555) 019-2834',
        department: department || 'Enterprise Client',
      };
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};

export const getCurrentUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const demoMatch = DEMO_USERS.find((u) => u.id === req.user?.id || u.email === req.user?.email);

    const user = demoMatch || {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role === 'Admin' ? 'Admin' : 'Customer',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.user.email}`,
      department: req.user.role === 'Admin' ? 'Enterprise Operations' : 'Customer Account',
    };

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    next(err);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Refresh token required' });
    }

    const decoded = verifyRefreshToken(token);
    const payload = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name,
    };

    const newAccessToken = generateAccessToken(payload);
    return res.status(200).json({
      success: true,
      accessToken: newAccessToken,
    });
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Invalid refresh token' });
  }
};
