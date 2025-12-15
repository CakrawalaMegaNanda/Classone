// frontend/src/services/siswa.service.ts
import api from './api'; // ✅ PERBAIKAN: Mengarah ke file api.ts di folder yang sama
import { 
  DashboardStats, 
  MateriPembelajaran, 
  Tugas, 
  Absensi, 
  Pengumuman,
  NilaiSiswa,
  JadwalPelajaran,
  PengumpulanTugas
} from '../types/database';

export class SiswaService {

  // ===================== DASHBOARD =====================
  static async getDashboardStats(): Promise<{ success: boolean; data: any }> {
    const response = await api.get('/siswa/dashboard');
    return response.data;
  }

  // ===================== MATERI PEMBELAJARAN =====================
  static async getAllMateri(): Promise<{ success: boolean; data: MateriPembelajaran[] }> {
    const response = await api.get('/siswa/materi');
    return response.data;
  }

  // Fungsi Download Biasa
  static async downloadMateri(idMateri: number, namaFileAsli: string): Promise<void> {
    try {
      const response = await api.get(`/siswa/materi/${idMateri}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', namaFileAsli);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading materi file:", error);
      throw new Error("Gagal mengunduh file materi.");
    }
  }

  // ✅ FUNGSI PREVIEW (POPUP)
  static async downloadMateriBlob(idMateri: number): Promise<Blob> {
    try {
      const response = await api.get(`/siswa/materi/${idMateri}/download`, { 
        responseType: 'blob' 
      });
      return response.data; 
    } catch (error) {
      console.error("Error fetching blob:", error);
      throw new Error("Gagal memuat file preview.");
    }
  }

  // ===================== TUGAS =====================
  static async getAllTugas(): Promise<{ success: boolean; data: Tugas[] }> {
    const response = await api.get('/siswa/tugas');
    return response.data;
  }

  static async getTugasSaya(): Promise<{ success: boolean; data: PengumpulanTugas[] }> {
    const response = await api.get('/siswa/tugas-saya');
    return response.data;
  }

  static async downloadTugas(idTugas: number, namaFileAsli: string): Promise<void> {
    try {
      const response = await api.get(`/siswa/tugas/${idTugas}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', namaFileAsli);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading tugas file:", error);
      throw new Error("Gagal mengunduh file.");
    }
  }

  // ===================== JADWAL & ABSENSI =====================
  static async getJadwalSaya(): Promise<{ success: boolean; data: JadwalPelajaran[] }> {
    try {
      const response = await api.get('/siswa/jadwal-saya'); 
      return response.data;
    } catch (error) {
       console.error("Error fetching jadwal:", error);
       throw new Error("Gagal mengambil jadwal.");
    }
  }

  static async catatKehadiran(id_mapel: number, keterangan?: string): Promise<{ success: boolean; data: any }> {
    try {
      const response = await api.post('/siswa/absensi/hadir', {
        id_mapel: id_mapel,
        keterangan: keterangan
      });
      return response.data;
    } catch (error: any) {
      console.error("Error catat kehadiran:", error);
      throw new Error(error.response?.data?.message || "Gagal mencatat kehadiran.");
    }
  }
  
  static async getAbsensiHariIni(): Promise<{ success: boolean; data: Absensi[] }> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await api.get(`/siswa/absensi?tanggal=${today}`); 
      return response.data;
    } catch (error) {
      return { success: false, data: [] };
    }
  }
  
  // ===================== LAINNYA =====================
  static async getAllPengumuman(): Promise<{ success: boolean; data: Pengumuman[] }> {
    try {
      const response = await api.get('/siswa/pengumuman');
      return response.data;
    } catch (error: any) {
      console.error("Error fetching pengumuman:", error);
      throw new Error("Gagal mengambil data pengumuman.");
    }
  }
  
  static async getNilaiSaya(): Promise<{ success: boolean; data: NilaiSiswa[] }> {
    const response = await api.get('/siswa/nilai-saya');
    return response.data;
  }
}