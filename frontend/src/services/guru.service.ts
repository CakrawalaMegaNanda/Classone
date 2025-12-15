// frontend/src/services/guru.service.ts
import api from './api'; // Pastikan path ini benar sesuai struktur folder Anda

// Definisi Tipe Data (Opsional, agar coding lebih aman)
export interface AbsensiBatchData {
  id_kelas: number;
  id_mapel: number;
  id_guru: number;
  tanggal: string;
  data_absensi: { id_siswa: number; status: string; keterangan: string }[];
}

export class GuruService {

  // =================================================================
  // DASHBOARD
  // =================================================================
  static async getDashboardStats() {
    const response = await api.get('/guru/dashboard');
    return response.data;
  }

  // =================================================================
  // DATA PENDUKUNG (KELAS, SISWA, MAPEL)
  // =================================================================
  static async getKelasSaya() {
    const response = await api.get('/guru/kelas-saya');
    return response.data;
  }

  static async getMapelSaya() {
    const response = await api.get('/guru/mata-pelajaran');
    return response.data;
  }

  static async getSiswaByKelas(idKelas: number) {
    const response = await api.get(`/guru/kelas/${idKelas}/siswa`);
    return response.data;
  }

  // =================================================================
  // ABSENSI
  // =================================================================
  
  // ✅ Absensi Massal (Batch) - Fitur Utama Kita
  static async createAbsensiBatch(data: AbsensiBatchData) {
    const response = await api.post('/guru/absensi/batch', data);
    return response.data;
  }

  // Ambil history absensi
  static async getAbsensi(idKelas: number, tanggal: string) {
    const response = await api.get(`/guru/absensi?id_kelas=${idKelas}&tanggal=${tanggal}`);
    return response.data;
  }

  // =================================================================
  // MATERI PEMBELAJARAN
  // =================================================================
  static async getAllMateri() {
    const response = await api.get('/guru/materi');
    return response.data;
  }

  static async createMateri(formData: FormData) {
    const response = await api.post('/guru/materi', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }

  static async updateMateri(id: number, formData: FormData) {
    const response = await api.put(`/guru/materi/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }

  static async deleteMateri(id: number) {
    const response = await api.delete(`/guru/materi/${id}`);
    return response.data;
  }

  // =================================================================
  // TUGAS & KUIS
  // =================================================================
  static async getAllTugas() {
    const response = await api.get('/guru/tugas');
    return response.data;
  }

  static async createTugas(formData: FormData) {
    const response = await api.post('/guru/tugas', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }

  static async updateTugas(id: number, formData: FormData) {
    const response = await api.put(`/guru/tugas/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }

  static async deleteTugas(id: number) {
    const response = await api.delete(`/guru/tugas/${id}`);
    return response.data;
  }

  static async downloadTugas(id: number, filename: string) {
    const response = await api.get(`/guru/tugas/${id}/download`, { responseType: 'blob' });
    // Helper download file
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  // =================================================================
  // PENGUMUMAN
  // =================================================================
  static async getAllPengumuman() {
    const response = await api.get('/guru/pengumuman');
    return response.data;
  }

  static async createPengumuman(data: any) {
    const response = await api.post('/guru/pengumuman', data);
    return response.data;
  }

  static async updatePengumuman(id: number, data: any) {
    const response = await api.put(`/guru/pengumuman/${id}`, data);
    return response.data;
  }

  static async deletePengumuman(id: number) {
    const response = await api.delete(`/guru/pengumuman/${id}`);
    return response.data;
  }

  // =================================================================
  // PENILAIAN & PENGUMPULAN TUGAS
  // =================================================================
  static async getPengumpulanTugas(idTugas: number) {
    const response = await api.get(`/guru/tugas/${idTugas}/pengumpulan`);
    return response.data;
  }

  static async updateNilaiTugas(idPengumpulan: number, nilai: number, catatan: string) {
    const response = await api.put(`/guru/pengumpulan/${idPengumpulan}/nilai`, { nilai, catatan });
    return response.data;
  }

  static async downloadJawabanSiswa(idPengumpulan: number, filename: string) {
    const response = await api.get(`/guru/pengumpulan/${idPengumpulan}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}