import { connection } from '../config/database';

export interface JadwalPelajaran {
  id_jadwal: number;
  id_mapel: number;
  id_kelas: number;
  hari: 'senin' | 'selasa' | 'rabu' | 'kamis' | 'jumat' | 'sabtu';
  jam_mulai: string;
  jam_selesai: string;
  id_guru: number;
}

export class JadwalPelajaranModel {
  static async findByKelas(idKelas: number): Promise<JadwalPelajaran[]> {
    const [rows] = await connection.execute(
      `SELECT j.*, mp.nama_mapel, u.nama_lengkap as guru_nama 
       FROM jadwal_pelajaran j 
       JOIN mata_pelajaran mp ON j.id_mapel = mp.id_mapel 
       JOIN guru g ON j.id_guru = g.id_guru 
       JOIN users u ON g.id_user = u.id_user 
       WHERE j.id_kelas = ? 
       ORDER BY 
         FIELD(j.hari, 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'),
         j.jam_mulai`,
      [idKelas]
    );
    return rows as JadwalPelajaran[];
  }

  static async findByGuru(idGuru: number): Promise<JadwalPelajaran[]> {
    const [rows] = await connection.execute(
      `SELECT j.*, mp.nama_mapel, k.nama_kelas 
       FROM jadwal_pelajaran j 
       JOIN mata_pelajaran mp ON j.id_mapel = mp.id_mapel 
       JOIN kelas k ON j.id_kelas = k.id_kelas 
       WHERE j.id_guru = ? 
       ORDER BY 
         FIELD(j.hari, 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'),
         j.jam_mulai`,
      [idGuru]
    );
    return rows as JadwalPelajaran[];
  }
}