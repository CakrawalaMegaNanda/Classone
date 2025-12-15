// backend/src/models/tugaskuis.model.ts
import { connection } from '../config/database';
import { Tugas } from '../types/database.types';

export class TugasModel {
  
  static async findAll(): Promise<Tugas[]> {
    try {
      // Tidak perlu ubah query select karena t.* sudah mengambil semua kolom
      const [rows] = await connection.execute(
        `SELECT t.*, mp.nama_mapel, u.nama_lengkap as guru_nama 
         FROM tugas t 
         JOIN mata_pelajaran mp ON t.id_mapel = mp.id_mapel 
         JOIN guru g ON t.id_guru = g.id_guru 
         JOIN users u ON g.id_user = u.id_user 
         WHERE t.status = 'aktif' 
         ORDER BY t.tanggal_deadline ASC`
      );
      return rows as Tugas[];
    } catch (error) {
      console.error('❌ [TugasModel] Error findAll:', error);
      return [];
    }
  }

  static async findById(id: number): Promise<Tugas | null> {
    try {
      const [rows] = await connection.execute(
        `SELECT t.*, mp.nama_mapel, u.nama_lengkap as guru_nama 
         FROM tugas t 
         JOIN mata_pelajaran mp ON t.id_mapel = mp.id_mapel 
         JOIN guru g ON t.id_guru = g.id_guru 
         JOIN users u ON g.id_user = u.id_user 
         WHERE t.id_tugas = ?`,
        [id]
      );
      const tugas = rows as Tugas[];
      return tugas.length > 0 ? tugas[0] : null;
    } catch (error) {
      console.error('Error in TugasModel.findById:', error);
      return null;
    }
  }

  // =========================================================
  // 🔥 PERBAIKAN FATAL DI SINI (CREATE)
  // =========================================================
  static async create(tugasData: any): Promise<number> {
    try {
      // PERBAIKAN: Menambahkan 'id_kelas' ke dalam Query INSERT
      const [result] = await connection.execute(
        `INSERT INTO tugas 
         (id_mapel, id_guru, id_kelas, judul_tugas, deskripsi_tugas, file_tugas, tanggal_deadline, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tugasData.id_mapel, 
          tugasData.id_guru, 
          tugasData.id_kelas, // <--- INI YANG HILANG SEBELUMNYA
          tugasData.judul_tugas, 
          tugasData.deskripsi_tugas, 
          tugasData.file_tugas, 
          tugasData.tanggal_deadline, 
          tugasData.status
        ]
      );
      return (result as any).insertId;
    } catch (error) {
      console.error('Error in TugasModel.create:', error);
      throw error;
    }
  }

  // =========================================================
  // 🔥 PERBAIKAN JUGA DI SINI (UPDATE)
  // =========================================================
  static async update(id: number, tugasData: Partial<Tugas>): Promise<boolean> {
    try {
      // PERBAIKAN: Menambahkan 'id_kelas' agar bisa diedit juga
      // Pastikan urutan parameter array sesuai dengan tanda tanya (?)
      const [result] = await connection.execute(
        `UPDATE tugas SET 
         judul_tugas = ?, 
         deskripsi_tugas = ?, 
         file_tugas = ?, 
         tanggal_deadline = ?, 
         status = ?,
         id_kelas = ?  
         WHERE id_tugas = ?`,
        [
          tugasData.judul_tugas, 
          tugasData.deskripsi_tugas, 
          tugasData.file_tugas, 
          tugasData.tanggal_deadline, 
          tugasData.status,
          tugasData.id_kelas, // <--- TAMBAHAN
          id
        ]
      );
      return (result as any).affectedRows > 0;
    } catch (error) {
      console.error('Error in TugasModel.update:', error);
      throw error;
    }
  }

  static async delete(id: number): Promise<boolean> {
    try {
      const [result] = await connection.execute(
        'DELETE FROM tugas WHERE id_tugas = ?',
        [id]
      );
      return (result as any).affectedRows > 0;
    } catch (error) {
      console.error('Error in TugasModel.delete:', error);
      throw error;
    }
  }

  static async findByMapel(idMapel: number): Promise<Tugas[]> {
    try {
      const [rows] = await connection.execute(
        `SELECT t.*, mp.nama_mapel, u.nama_lengkap as guru_nama 
         FROM tugas t 
         JOIN mata_pelajaran mp ON t.id_mapel = mp.id_mapel 
         JOIN guru g ON t.id_guru = g.id_guru 
         JOIN users u ON g.id_user = u.id_user 
         WHERE t.id_mapel = ? AND t.status = 'aktif' 
         ORDER BY t.tanggal_deadline ASC`,
        [idMapel]
      );
      return rows as Tugas[];
    } catch (error) {
      console.error('Error in TugasModel.findByMapel:', error);
      return [];
    }
  }

  static async getTugasWithPengumpulan(idTugas: number): Promise<any> {
    try {
      const [rows] = await connection.execute(
        `SELECT t.*, mp.nama_mapel, 
                COUNT(p.id_pengumpulan) as total_pengumpulan,
                -- Perbaikan Subquery Total Siswa agar lebih aman
                (SELECT COUNT(*) FROM siswa s WHERE s.id_kelas = t.id_kelas) as total_siswa
         FROM tugas t 
         JOIN mata_pelajaran mp ON t.id_mapel = mp.id_mapel 
         LEFT JOIN pengumpulan_tugas p ON t.id_tugas = p.id_tugas 
         WHERE t.id_tugas = ? 
         GROUP BY t.id_tugas`,
        [idTugas]
      );
      const tugas = rows as any[];
      return tugas.length > 0 ? tugas[0] : null;
    } catch (error) {
      console.error('Error in TugasModel.getTugasWithPengumpulan:', error);
      return null;
    }
  }
}