import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { environment } from '../config/environment';
import { UserModel } from '../models/user.model';

export interface AuthRequest extends Request {
  user?: any;
}

export const authMiddleware = (allowedRoles?: string | string[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      console.log('🔐 [AuthMiddleware] Memeriksa authentication...');
      
      const authHeader = req.header('Authorization');
      console.log('   📋 Authorization header:', authHeader);

      if (!authHeader) {
        console.log('❌ [AuthMiddleware] Header Authorization tidak ada');
        return res.status(401).json({
          success: false,
          message: 'Token akses diperlukan'
        });
      }

      const token = authHeader.replace('Bearer ', '');
      console.log('   🔑 Token:', token ? `${token.substring(0, 20)}...` : 'Tidak ada');

      if (!token) {
        console.log('❌ [AuthMiddleware] Token tidak ditemukan di header');
        return res.status(401).json({
          success: false,
          message: 'Token akses diperlukan'
        });
      }

      // Verify token
      const decoded = jwt.verify(token, environment.JWT_SECRET) as any;
      console.log('   ✅ Token valid, decoded:', { 
        id_user: decoded.id_user, 
        username: decoded.username, 
        role: decoded.role 
      });

      // Get user data from database
      const user = await UserModel.findById(decoded.id_user);
      if (!user) {
        console.log('❌ [AuthMiddleware] User tidak ditemukan di database');
        return res.status(401).json({
          success: false,
          message: 'Token tidak valid'
        });
      }

      console.log('   👤 User ditemukan:', user.username);

      // Check role if specified
      if (allowedRoles) {
        const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
        if (!roles.includes(user.role)) {
          console.log(`❌ [AuthMiddleware] Role ${user.role} tidak diizinkan. Diperlukan: ${roles}`);
          return res.status(403).json({
            success: false,
            message: 'Akses ditolak'
          });
        }
      }

      // Get additional user data based on role
      let userData: any = { ...user };
      
      if (user.role === 'siswa') {
        const siswaData = await UserModel.getSiswaData(user.id_user);
        console.log('   🎓 Data siswa:', siswaData ? `Ada (ID: ${siswaData.id_siswa})` : 'Tidak ada');
        if (siswaData) {
          userData = { ...userData, ...siswaData };
        }
      } else if (user.role === 'guru') {
        const guruData = await UserModel.getGuruData(user.id_user);
        console.log('   👨‍🏫 Data guru:', guruData ? `Ada (ID: ${guruData.id_guru})` : 'Tidak ada');
        if (guruData) {
          userData = { ...userData, ...guruData };
        }
      }

      req.user = userData;
      console.log('✅ [AuthMiddleware] Authentication berhasil');
      next();
    } catch (error) {
      console.error('❌ [AuthMiddleware] Error:', error);
      
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({
          success: false,
          message: 'Token tidak valid'
        });
      } else if (error instanceof jwt.TokenExpiredError) {
        return res.status(401).json({
          success: false,
          message: 'Token telah kadaluarsa'
        });
      }
      
      res.status(401).json({
        success: false,
        message: 'Token tidak valid'
      });
    }
  };
};