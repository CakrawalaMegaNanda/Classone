// Di backend/src/models/pengumpulan.model.ts
import { connection } from '../config/database';
import { RowDataPacket } from 'mysql2';

// Definisikan tipe data untuk PengumpulanTugas
export interface PengumpulanTugas {
  id_pengumpulan: number;
  id_tugas: number;
  id_siswa: number;
  tanggal_pengumpulan: string;
  jawaban_teks?: string;
  file_jawaban?: string;
  nama_file_asli?: string;
  status: 'dikumpulkan' | 'dinilai';
  nilai?: number;
  catatan_guru?: string;
  // Properti tambahan dari JOIN
  nama_lengkap?: string;
  judul_tugas?: string;
}

// Tipe untuk data yang akan di-create
interface CreatePengumpulanData {
  id_tugas: number;
  id_siswa: number;
  jawaban_teks?: string;
  file_jawaban?: string;
  nama_file_asli?: string;
}

export class PengumpulanModel {

  /**
   * (UNTUK SISWA) Membuat data pengumpulan tugas baru
   */
  static async create(data: CreatePengumpulanData): Promise<{ id_pengumpulan: number }> {
    const [result] = await connection.execute(
      `INSERT INTO pengumpulan_tugas 
        (id_tugas, id_siswa, jawaban_teks, file_jawaban, nama_file_asli, tanggal_pengumpulan, status) 
       VALUES (?, ?, ?, ?, ?, NOW(), 'dikumpulkan')`,
      [
        data.id_tugas,
        data.id_siswa,
        data.jawaban_teks,
        data.file_jawaban,
        data.nama_file_asli
      ]
    );
    return { id_pengumpulan: (result as any).insertId };
  }

  /**
   * (UNTUK SISWA) Mencari 1 pengumpulan spesifik oleh siswa untuk 1 tugas
   */
  static async findBySiswaAndTugas(idSiswa: number, idTugas: number): Promise<PengumpulanTugas | null> {
    const [rows] = await connection.execute(
      'SELECT * FROM pengumpulan_tugas WHERE id_siswa = ? AND id_tugas = ?',
      [idSiswa, idTugas]
    );
    const data = rows as PengumpulanTugas[];
    return data.length > 0 ? data[0] : null;
  }

  /**
   * (UNTUK SISWA) Mencari semua tugas yang pernah dikumpulkan siswa
   */
  static async findBySiswa(idSiswa: number): Promise<PengumpulanTugas[]> {
    const [rows] = await connection.execute(
      `SELECT p.*, t.judul_tugas 
       FROM pengumpulan_tugas p
       JOIN tugas t ON p.id_tugas = t.id_tugas
       WHERE p.id_siswa = ? 
       ORDER BY p.tanggal_pengumpulan DESC`,
      [idSiswa]
    );
    return rows as PengumpulanTugas[];
  }

  /**
   * (UNTUK GURU/SISWA) Mencari 1 data pengumpulan berdasarkan ID-nya
   */
  static async findById(idPengumpulan: number): Promise<PengumpulanTugas | null> {
    const [rows] = await connection.execute(
      'SELECT * FROM pengumpulan_tugas WHERE id_pengumpulan = ?',
      [idPengumpulan]
    );
    const data = rows as PengumpulanTugas[];
    return data.length > 0 ? data[0] : null;
  }

  /**
   * (UNTUK GURU) Melihat semua pengumpulan untuk 1 tugas spesifik
   */
  static async findByTugas(idTugas: number): Promise<PengumpulanTugas[]> {
    const [rows] = await connection.execute(
      `SELECT p.*, u.nama_lengkap 
       FROM pengumpulan_tugas p
       JOIN siswa s ON p.id_siswa = s.id_siswa
       JOIN users u ON s.id_user = u.id_user
       WHERE p.id_tugas = ? 
       ORDER BY p.tanggal_pengumpulan DESC`,
      [idTugas]
    );
    return rows as PengumpulanTugas[];
  }

  /**
   * (UNTUK GURU) Memberi nilai dan catatan pada sebuah pengumpulan
   */
  static async updateNilai(idPengumpulan: number, nilai: number, catatan: string): Promise<boolean> {
    const [result] = await connection.execute(
      `UPDATE pengumpulan_tugas 
       SET nilai = ?, catatan_guru = ?, status = 'dinilai' 
       WHERE id_pengumpulan = ?`,
      [nilai, catatan, idPengumpulan]
    );
    return (result as any).affectedRows > 0;
  }
}