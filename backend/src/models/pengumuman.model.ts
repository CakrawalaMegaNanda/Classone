import { connection } from '../config/database';
import { Pengumuman } from '../types/database.types';

export class PengumumanModel {
  // Get semua pengumuman
  static async findAll(): Promise<Pengumuman[]> {
    try {
      console.log('🔍 [PengumumanModel] Mencari semua pengumuman...');
      
      const [rows] = await connection.execute(
        `SELECT p.*, u.nama_lengkap as guru_nama 
         FROM pengumuman p 
         JOIN guru g ON p.id_guru = g.id_guru 
         JOIN users u ON g.id_user = u.id_user 
         ORDER BY p.tanggal_dibuat DESC`
      );
      
      const pengumumanList = rows as Pengumuman[];
      
      console.log('✅ [PengumumanModel] Semua pengumuman ditemukan:', pengumumanList.length);
      pengumumanList.forEach((pengumuman, index) => {
        console.log(`   📢 Pengumuman ${index + 1}: "${pengumuman.judul_pengumuman}" | Status: ${pengumuman.status}`);
      });
      
      return pengumumanList;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error findAll:', error);
      return [];
    }
  }

  // Get pengumuman by ID
  static async findById(id: number): Promise<Pengumuman | null> {
    try {
      console.log(`🔍 [PengumumanModel] Mencari pengumuman dengan ID: ${id}`);
      
      const [rows] = await connection.execute(
        `SELECT p.*, u.nama_lengkap as guru_nama 
         FROM pengumuman p 
         JOIN guru g ON p.id_guru = g.id_guru 
         JOIN users u ON g.id_user = u.id_user 
         WHERE p.id_pengumuman = ?`,
        [id]
      );
      
      const pengumuman = rows as Pengumuman[];
      const result = pengumuman.length > 0 ? pengumuman[0] : null;
      
      console.log('✅ [PengumumanModel] Pengumuman ditemukan:', result ? result.judul_pengumuman : 'Tidak ditemukan');
      return result;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error findById:', error);
      return null;
    }
  }

  // Get pengumuman oleh guru tertentu
  static async findByGuru(idGuru: number): Promise<Pengumuman[]> {
    try {
      console.log('🔍 [PengumumanModel] Mencari pengumuman oleh guru:', idGuru);
      
      const [rows] = await connection.execute(
        `SELECT p.*, u.nama_lengkap as guru_nama 
         FROM pengumuman p 
         JOIN guru g ON p.id_guru = g.id_guru 
         JOIN users u ON g.id_user = u.id_user 
         WHERE p.id_guru = ? 
         ORDER BY p.tanggal_dibuat DESC`,
        [idGuru]
      );
      
      const pengumumanList = rows as Pengumuman[];
      
      console.log('✅ [PengumumanModel] Pengumuman oleh guru ditemukan:', pengumumanList.length);
      pengumumanList.forEach((pengumuman, index) => {
        console.log(`   📢 Pengumuman ${index + 1}: "${pengumuman.judul_pengumuman}" | Status: ${pengumuman.status}`);
      });
      
      return pengumumanList;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error findByGuru:', error);
      return [];
    }
  }

  // Get pengumuman untuk kelas tertentu (siswa)
  static async findByKelas(idKelas: number): Promise<Pengumuman[]> {
    try {
      console.log('🔍 [PengumumanModel] Mencari pengumuman untuk kelas:', idKelas);
      
      const [rows] = await connection.execute(
        `SELECT p.*, u.nama_lengkap as guru_nama 
         FROM pengumuman p 
         JOIN guru g ON p.id_guru = g.id_guru 
         JOIN users u ON g.id_user = u.id_user 
         WHERE (p.target = 'semua' OR (p.target = 'per_kelas' AND p.id_kelas_target = ?))
         AND p.status = 'aktif'
         AND (p.tanggal_berlaku IS NULL OR p.tanggal_berlaku >= CURDATE())
         ORDER BY p.tanggal_dibuat DESC`,
        [idKelas]
      );
      
      const pengumumanList = rows as Pengumuman[];
      
      console.log('✅ [PengumumanModel] Pengumuman untuk kelas ditemukan:', pengumumanList.length);
      pengumumanList.forEach((pengumuman, index) => {
        console.log(`   📢 Pengumuman ${index + 1}: "${pengumuman.judul_pengumuman}" | Target: ${pengumuman.target}`);
      });
      
      return pengumumanList;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error findByKelas:', error);
      return [];
    }
  }

  // Get pengumuman aktif (untuk dashboard)
  static async findAktif(): Promise<Pengumuman[]> {
    try {
      console.log('🔍 [PengumumanModel] Mencari pengumuman aktif...');
      
      const [rows] = await connection.execute(
        `SELECT p.*, u.nama_lengkap as guru_nama 
         FROM pengumuman p 
         JOIN guru g ON p.id_guru = g.id_guru 
         JOIN users u ON g.id_user = u.id_user 
         WHERE p.status = 'aktif'
         AND (p.tanggal_berlaku IS NULL OR p.tanggal_berlaku >= CURDATE())
         ORDER BY p.tanggal_dibuat DESC 
         LIMIT 10`
      );
      
      const pengumumanList = rows as Pengumuman[];
      console.log('✅ [PengumumanModel] Pengumuman aktif ditemukan:', pengumumanList.length);
      return pengumumanList;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error findAktif:', error);
      return [];
    }
  }

