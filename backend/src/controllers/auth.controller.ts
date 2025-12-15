import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { environment } from '../config/environment';
import { UserModel } from '../models/user.model';
// Tambahkan hashPassword, asumsi ada di file yang sama dengan comparePassword
import { comparePassword, hashPassword } from '../utils/password'; 
import { responseSuccess, responseError } from '../utils/helpers';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      console.log('=== LOGIN ATTEMPT ===');
      console.log('Request body:', req.body);

      const { username, password } = req.body;

      if (!username || !password) {
        return responseError(res, 'Username dan password diperlukan');
      }

      // 1. Find user by username
      const user = await UserModel.findByUsername(username);
      console.log('User found:', user ? user.username : 'None');
      
      if (!user) {
        return responseError(res, 'Username atau password salah');
      }

      // 2. Verifikasi password
      const isPasswordValid = await comparePassword(password, user.password);
      console.log('BCrypt password validation:', isPasswordValid);

      if (!isPasswordValid) {
        return responseError(res, 'Username atau password salah');
      }

      console.log('LOGIN SUCCESSFUL!');

      // --- ⬇️ PERBAIKAN DIMULAI DI SINI ⬇️ ---
      
      // 3. Buat Payload Token (data dasar)
      // JANGAN sebarkan 'user' karena mengandung password
      let payload: any = {
        id_user: user.id_user,
        username: user.username,
        nama_lengkap: user.nama_lengkap,
        email: user.email,
        role: user.role,
        foto_profil: user.foto_profil
      };

      // 4. Get additional user data untuk dimasukkan ke payload
      if (user.role === 'siswa') {
        const siswaData = await UserModel.getSiswaData(user.id_user);
        if (siswaData) {
          console.log('Menambahkan data siswa ke token:', siswaData);
          // Gabungkan data siswa ke payload
          payload = { ...payload, ...siswaData }; 
        } else {
           console.error(`❌ [AuthController] Gagal login: User ${user.username} (role: siswa) tidak punya data siswa terkait!`);
           return responseError(res, 'Gagal login, data siswa tidak ditemukan', null, 500);
        }
      } else if (user.role === 'guru') {
        const guruData = await UserModel.getGuruData(user.id_user);
        if (guruData) {
          console.log('Menambahkan data guru ke token:', guruData);
          // Gabungkan data guru ke payload
          payload = { ...payload, ...guruData };
        } else {
           console.error(`❌ [AuthController] Gagal login: User ${user.username} (role: guru) tidak punya data guru terkait!`);
           return responseError(res, 'Gagal login, data guru tidak ditemukan', null, 500);
        }
      }

      console.log('Final Payload untuk JWT:', payload);

      // 5. Generate JWT token dengan PAYLOAD LENGKAP
      const token = jwt.sign(
        payload, // <- Sekarang payload berisi id_siswa, id_kelas, dll.
        environment.JWT_SECRET,
        { expiresIn: '7d' }
      );
      
      // 6. Kirim response
      // 'payload' sudah berisi semua data user yang aman untuk dikirim
      responseSuccess(res, 'Login berhasil', {
        token,
        user: payload 
      });
      // --- ⬆️ PERBAIKAN SELESAI ⬆️ ---

    } catch (error) {
      console.error('Login error:', error);
      responseError(res, 'Gagal login', error);
    }
  }

  static async getProfile(req: Request, res: Response) {
    try {
      // (req as any).user sekarang akan berisi payload LENGKAP dari token
      const user = (req as any).user;
      
      // Kode ini sekarang akan berfungsi karena token sudah berisi semua data
      responseSuccess(res, 'Profile berhasil diambil', {
        id_user: user.id_user,
        username: user.username,
        nama_lengkap: user.nama_lengkap,
        email: user.email,
        role: user.role,
        foto_profil: user.foto_profil,
        id_siswa: user.id_siswa,     // <- Ini tidak akan undefined lagi
        id_guru: user.id_guru,     // <- Ini tidak akan undefined lagi
        id_kelas: user.id_kelas,   // <- Ini tidak akan undefined lagi
        nis: user.nis,
        nisn: user.nisn,
        nip: user.nip
      });
    } catch (error) {
      console.error('Get profile error:', error);
      responseError(res, 'Gagal mengambil profile', error);
    }
  }

  static async updateProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id_user;
      const { nama_lengkap, email } = req.body;
      const dataToUpdate = { nama_lengkap, email };

      // ASUMSI: Anda punya method 'update' atau 'updateProfile' di UserModel
      await UserModel.update(userId, dataToUpdate);

      responseSuccess(res, 'Profile berhasil diperbarui');
    } catch (error) {
      console.error('Update profile error:', error);
      responseError(res, 'Gagal memperbarui profile', error);
    }
  }

  static async changePassword(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id_user;
      const { current_password, new_password } = req.body;

      if (!current_password || !new_password) {
        return responseError(res, 'Password lama dan baru diperlukan');
      }

      // Get user current password
      const user = await UserModel.findById(userId);
      if (!user) {
        return responseError(res, 'User tidak ditemukan');
      }

      // Verify current password
      const isCurrentPasswordValid = await comparePassword(current_password, user.password);
      if (!isCurrentPasswordValid) {
        return responseError(res, 'Password saat ini salah');
      }

      // Hash new password
      const hashedNewPassword = await hashPassword(new_password);

      // ASUMSI: Anda punya method 'updatePassword' di UserModel
      await UserModel.updatePassword(userId, hashedNewPassword);

      responseSuccess(res, 'Password berhasil diubah');
    } catch (error) {
      console.error('Change password error:', error);
      responseError(res, 'Gagal mengubah password', error);
    }
  }
}