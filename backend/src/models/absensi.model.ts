import { connection } from '../config/database';
import { RowDataPacket } from 'mysql2';

export interface Absensi {
  id_absensi: number;
  id_siswa: number;
  id_mapel: number;
  tanggal: string;
  status: 'hadir' | 'izin' | 'sakit' | 'alpha';
  keterangan?: string;
  dibuat_oleh: number;
}

export class AbsensiModel {

  // =================================================================
  // 🔥 METODE BARU: REKAP ABSENSI SISWA (Yang Bikin Error)
  // =================================================================
  static async getRekapAbsensiSiswa(idSiswa: number, bulan: number, tahun: number): Promise<any> {
    try {
      const [rows] = await connection.execute(
        `SELECT 
          SUM(CASE WHEN status = 'hadir' THEN 1 ELSE 0 END) as hadir,
          SUM(CASE WHEN status = 'izin' THEN 1 ELSE 0 END) as izin,
          SUM(CASE WHEN status = 'sakit' THEN 1 ELSE 0 END) as sakit,
          SUM(CASE WHEN status = 'alpha' THEN 1 ELSE 0 END) as alpha
         FROM absensi 
         WHERE id_siswa = ? AND MONTH(tanggal) = ? AND YEAR(tanggal) = ?`,
        [idSiswa, bulan, tahun]
      );
      
      // Jika data kosong, kembalikan 0 semua
      const result = (rows as any[])[0];
      return result || { hadir: 0, izin: 0, sakit: 0, alpha: 0 };
      
    } catch (error) {
      console.error('Error getRekapAbsensiSiswa:', error);
      return { hadir: 0, izin: 0, sakit: 0, alpha: 0 };
    }
  }

  // =================================================================
  // 1. CREATE BATCH (ABSENSI MASSAL OLEH GURU)
  // =================================================================
  static async createBatch(payload: {
    id_kelas: number;
    id_mapel: number;
    id_guru: number;
    tanggal: string;
    data_absensi: { id_siswa: number; status: string; keterangan: string }[]
  }) {
    try {
      const { id_mapel, id_guru, tanggal, data_absensi } = payload;

      if (data_absensi.length === 0) return 0;

      const siswaIds = data_absensi.map(d => d.id_siswa);
      if (siswaIds.length > 0) {
        const placeholders = siswaIds.map(() => '?').join(',');
        const deleteQuery = `
          DELETE FROM absensi 
          WHERE id_mapel = ? AND tanggal = ? AND id_siswa IN (${placeholders})
        `;
        await connection.query(deleteQuery, [id_mapel, tanggal, ...siswaIds]);
      }

      const query = `
        INSERT INTO absensi (id_siswa, id_mapel, status, keterangan, dibuat_oleh, tanggal)
        VALUES ?
      `;

      const values = data_absensi.map(item => [
        item.id_siswa,
        id_mapel,
        item.status,
        item.keterangan || null,
        id_guru,
        tanggal
      ]);

      const [result] = await connection.query(query, [values]);
      return (result as any).affectedRows;

    } catch (error) {
      console.error('❌ [AbsensiModel] Error createBatch:', error);
      throw error;
    }
  }

  // =================================================================
  // METODE LAINNYA (CRUD STANDAR)
  // =================================================================

  static async create(data: any) {
    const [result] = await connection.execute(
      `INSERT INTO absensi (id_siswa, id_mapel, tanggal, status, keterangan, dibuat_oleh) VALUES (?, ?, ?, ?, ?, ?)`,
      [data.id_siswa, data.id_mapel, data.tanggal, data.status, data.keterangan, data.dibuat_oleh]
    );
    return { id_absensi: (result as any).insertId };
  }

  static async update(id: number, data: any) {
     const [result] = await connection.execute(
      `UPDATE absensi SET status = ?, keterangan = ? WHERE id_absensi = ?`,
      [data.status, data.keterangan, id]
    );
    return (result as any).affectedRows > 0;
  }
  
  static async delete(id: number) {
    const [result] = await connection.execute('DELETE FROM absensi WHERE id_absensi = ?', [id]);
    return (result as any).affectedRows > 0;
  }

  static async findByKelasAndTanggal(idKelas: number, tanggal: string) {
    const [rows] = await connection.execute(
      `SELECT a.*, u.nama_lengkap, mp.nama_mapel 
       FROM absensi a
       JOIN siswa s ON a.id_siswa = s.id_siswa
       JOIN users u ON s.id_user = u.id_user
       JOIN mata_pelajaran mp ON a.id_mapel = mp.id_mapel
       WHERE s.id_kelas = ? AND a.tanggal = ?
       ORDER BY u.nama_lengkap ASC`,
      [idKelas, tanggal]
    );
    return rows as Absensi[];
  }

  static async findByGuruAndTanggal(idGuru: number, tanggal: string) {
    try {
      const [rows] = await connection.execute(
        `SELECT a.*, u.nama_lengkap, mp.nama_mapel, k.nama_kelas
         FROM absensi a
         JOIN mata_pelajaran mp ON a.id_mapel = mp.id_mapel
         JOIN siswa s ON a.id_siswa = s.id_siswa
         JOIN users u ON s.id_user = u.id_user
         JOIN kelas k ON s.id_kelas = k.id_kelas
         WHERE a.dibuat_oleh = ? AND a.tanggal = ?`,
        [idGuru, tanggal]
      );
      return rows as Absensi[];
    } catch (error) { return []; }
  }
  
  // Method tambahan untuk Siswa (List Absensi)
  static async findBySiswaAndTanggal(idSiswa: number, tanggal: string | Date): Promise<Absensi[]> {
    // Konversi tanggal jika perlu
    const tglStr = typeof tanggal === 'string' ? tanggal : tanggal.toISOString().split('T')[0];
    
    const [rows] = await connection.execute(
      `SELECT a.*, mp.nama_mapel 
       FROM absensi a
       JOIN mata_pelajaran mp ON a.id_mapel = mp.id_mapel
       WHERE a.id_siswa = ? AND a.tanggal = ?`,
      [idSiswa, tglStr]
    );
    return rows as Absensi[];
  }
}