import { connection } from '../config/database';
import { MateriPembelajaran } from '../types/database.types';

export class MateriModel {
  static async findAll(): Promise<MateriPembelajaran[]> {
    const [rows] = await connection.execute(
      `SELECT m.*, mp.nama_mapel, u.nama_lengkap as guru_nama 
       FROM materi_pembelajaran m 
       JOIN mata_pelajaran mp ON m.id_mapel = mp.id_mapel 
       JOIN guru g ON m.id_guru = g.id_guru 
       JOIN users u ON g.id_user = u.id_user 
       WHERE m.status = 'publik' 
       ORDER BY m.tanggal_dibuat DESC`
    );
    return rows as MateriPembelajaran[];
  }

  static async findById(id: number): Promise<MateriPembelajaran | null> {
    const [rows] = await connection.execute(
      `SELECT m.*, mp.nama_mapel, u.nama_lengkap as guru_nama 
       FROM materi_pembelajaran m 
       JOIN mata_pelajaran mp ON m.id_mapel = mp.id_mapel 
       JOIN guru g ON m.id_guru = g.id_guru 
       JOIN users u ON g.id_user = u.id_user 
       WHERE m.id_materi = ?`,
      [id]
    );
    const materi = rows as MateriPembelajaran[];
    return materi.length > 0 ? materi[0] : null;
  }

  static async create(materiData: Omit<MateriPembelajaran, 'id_materi' | 'tanggal_dibuat' | 'tanggal_diperbarui'>): Promise<number> {
    const [result] = await connection.execute(
      `INSERT INTO materi_pembelajaran 
       (id_mapel, id_guru, judul_materi, deskripsi_materi, file_materi, link_video, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [materiData.id_mapel, materiData.id_guru, materiData.judul_materi, materiData.deskripsi_materi, materiData.file_materi, materiData.link_video, materiData.status]
    );
    return (result as any).insertId;
  }

  static async update(id: number, materiData: Partial<MateriPembelajaran>): Promise<boolean> {
    const [result] = await connection.execute(
      `UPDATE materi_pembelajaran SET 
       judul_materi = ?, deskripsi_materi = ?, file_materi = ?, link_video = ?, status = ?, tanggal_diperbarui = NOW() 
       WHERE id_materi = ?`,
      [materiData.judul_materi, materiData.deskripsi_materi, materiData.file_materi, materiData.link_video, materiData.status, id]
    );
    return (result as any).affectedRows > 0;
  }

  static async delete(id: number): Promise<boolean> {
    const [result] = await connection.execute(
      'DELETE FROM materi_pembelajaran WHERE id_materi = ?',
      [id]
    );
    return (result as any).affectedRows > 0;
  }

  static async findByMapel(idMapel: number): Promise<MateriPembelajaran[]> {
    const [rows] = await connection.execute(
      `SELECT m.*, mp.nama_mapel, u.nama_lengkap as guru_nama 
       FROM materi_pembelajaran m 
       JOIN mata_pelajaran mp ON m.id_mapel = mp.id_mapel 
       JOIN guru g ON m.id_guru = g.id_guru 
       JOIN users u ON g.id_user = u.id_user 
       WHERE m.id_mapel = ? AND m.status = 'publik' 
       ORDER BY m.tanggal_dibuat DESC`,
      [idMapel]
    );
    return rows as MateriPembelajaran[];
  }
}