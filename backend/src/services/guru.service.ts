// backend/src/services/guru.service.ts
import { connection } from '../config/database'; 
import { KelasModel } from '../models/kelas.model';
import { MateriModel } from '../models/materi.model';
import { TugasModel } from '../models/tugaskuis.model';
import { PengumpulanModel } from '../models/pengumpulan.model';
import { AbsensiModel } from '../models/absensi.model';
import { PengumumanModel } from '../models/pengumuman.model';

export class GuruService {
  
  // ===================== DASHBOARD =====================
  static async getDashboardStats(idGuru: number) { 
    try {
      const kelas = await KelasModel.findByGuru(idGuru); 
      
      const statsKelas = await Promise.all(
        kelas.map(async (k) => {
          const siswa = await KelasModel.getSiswaByKelas(k.id_kelas);
          return { id_kelas: k.id_kelas, nama_kelas: k.nama_kelas, jumlah_siswa: siswa.length, siswa: siswa };
        })
      );

      const [semuaTugas, semuaMateri, semuaPengumuman] = await Promise.all([
        TugasModel.findAll(),
        MateriModel.findAll(),
        PengumumanModel.findAll()
      ]);

      const tugasAktif = semuaTugas.filter((t: any) => t.id_guru === idGuru);
      const materiTerbaru = semuaMateri.filter((m: any) => m.id_guru === idGuru);
      const pengumumanTerbaru = semuaPengumuman.filter((p: any) => p.id_guru === idGuru);

      const today = new Date().toISOString().split('T')[0];
      let absensiHariIni = [];
      try {
        absensiHariIni = await AbsensiModel.findByGuruAndTanggal(idGuru, today);
      } catch (e) { absensiHariIni = []; }

      return {
        stats_kelas: statsKelas,
        tugas_aktif: tugasAktif.slice(0, 5),
        pengumuman_terbaru: pengumumanTerbaru.slice(0, 5),
        materi_terbaru: materiTerbaru.slice(0, 5),
        absensi_hari_ini: absensiHariIni,
        summary: {
          total_kelas: statsKelas.length,
          total_siswa: statsKelas.reduce((sum, k) => sum + k.jumlah_siswa, 0),
          total_tugas_aktif: tugasAktif.length,
          total_materi: materiTerbaru.length,
          total_pengumuman: pengumumanTerbaru.length
        }
      };
    } catch (error) {
      console.error('❌ [GuruService] Error getDashboardStats:', error);
      return { stats_kelas: [], tugas_aktif: [], pengumuman_terbaru: [], materi_terbaru: [], absensi_hari_ini: [], summary: { total_kelas: 0, total_siswa: 0, total_tugas_aktif: 0, total_materi: 0, total_pengumuman: 0 } };
    }
  }

  // ===================== DATA PENDUKUNG =====================
  static async getMapelSaya(idGuru: number): Promise<any[]> {
    try {
      const query = `SELECT id_mapel as id, nama_mapel FROM mata_pelajaran WHERE id_guru_pengampu = ?`;
      const [results] = await connection.execute(query, [idGuru]);
      return results as any[];
    } catch (e) { return []; }
  }

  static async getKelasSaya(idGuru: number) {
    try { return await KelasModel.findByGuru(idGuru); } catch (e) { return []; }
  }

  static async getSiswaByKelas(idKelas: number) {
    try { return await KelasModel.getSiswaByKelas(idKelas); } catch (e) { return []; }
  }

  // ===================== MATERI =====================
  static async getAllMateri(idGuru: number) { 
    try {
      const semuaMateri = await MateriModel.findAll();
      return semuaMateri.filter((m: any) => m.id_guru === idGuru);
    } catch (error) { return []; }
  }

  static async createMateri(materiData: any) {
    try { return await MateriModel.create(materiData); } catch (e) { throw e; }
  }

  static async updateMateri(id: number, materiData: any) {
    try { return await MateriModel.update(id, materiData); } catch (e) { throw e; }
  }

  static async deleteMateri(id: number) {
    try { return await MateriModel.delete(id); } catch (e) { throw e; }
  }

  // ===================== TUGAS =====================
  static async getAllTugas(idGuru: number) { 
    try {
      const semuaTugas = await TugasModel.findAll(); 
      return semuaTugas.filter((t: any) => t.id_guru === idGuru);
    } catch (error) { return []; }
  }

  static async createTugas(tugasData: any) {
    try { return await TugasModel.create(tugasData); } catch (e) { throw e; }
  }

  static async updateTugas(id: number, tugasData: any) {
    try { return await TugasModel.update(id, tugasData); } catch (e) { throw e; }
  }

  static async deleteTugas(id: number) {
    try { return await TugasModel.delete(id); } catch (e) { throw e; }
  }

  static async getTugasFileDetails(idTugas: number, idGuru: number) {
    try {
      const tugas = await TugasModel.findById(idTugas);
      if (!tugas || tugas.id_guru !== idGuru) return null;
      return { file_name: tugas.file_tugas, original_name: (tugas as any).nama_file_asli || tugas.file_tugas };
    } catch (e) { return null; }
  }

  // ===================== ABSENSI (LENGKAP) =====================
  
  // 1. Absensi Massal (Batch) - PENTING!
  static async createAbsensiBatch(payload: any) {
    try {
      return await AbsensiModel.createBatch(payload);
    } catch (error) {
      console.error('❌ Error createAbsensiBatch service:', error);
      throw error;
    }
  }

  // 2. Absensi Satuan
  static async createAbsensi(d: any) { 
    try { return await AbsensiModel.create(d); } catch (e) { throw e; } 
  }

  // 3. Get Absensi
  static async getAbsensiByKelas(idKelas: number, tanggal: string) {
    try { return await AbsensiModel.findByKelasAndTanggal(idKelas, tanggal); } catch (e) { return []; }
  }

  static async updateAbsensi(id: number, d: any) { try { return await AbsensiModel.update(id, d); } catch (e) { throw e; } }
  static async deleteAbsensi(id: number) { try { return await AbsensiModel.delete(id); } catch (e) { throw e; } }

  // ===================== PENGUMUMAN =====================
  static async getAllPengumuman(idGuru: number) { 
    try {
      const all = await PengumumanModel.findAll();
      return all.filter((p: any) => p.id_guru === idGuru);
    } catch (e) { return []; }
  }
  static async createPengumuman(d: any) { try { return await PengumumanModel.create(d); } catch (e) { throw e; } }
  static async updatePengumuman(id: number, d: any) { try { return await PengumumanModel.update(id, d); } catch (e) { throw e; } }
  static async deletePengumuman(id: number) { try { return await PengumumanModel.delete(id); } catch (e) { throw e; } }

  // ===================== PENGUMPULAN TUGAS =====================
  static async getPengumpulanByTugas(idTugas: number) {
    try { return await PengumpulanModel.findByTugas(idTugas); } catch (e) { return []; }
  }

  static async updateNilaiTugas(idPengumpulan: number, nilai: number, catatan: string) {
    try { return await PengumpulanModel.updateNilai(idPengumpulan, nilai, catatan); } catch (e) { throw e; }
  }

  static async getSubmissionFileDetails(idPengumpulan: number, idGuru: number) {
    try {
      const sub = await PengumpulanModel.findById(idPengumpulan);
      if (!sub) return null;
      const tugas = await TugasModel.findById(sub.id_tugas);
      if (!tugas || tugas.id_guru !== idGuru) return null;
      return { file_name: sub.file_jawaban, original_name: (sub as any).nama_file_asli || sub.file_jawaban };
    } catch (e) { return null; }
  }
}