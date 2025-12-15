// backend/src/controllers/guru.controller.ts
import { Request, Response } from 'express';
import { GuruService } from '../services/guru.service';
import { responseSuccess, responseError } from '../utils/helpers';
import path from 'path'; 
import fs from 'fs';

export class GuruController {
  
  static async getDashboard(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      if (!idGuru) return responseError(res, 'Data guru tidak ditemukan', null, 401);
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const stats = await GuruService.getDashboardStats(idGuru);
      responseSuccess(res, 'Dashboard guru berhasil diambil', stats);
    } catch (error) {
      responseError(res, 'Gagal mengambil dashboard guru', error);
    }
  }

  static async getAllMateri(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const materi = await GuruService.getAllMateri(idGuru);
      responseSuccess(res, 'Data materi berhasil diambil', materi);
    } catch (error) {
      responseError(res, 'Gagal mengambil data materi', error);
    }
  }

  static async createMateri(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      const materiData = { ...req.body, id_guru: idGuru, file_materi: req.file ? req.file.filename : null, nama_file_asli: req.file ? req.file.originalname : null };
      const idMateri = await GuruService.createMateri(materiData);
      responseSuccess(res, 'Materi berhasil dibuat', { id_materi: idMateri });
    } catch (error) {
      responseError(res, 'Gagal membuat materi', error);
    }
  }

  static async updateMateri(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const materiData: any = { ...req.body };
      if (req.file) { materiData.file_materi = req.file.filename; materiData.nama_file_asli = req.file.originalname; }
      const success = await GuruService.updateMateri(parseInt(id), materiData);
      success ? responseSuccess(res, 'Materi diperbarui') : responseError(res, 'Materi tidak ditemukan');
    } catch (error) {
      responseError(res, 'Gagal update materi', error);
    }
  }

  static async deleteMateri(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await GuruService.deleteMateri(parseInt(id));
      success ? responseSuccess(res, 'Materi dihapus') : responseError(res, 'Materi tidak ditemukan');
    } catch (error) {
      responseError(res, 'Gagal hapus materi', error);
    }
  }

  static async getAllTugas(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const tugas = await GuruService.getAllTugas(idGuru);
      responseSuccess(res, 'Data tugas berhasil diambil', tugas);
    } catch (error) {
      responseError(res, 'Gagal mengambil data tugas', error);
    }
  }

  static async createTugas(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      if (!req.body.id_kelas) return responseError(res, 'ID Kelas Wajib Diisi!', null, 400);
      const tugasData = {
        ...req.body, id_guru: idGuru, id_kelas: parseInt(req.body.id_kelas), id_mapel: parseInt(req.body.id_mapel),
        file_tugas: req.file ? req.file.filename : null, nama_file_asli: req.file ? req.file.originalname : null,
        tanggal_deadline: req.body.tanggal_deadline ? new Date(req.body.tanggal_deadline) : null
      };
      const idTugas = await GuruService.createTugas(tugasData);
      responseSuccess(res, 'Tugas berhasil dibuat', { id_tugas: idTugas });
    } catch (error) {
      responseError(res, 'Gagal membuat tugas', error);
    }
  }

  static async updateTugas(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tugasData: any = { ...req.body, tanggal_deadline: req.body.tanggal_deadline ? new Date(req.body.tanggal_deadline) : undefined };
      if (req.file) { tugasData.file_tugas = req.file.filename; tugasData.nama_file_asli = req.file.originalname; }
      const success = await GuruService.updateTugas(parseInt(id), tugasData);
      success ? responseSuccess(res, 'Tugas diperbarui') : responseError(res, 'Tugas tidak ditemukan');
    } catch (error) {
      responseError(res, 'Gagal update tugas', error);
    }
  }

  static async deleteTugas(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await GuruService.deleteTugas(parseInt(id));
      success ? responseSuccess(res, 'Tugas dihapus') : responseError(res, 'Tugas tidak ditemukan');
    } catch (error) {
      responseError(res, 'Gagal hapus tugas', error);
    }
  }

  static async downloadTugasFile(req: Request, res: Response) {
    try {
      const { id: idTugas } = req.params;
      const idGuru = (req as any).user.id_guru;
      const fileDetails = await GuruService.getTugasFileDetails(parseInt(idTugas), idGuru);
      if (!fileDetails) return responseError(res, 'File tidak ditemukan', null, 404);
      const filePath = path.resolve(__dirname, '..', '..', 'uploads', 'tugas', fileDetails.file_name);
      if (!fs.existsSync(filePath)) return responseError(res, 'File fisik hilang', null, 404);
      res.download(filePath, fileDetails.original_name);
    } catch (error) {
      responseError(res, 'Gagal download', error);
    }
  }

  // =================================================
  // 🔥 ABSENSI BATCH (MASSAL)
  // =================================================
  static async createAbsensiBatch(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      const { id_kelas, id_mapel, tanggal, data_absensi } = req.body;

      if (!id_kelas || !id_mapel || !data_absensi || !Array.isArray(data_absensi)) {
        return responseError(res, 'Data tidak lengkap', null, 400);
      }

      console.log(`📝 [GuruController] Absensi Batch: Kelas ${id_kelas}, Mapel ${id_mapel}, ${data_absensi.length} Siswa`);

      const result = await GuruService.createAbsensiBatch({
        id_kelas, id_mapel, id_guru: idGuru, 
        tanggal: tanggal || new Date().toISOString().split('T')[0],
        data_absensi
      });

      responseSuccess(res, 'Absensi berhasil dicatat untuk seluruh kelas', result);
    } catch (error) {
      console.error('❌ [GuruController] Error createAbsensiBatch:', error);
      responseError(res, 'Gagal mencatat absensi batch', error);
    }
  }

  static async getAbsensi(req: Request, res: Response) {
    try {
      const { id_kelas, tanggal } = req.query;
      if (!id_kelas || !tanggal) return responseError(res, 'Parameter kurang', null, 400);
      const absensi = await GuruService.getAbsensiByKelas(parseInt(id_kelas as string), tanggal as string);
      responseSuccess(res, 'Data absensi diambil', absensi);
    } catch (error) {
      responseError(res, 'Gagal ambil absensi', error);
    }
  }

  static async createAbsensi(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      const absensiData = { ...req.body, dibuat_oleh: idGuru, tanggal: req.body.tanggal ? new Date(req.body.tanggal).toISOString().split('T')[0] : new Date().toISOString().split('T')[0] };
      const idAbsensi = await GuruService.createAbsensi(absensiData);
      responseSuccess(res, 'Absensi dicatat', { id_absensi: idAbsensi });
    } catch (error) {
      responseError(res, 'Gagal catat absensi', error);
    }
  }

  static async updateAbsensi(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await GuruService.updateAbsensi(parseInt(id), req.body);
      success ? responseSuccess(res, 'Absensi updated') : responseError(res, 'Absensi not found');
    } catch (error) {
      responseError(res, 'Gagal update absensi', error);
    }
  }

  static async deleteAbsensi(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await GuruService.deleteAbsensi(parseInt(id));
      success ? responseSuccess(res, 'Absensi deleted') : responseError(res, 'Absensi not found');
    } catch (error) {
      responseError(res, 'Gagal hapus absensi', error);
    }
  }

  // =====================================================================
  // PENGUMUMAN & LAINNYA
  // =====================================================================
  static async getAllPengumuman(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const pengumuman = await GuruService.getAllPengumuman(idGuru);
      responseSuccess(res, 'Data pengumuman diambil', pengumuman);
    } catch (error) {
      responseError(res, 'Gagal ambil pengumuman', error);
    }
  }

  static async createPengumuman(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      const pengumumanData = { ...req.body, id_guru: idGuru };
      const idPengumuman = await GuruService.createPengumuman(pengumumanData);
      responseSuccess(res, 'Pengumuman dibuat', { id_pengumuman: idPengumuman });
    } catch (error) {
      responseError(res, 'Gagal buat pengumuman', error);
    }
  }

  static async updatePengumuman(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await GuruService.updatePengumuman(parseInt(id), req.body);
      success ? responseSuccess(res, 'Pengumuman updated') : responseError(res, 'Pengumuman not found');
    } catch (error) {
      responseError(res, 'Gagal update pengumuman', error);
    }
  }

  static async deletePengumuman(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = await GuruService.deletePengumuman(parseInt(id));
      success ? responseSuccess(res, 'Pengumuman deleted') : responseError(res, 'Pengumuman not found');
    } catch (error) {
      responseError(res, 'Gagal hapus pengumuman', error);
    }
  }

  static async getPengumpulanTugas(req: Request, res: Response) {
    try {
      const { id_tugas } = req.params;
      const pengumpulan = await GuruService.getPengumpulanByTugas(parseInt(id_tugas));
      responseSuccess(res, 'Data pengumpulan diambil', pengumpulan);
    } catch (error) {
      responseError(res, 'Gagal ambil pengumpulan', error);
    }
  }

  static async updateNilaiTugas(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { nilai, catatan } = req.body;
      if (nilai === undefined) return responseError(res, 'Nilai diperlukan', null, 400);
      const success = await GuruService.updateNilaiTugas(parseInt(id), nilai, catatan || '');
      success ? responseSuccess(res, 'Nilai diperbarui') : responseError(res, 'Pengumpulan tidak ditemukan');
    } catch (error) {
      responseError(res, 'Gagal update nilai', error);
    }
  }

  static async downloadSubmissionFile(req: Request, res: Response) {
    try {
      const { id: idPengumpulan } = req.params;
      const idGuru = (req as any).user.id_guru;
      const fileDetails = await GuruService.getSubmissionFileDetails(parseInt(idPengumpulan), idGuru);
      if (!fileDetails) return responseError(res, 'File tidak ditemukan', null, 404);
      const filePath = path.resolve(__dirname, '..', '..', 'uploads', 'tugas', fileDetails.file_name);
      if (!fs.existsSync(filePath)) return responseError(res, 'File fisik hilang', null, 404);
      res.download(filePath, fileDetails.original_name);
    } catch (error) {
      responseError(res, 'Gagal download', error);
    }
  }

  static async getKelasSaya(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      const kelas = await GuruService.getKelasSaya(idGuru);
      responseSuccess(res, 'Kelas berhasil diambil', kelas);
    } catch (error) {
      responseError(res, 'Gagal ambil kelas', error);
    }
  }

  static async getSiswaByKelas(req: Request, res: Response) {
    try {
      const { id_kelas } = req.params;
      const idGuru = (req as any).user.id_guru;
      if (!id_kelas) return responseError(res, 'ID Kelas diperlukan', null, 400);
      const kelas = await GuruService.getKelasSaya(idGuru);
      const kelasDitemukan = kelas.find((k: any) => k.id_kelas === parseInt(id_kelas));
      if (!kelasDitemukan) return responseError(res, 'Anda bukan wali kelas ini', null, 403);
      const siswa = await GuruService.getSiswaByKelas(parseInt(id_kelas));
      responseSuccess(res, 'Data siswa berhasil diambil', siswa);
    } catch (error) {
      responseError(res, 'Gagal ambil data siswa', error);
    }
  }

  static async getMapelSaya(req: Request, res: Response) {
    try {
      const idGuru = (req as any).user.id_guru;
      const mataPelajaran = await GuruService.getMapelSaya(idGuru);
      responseSuccess(res, 'Data mapel diambil', mataPelajaran);
    } catch (error) {
      responseError(res, 'Gagal ambil mapel', error);
    }
  }

  static async getNilaiKelas(req: Request, res: Response) { responseError(res, 'Fitur belum tersedia', null, 501); }
  static async inputNilai(req: Request, res: Response) { responseError(res, 'Fitur belum tersedia', null, 501); }
  static async updateNilai(req: Request, res: Response) { responseError(res, 'Fitur belum tersedia', null, 501); }
}