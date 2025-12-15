import User from '../models/user.model';
import Kelas from '../models/kelas.model';
import { hashPassword } from '../utils/password';
import { logger } from '../utils/logger';

export class AdminService {
  // User Management
  async getAllUsers(): Promise<User[]> {
    return await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']],
    });
  }

  async getUserById(userId: number): Promise<User | null> {
    return await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
    });
  }

  async createUser(userData: {
    email: string;
    password: string;
    name: string;
    role: 'guru' | 'siswa' | 'admin';
  }): Promise<User> {
    const hashedPassword = await hashPassword(userData.password);

    return await User.create({
      ...userData,
      password: hashedPassword,
      is_active: true,
    });
  }

  async updateUser(userId: number, updateData: Partial<User>): Promise<User> {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // If password is being updated, hash it
    if (updateData.password) {
      updateData.password = await hashPassword(updateData.password);
    }

    return await user.update(updateData);
  }

  async deleteUser(userId: number): Promise<void> {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error('User not found');
    }

    await user.destroy();
  }

  // Kelas Management
  async getAllKelas(): Promise<Kelas[]> {
    return await Kelas.findAll({
      include: [
        {
          model: User,
          as: 'wali_kelas',
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['tingkat', 'ASC'], ['nama_kelas', 'ASC']],
    });
  }

  async createKelas(kelasData: {
    nama_kelas: string;
    tingkat: string;
    wali_kelas_id: number;
    tahun_ajaran: string;
  }): Promise<Kelas> {
    return await Kelas.create(kelasData);
  }

  // System Statistics
  async getSystemStats(): Promise<any> {
    const totalUsers = await User.count();
    const totalGuru = await User.count({ where: { role: 'guru' } });
    const totalSiswa = await User.count({ where: { role: 'siswa' } });
    const totalKelas = await Kelas.count();

    const activeUsers = await User.count({ where: { is_active: true } });
    const inactiveUsers = await User.count({ where: { is_active: false } });

    return {
      totalUsers,
      totalGuru,
      totalSiswa,
      totalKelas,
      activeUsers,
      inactiveUsers,
    };
  }
}