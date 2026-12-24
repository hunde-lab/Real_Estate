const bcrypt = require('bcryptjs');
const UserModel = require('../models/UserModel');
const { signToken } = require('../config/jwt');
const ApiResponse = require('../utils/apiResponse');

class AuthController {
  static async register(req, res, next) {
    try {
      const { fullName, email, phone, password, confirmPassword } = req.body;

      if (!fullName || !fullName.trim()) {
        return ApiResponse.error(res, 'Full name is required', 400);
      }
      if (!email || !email.trim()) {
        return ApiResponse.error(res, 'Email address is required', 400);
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return ApiResponse.error(res, 'Invalid email address format', 400);
      }
      if (!password || password.length < 6) {
        return ApiResponse.error(res, 'Password must be at least 6 characters long', 400);
      }
      if (password !== confirmPassword) {
        return ApiResponse.error(res, 'Passwords do not match', 400);
      }

      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return ApiResponse.error(res, 'An account with this email address already exists', 409);
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const newUserId = await UserModel.create({
        fullName,
        email,
        phone,
        passwordHash,
        role: 'CUSTOMER',
        status: 'ACTIVE'
      });

      const user = await UserModel.findById(newUserId);
      const token = signToken({ id: user.id, email: user.email, role: user.role, full_name: user.full_name });

      return ApiResponse.success(res, 'Customer account registered successfully', {
        user,
        token
      }, 201);
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return ApiResponse.error(res, 'Email and password are required', 400);
      }

      const user = await UserModel.findByEmail(email);
      if (!user) {
        return ApiResponse.error(res, 'Invalid email or password', 401);
      }

      if (user.status !== 'ACTIVE') {
        return ApiResponse.error(res, 'Your account has been deactivated. Please contact administration.', 403);
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return ApiResponse.error(res, 'Invalid email or password', 401);
      }

      const token = signToken({ id: user.id, email: user.email, role: user.role, full_name: user.full_name });

      // Omit password hash from response
      const { password_hash, ...safeUser } = user;

      return ApiResponse.success(res, 'Login successful', {
        user: safeUser,
        token
      });
    } catch (err) {
      next(err);
    }
  }

  static async getMe(req, res, next) {
    try {
      const user = await UserModel.findById(req.user.id);
      return ApiResponse.success(res, 'User profile retrieved successfully', { user });
    } catch (err) {
      next(err);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { fullName, phone, avatarUrl } = req.body;
      await UserModel.updateProfile(req.user.id, { fullName, phone, avatarUrl });
      const updatedUser = await UserModel.findById(req.user.id);
      return ApiResponse.success(res, 'Profile updated successfully', { user: updatedUser });
    } catch (err) {
      next(err);
    }
  }

  static async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword, confirmPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return ApiResponse.error(res, 'Current password and new password are required', 400);
      }
      if (newPassword.length < 6) {
        return ApiResponse.error(res, 'New password must be at least 6 characters long', 400);
      }
      if (newPassword !== confirmPassword) {
        return ApiResponse.error(res, 'New passwords do not match', 400);
      }

      const user = await UserModel.findByEmail(req.user.email);
      const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
      if (!isMatch) {
        return ApiResponse.error(res, 'Current password is incorrect', 400);
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      await UserModel.updatePassword(req.user.id, newHash);

      return ApiResponse.success(res, 'Password changed successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AuthController;
