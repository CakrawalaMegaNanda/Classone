import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { AdminService } from '../services/admin.service';
import { logger } from '../utils/logger';
import { AuthRequest } from '../middleware/auth.middleware';

const adminService = new AdminService();

export class AdminController {
  // System Statistics
  getSystemStats = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const stats = await adminService.getSystemStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      logger.error('Get system stats error:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  // User Management
  getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const users = await adminService.getAllUsers();

      res.json({
        success: true,
        data: users,
      });
    } catch (error: any) {
      logger.error('Get all users error:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const user = await adminService.getUserById(parseInt(userId));

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error: any) {
      logger.error('Get user by id error:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  createUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: 'Validation errors',
          errors: errors.array(),
        });
        return;
      }

      const userData = req.body;
      const user = await adminService.createUser(userData);

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Create user error:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const updateData = req.body;

      const user = await adminService.updateUser(parseInt(userId), updateData);

      res.json({
        success: true,
        message: 'User updated successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Update user error:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;

      await adminService.deleteUser(parseInt(userId));

      res.json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete user error:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Kelas Management
  getAllKelas = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const kelas = await adminService.getAllKelas();

      res.json({
        success: true,
        data: kelas,
      });
    } catch (error: any) {
      logger.error('Get all kelas error:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  createKelas = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: 'Validation errors',
          errors: errors.array(),
        });
        return;
      }

      const kelasData = req.body;
      const kelas = await adminService.createKelas(kelasData);

      res.status(201).json({
        success: true,
        message: 'Kelas created successfully',
        data: kelas,
      });
    } catch (error: any) {
      logger.error('Create kelas error:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
}