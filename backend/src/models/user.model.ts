import { connection } from '../config/database';
import { User, Siswa, Guru } from '../types/database.types';

export class UserModel {
  static async findByUsername(username: string): Promise<User | null> {
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM users WHERE username = ?',
        [username]
      );
      const users = rows as User[];
      return users.length > 0 ? users[0] : null;
    } catch (error) {
      console.error('Error in findByUsername:', error);
      throw error;
    }
  }

  static async findById(id: number): Promise<User | null> {
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM users WHERE id_user = ?',
        [id]
      );
      const users = rows as User[];
      return users.length > 0 ? users[0] : null;
    } catch (error) {
      console.error('Error in findById:', error);
      throw error;
    }
  }

  static async createUser(userData: Omit<User, 'id_user' | 'tanggal_dibuat' | 'terakhir_login'>): Promise<number> {
    const [result] = await connection.execute(
      'INSERT INTO users (username, password, nama_lengkap, email, role, foto_profil) VALUES (?, ?, ?, ?, ?, ?)',
      [userData.username, userData.password, userData.nama_lengkap, userData.email, userData.role, userData.foto_profil]
    );
    return (result as any).insertId;
  }

  static async updateLastLogin(userId: number): Promise<void> {
    try {
      await connection.execute(
        'UPDATE users SET terakhir_login = NOW() WHERE id_user = ?',
        [userId]
      );
    } catch (error) {
      console.error('Error in updateLastLogin:', error);
      throw error;
    }
  }

  static async getSiswaData(userId: number): Promise<(Siswa & User) | null> {
    try {
      const [rows] = await connection.execute(
        `SELECT s.*, u.* 
         FROM siswa s 
         JOIN users u ON s.id_user = u.id_user 
         WHERE s.id_user = ?`,
        [userId]
      );
      const siswa = rows as (Siswa & User)[];
      return siswa.length > 0 ? siswa[0] : null;
    } catch (error) {
      console.error('Error in getSiswaData:', error);
      throw error;
    }
  }

  static async getGuruData(userId: number): Promise<(Guru & User) | null> {
    try {
      const [rows] = await connection.execute(
        `SELECT g.*, u.* 
         FROM guru g 
         JOIN users u ON g.id_user = u.id_user 
         WHERE g.id_user = ?`,
        [userId]
      );
      const guru = rows as (Guru & User)[];
      return guru.length > 0 ? guru[0] : null;
    } catch (error) {
      console.error('Error in getGuruData:', error);
      throw error;
    }
  }

static async getMataPelajaranGuru(id_guru: number) {
  try {
    const [rows] = await connection.execute(
      `
      SELECT 
        id_mapel,
        kode_mapel,
        nama_mapel,
        deskripsi
      FROM mapel
      WHERE id_guru_pengampu = ?
      `,
      [id_guru]
    );

    return rows;
  } catch (error) {
    console.error("❌ Query getMataPelajaranGuru gagal:", error);
    throw error;
  }
}
}