  // Create pengumuman baru
  static async create(pengumumanData: Omit<Pengumuman, 'id_pengumuman' | 'tanggal_dibuat'>): Promise<number> {
    try {
      console.log('📢 [PengumumanModel] Membuat pengumuman baru...', pengumumanData);
      
      const [result] = await connection.execute(
        `INSERT INTO pengumuman 
         (judul_pengumuman, isi_pengumuman, id_guru, target, id_kelas_target, tanggal_berlaku, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          pengumumanData.judul_pengumuman,
          pengumumanData.isi_pengumuman,
          pengumumanData.id_guru,
          pengumumanData.target,
          pengumumanData.id_kelas_target,
          pengumumanData.tanggal_berlaku,
          pengumumanData.status || 'aktif'
        ]
      );
      
      const insertId = (result as any).insertId;
      console.log('✅ [PengumumanModel] Pengumuman berhasil dibuat, ID:', insertId);
      return insertId;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error create:', error);
      throw error;
    }
  }

  // Update pengumuman
  static async update(id: number, pengumumanData: Partial<Pengumuman>): Promise<boolean> {
    try {
      console.log(`📢 [PengumumanModel] Memperbarui pengumuman ${id}...`, pengumumanData);
      
      const [result] = await connection.execute(
        `UPDATE pengumuman SET 
         judul_pengumuman = ?, isi_pengumuman = ?, target = ?, 
         id_kelas_target = ?, tanggal_berlaku = ?, status = ? 
         WHERE id_pengumuman = ?`,
        [
          pengumumanData.judul_pengumuman,
          pengumumanData.isi_pengumuman,
          pengumumanData.target,
          pengumumanData.id_kelas_target,
          pengumumanData.tanggal_berlaku,
          pengumumanData.status,
          id
        ]
      );
      
      const success = (result as any).affectedRows > 0;
      console.log('✅ [PengumumanModel] Pengumuman berhasil diperbarui:', success);
      return success;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error update:', error);
      throw error;
    }
  }

  // Delete pengumuman
  static async delete(id: number): Promise<boolean> {
    try {
      console.log(`📢 [PengumumanModel] Menghapus pengumuman ${id}...`);
      
      const [result] = await connection.execute(
        'DELETE FROM pengumuman WHERE id_pengumuman = ?',
        [id]
      );
      
      const success = (result as any).affectedRows > 0;
      console.log('✅ [PengumumanModel] Pengumuman berhasil dihapus:', success);
      return success;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error delete:', error);
      throw error;
    }
  }

  // Update status pengumuman
  static async updateStatus(id: number, status: 'aktif' | 'nonaktif'): Promise<boolean> {
    try {
      console.log(`📢 [PengumumanModel] Mengubah status pengumuman ${id} menjadi: ${status}`);
      
      const [result] = await connection.execute(
        'UPDATE pengumuman SET status = ? WHERE id_pengumuman = ?',
        [status, id]
      );
      
      const success = (result as any).affectedRows > 0;
      console.log('✅ [PengumumanModel] Status pengumuman berhasil diubah:', success);
      return success;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error updateStatus:', error);
      throw error;
    }
  }

  // Get pengumuman dengan filter (untuk pencarian)
  static async findWithFilters(filters: {
    status?: string;
    target?: string;
    id_guru?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<Pengumuman[]> {
    try {
      console.log('🔍 [PengumumanModel] Mencari pengumuman dengan filter:', filters);
      
      let query = `
        SELECT p.*, u.nama_lengkap as guru_nama 
        FROM pengumuman p 
        JOIN guru g ON p.id_guru = g.id_guru 
        JOIN users u ON g.id_user = u.id_user 
        WHERE 1=1
      `;
      const params: any[] = [];

      if (filters.status) {
        query += ' AND p.status = ?';
        params.push(filters.status);
      }

      if (filters.target) {
        query += ' AND p.target = ?';
        params.push(filters.target);
      }

      if (filters.id_guru) {
        query += ' AND p.id_guru = ?';
        params.push(filters.id_guru);
      }

      if (filters.startDate) {
        query += ' AND DATE(p.tanggal_dibuat) >= ?';
        params.push(filters.startDate);
      }

      if (filters.endDate) {
        query += ' AND DATE(p.tanggal_dibuat) <= ?';
        params.push(filters.endDate);
      }

      query += ' ORDER BY p.tanggal_dibuat DESC';

      const [rows] = await connection.execute(query, params);
      const pengumumanList = rows as Pengumuman[];
      
      console.log('✅ [PengumumanModel] Pengumuman dengan filter ditemukan:', pengumumanList.length);
      return pengumumanList;
    } catch (error) {
      console.error('❌ [PengumumanModel] Error findWithFilters:', error);
      return [];
    }
  }

  // Get statistik pengumuman
  static async getStats(idGuru?: number): Promise<any> {
    try {
      console.log('📊 [PengumumanModel] Mengambil statistik pengumuman...');
      
      let query = `
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'aktif' THEN 1 END) as aktif,
          COUNT(CASE WHEN status = 'nonaktif' THEN 1 END) as nonaktif,
          COUNT(CASE WHEN target = 'semua' THEN 1 END) as target_semua,
          COUNT(CASE WHEN target = 'per_kelas' THEN 1 END) as target_kelas
        FROM pengumuman
      `;
      const params: any[] = [];

      if (idGuru) {
        query += ' WHERE id_guru = ?';
        params.push(idGuru);
      }

      const [rows] = await connection.execute(query, params);
      const stats = rows as any[];
      
      console.log('✅ [PengumumanModel] Statistik pengumuman:', stats[0]);
      return stats.length > 0 ? stats[0] : { total: 0, aktif: 0, nonaktif: 0, target_semua: 0, target_kelas: 0 };
    } catch (error) {
      console.error('❌ [PengumumanModel] Error getStats:', error);
      return { total: 0, aktif: 0, nonaktif: 0, target_semua: 0, target_kelas: 0 };
    }
  }
}