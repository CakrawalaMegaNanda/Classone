import { connection } from '../config/database';
import { Kelas } from '../types/database.types';

export class KelasModel {
  static async findAll(): Promise<Kelas[]> {
    const [rows] = await connection.execute('SELECT * FROM kelas');
    return rows as Kelas[];
  }

  static async findById(id: number): Promise<Kelas | null> {
    const [rows] = await connection.execute(
      'SELECT * FROM kelas WHERE id_kelas = ?',
      [id]
    );
    const kelas = rows as Kelas[];
    return kelas.length > 0 ? kelas[0] : null;
  }

  // ✅ PERBAIKAN: Ganti id_guru menjadi wali_kelas
  static async findByGuru(idGuru: number): Promise<Kelas[]> {
    console.log(`[KelasModel] findByGuru: mencari kelas dengan wali_kelas=${idGuru}`);
    const [rows] = await connection.execute(
      'SELECT * FROM kelas WHERE wali_kelas = ?', // ✅ wali_kelas bukan id_guru
      [idGuru]
    );
    console.log(`[KelasModel] findByGuru: ditemukan ${Array.isArray(rows) ? rows.length : 0} kelas`);
    return rows as Kelas[];
  }

  static async getSiswaByKelas(idKelas: number): Promise<any[]> {
    console.log(`[KelasModel] getSiswaByKelas: idKelas=${idKelas}`);
    const [rows] = await connection.execute(
      `SELECT 
          s.id_siswa,
          COALESCE(u.nama_lengkap, s.nama_siswa) AS nama_lengkap,
          u.email AS email,
          s.id_kelas
       FROM siswa s
       LEFT JOIN users u ON s.id_user = u.id_user
       WHERE s.id_kelas = ?`,
      [idKelas]
    );
    console.log(`[KelasModel] getSiswaByKelas: ditemukan ${Array.isArray(rows) ? rows.length : 0} siswa`);
    return rows as any[];
  }
}