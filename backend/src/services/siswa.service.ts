// backend/src/services/siswa.service.ts
import { connection } from '../config/database'; 
import { MateriModel } from '../models/materi.model';
import { TugasModel } from '../models/tugaskuis.model';
import { PengumpulanModel } from '../models/pengumpulan.model';
import { AbsensiModel } from '../models/absensi.model';
import { PengumumanModel } from '../models/pengumuman.model';
import { JadwalPelajaranModel } from '../models/jadwalpelajaran.model'; 

interface PengumpulanData {
  id_tugas: number;
  id_siswa: number;
  jawaban_teks?: string | null; 
  file_jawaban?: string | null; 
  nama_file_asli?: string | null; 
}

export class SiswaService {
  
  // =========================================================================
  // 1. DASHBOARD (REALTIME QUERY)
  // =========================================================================
  static async getDashboardStats(idSiswa: number, idKelas: number) {
    try {
      console.log(`🎯 [SiswaService] Dashboard Stats: Siswa ${idSiswa}, Kelas ${idKelas}`);

      // Query Materi Terbaru (5)
      const qMateri = `
        SELECT m.id_materi, m.judul_materi, m.deskripsi_materi, m.tanggal_dibuat,
               COALESCE(mp.nama_mapel, 'Mapel Umum') AS nama_mapel,
               COALESCE(u.nama_lengkap, 'Guru') AS guru_nama
        FROM materi_pembelajaran m
        LEFT JOIN mata_pelajaran mp ON m.id_mapel = mp.id_mapel
        LEFT JOIN guru g ON m.id_guru = g.id_guru
        LEFT JOIN users u ON g.id_user = u.id_user
        WHERE m.status = 'publik'
        ORDER BY m.tanggal_dibuat DESC LIMIT 5
      `;

      // Query Tugas Aktif (5)
      const qTugas = `
        SELECT t.id_tugas, t.judul_tugas, t.deskripsi_tugas, t.tanggal_deadline, 
               COALESCE(mp.nama_mapel, 'Mapel Umum') AS nama_mapel,
               COALESCE(p.status, 'belum_dikumpulkan') AS status_pengumpulan,
               (p.nilai IS NOT NULL) AS sudah_dinilai
        FROM tugas t
        LEFT JOIN mata_pelajaran mp ON t.id_mapel = mp.id_mapel
        LEFT JOIN pengumpulan_tugas p ON (t.id_tugas = p.id_tugas AND p.id_siswa = ?)
        WHERE t.id_kelas = ? AND LOWER(t.status) = 'aktif'
        ORDER BY t.tanggal_deadline ASC LIMIT 5
      `;

      // Query Pengumuman Terbaru (5)
      const qPengumuman = `
        SELECT p.id_pengumuman, p.judul_pengumuman, p.isi_pengumuman, p.tanggal_dibuat,
               COALESCE(u.nama_lengkap, 'Admin') AS guru_nama
        FROM pengumuman p
        LEFT JOIN guru g ON p.id_guru = g.id_guru
        LEFT JOIN users u ON g.id_user = u.id_user
        WHERE (p.target = 'semua') OR (p.target = 'per_kelas' AND p.id_kelas_target = ?)
        ORDER BY p.tanggal_dibuat DESC LIMIT 5
      `;

      const [materi] = await connection.query(qMateri);
      const [tugas] = await connection.query(qTugas, [idSiswa, idKelas]);
      const [pengumuman] = await connection.query(qPengumuman, [idKelas]);

      // Rekap Absensi Bulan Ini
      const now = new Date();
      const rekapAbsensi = await AbsensiModel.getRekapAbsensiSiswa(idSiswa, now.getMonth() + 1, now.getFullYear());

      return {
        materi_terbaru: materi,
        tugas_aktif: tugas,
        pengumuman_terbaru: pengumuman,
        rekap_absensi: rekapAbsensi
      };
    } catch (error) {
      console.error('❌ [SiswaService] Error getDashboardStats:', error);
      return { materi_terbaru: [], tugas_aktif: [], pengumuman_terbaru: [], rekap_absensi: { hadir: 0, izin: 0, sakit: 0, alpha: 0 } };
    }
  }

  // =========================================================================
  // 2. TUGAS (DENGAN JOIN)
  // =========================================================================
  static async getTugasByKelas(idKelas: number) {
    try {
      const query = `
        SELECT 
          t.id_tugas, t.judul_tugas, t.deskripsi_tugas, t.tanggal_deadline, 
          t.file_tugas, t.status, t.id_mapel, t.id_kelas, t.tanggal_dibuat,
          COALESCE(m.nama_mapel, 'Mapel Umum') AS nama_mapel,
          COALESCE(u.nama_lengkap, 'Guru') AS guru_nama 
        FROM tugas t
        LEFT JOIN mata_pelajaran m ON t.id_mapel = m.id_mapel
        LEFT JOIN guru g ON t.id_guru = g.id_guru 
        LEFT JOIN users u ON g.id_user = u.id_user 
        WHERE t.id_kelas = ? AND LOWER(t.status) = 'aktif'
        ORDER BY t.id_tugas DESC
      `;
      const [rows] = await connection.query(query, [idKelas]);
      return Array.isArray(rows) ? rows : [];
    } catch (error) {
      console.error('❌ [SiswaService] Error getTugasByKelas:', error);
      return [];
    }
  }

  static async getTugasFileDetails(id_tugas: number, id_kelas_siswa: number) {
    try {
      const query = `SELECT file_tugas FROM tugas WHERE id_tugas = ?`;
      const [rows] = await connection.query(query, [id_tugas]);
      const tugas = (rows as any[])[0];

      if (!tugas || !tugas.file_tugas) return null;

      return {
        file_name: tugas.file_tugas,
        original_name: tugas.file_tugas 
      };
    } catch (error) { return null; }
  }

  static async getTugasSaya(idSiswa: number) {
    try { return await PengumpulanModel.findBySiswa(idSiswa); } catch (e) { return []; }
  }
  
  static async kumpulkanTugas(data: PengumpulanData) {
    try {
      const result = await PengumpulanModel.create(data);
      return result.id_pengumpulan;
    } catch (e) { throw e; }
  }

  static async getTugasByMapel(idMapel: number) {
    try { return await TugasModel.findByMapel(idMapel); } catch (e) { return []; }
  }

  // =========================================================================
  // 3. MATERI (FIXED UNTUK PREVIEW & DOWNLOAD)
  // =========================================================================
  static async getMateriByKelas(idKelas: number) {
    try {
      // Ambil semua materi PUBLIK tanpa filter kelas yang ketat
      const query = `
        SELECT 
          m.id_materi, m.judul_materi, m.deskripsi_materi, m.file_materi, 
          m.link_video, m.status, m.tanggal_dibuat,
          COALESCE(mp.nama_mapel, 'Mapel Umum') AS nama_mapel,
          COALESCE(u.nama_lengkap, 'Guru') AS guru_nama
        FROM materi_pembelajaran m  
        LEFT JOIN mata_pelajaran mp ON m.id_mapel = mp.id_mapel
        LEFT JOIN guru g ON m.id_guru = g.id_guru
        LEFT JOIN users u ON g.id_user = u.id_user
        WHERE m.status = 'publik'
        ORDER BY m.id_materi DESC
      `;
      const [rows] = await connection.query(query);
      return Array.isArray(rows) ? rows : [];
    } catch (error) {
      console.error('❌ [SiswaService] Error getMateriByKelas:', error);
      return [];
    }
  }

  // ✅ FUNGSI PENTING: GET FILE MATERI (SIMPLE & PASTI KETEMU)
  static async getMateriFileDetails(id_materi: number, id_kelas_siswa: number) {
    try {
      console.log(`🔍 [SiswaService] Mencari file materi ID: ${id_materi}`);
      
      // Hapus filter status agar file tetap bisa didownload walau draft
      const query = `SELECT file_materi FROM materi_pembelajaran WHERE id_materi = ?`;
      
      const [rows] = await connection.query(query, [id_materi]);
      const materi = (rows as any[])[0];

      if (!materi || !materi.file_materi) {
        console.warn(`❌ Materi ID ${id_materi} tidak punya file.`);
        return null;
      }

      return {
        file_name: materi.file_materi,
        original_name: materi.file_materi // Gunakan nama file sistem sebagai default
      };
    } catch (error) {
      console.error(`❌ Error getMateriFileDetails:`, error);
      return null;
    }
  }

  static async getMateriByMapel(idMapel: number) {
    try { return await MateriModel.findByMapel(idMapel); } catch (e) { return []; }
  }

  // =========================================================================
  // 4. ABSENSI & JADWAL
  // =========================================================================
  static async getAbsensiHariIni(idSiswa: number, tanggal: string) {
    try {
      return await AbsensiModel.findBySiswaAndTanggal(idSiswa, tanggal);
    } catch (error) { return []; }
  }

  static async getRekapAbsensi(idSiswa: number, bulan: number, tahun: number) {
    try {
      return await AbsensiModel.getRekapAbsensiSiswa(idSiswa, bulan, tahun);
    } catch (error) { return { hadir: 0, izin: 0, sakit: 0, alpha: 0 }; }
  }

  static async getJadwalSiswa(idKelas: number) {
    try { return await JadwalPelajaranModel.findByKelas(idKelas); } catch (e) { return []; }
  }

  static async catatKehadiran(idSiswa: number, idKelas: number, idMapel: number, keterangan: string | null) {
    // Logika validasi jadwal & cek duplikat bisa ditambahkan di sini
    // Untuk kesederhanaan, langsung simpan
    const dataAbsensi: CreateAbsensiData = {
      id_siswa: idSiswa,
      id_mapel: idMapel,
      status: 'hadir',
      keterangan: keterangan,
      dibuat_oleh: idSiswa,
      tanggal: new Date().toISOString().split('T')[0]
    };
    const result = await AbsensiModel.create(dataAbsensi);
    return result;
  }

  static async getAbsensiSaya(idSiswa: number) {
    try { return await AbsensiModel.findBySiswaAndTanggal(idSiswa, new Date()); } catch (e) { return []; }
  }

  // =========================================================================
  // 5. PENGUMUMAN
  // =========================================================================
  static async getPengumumanForSiswa(idKelas: number) {
    try {
      const query = `
        SELECT p.*, u.nama_lengkap as guru_nama
        FROM pengumuman p
        LEFT JOIN guru g ON p.id_guru = g.id_guru
        LEFT JOIN users u ON g.id_user = u.id_user
        WHERE (p.target = 'semua') OR (p.target = 'per_kelas' AND p.id_kelas_target = ?)
        ORDER BY p.tanggal_dibuat DESC
      `;
      const [rows] = await connection.query(query, [idKelas]);
      return Array.isArray(rows) ? rows : [];
    } catch (error) {
      console.error('❌ [SiswaService] Error getPengumuman:', error);
      return [];
    }
  }
}