// backend/src/controllers/siswa.controller.ts
import { Request, Response } from 'express';
import { SiswaService } from '../services/siswa.service';
import { responseSuccess, responseError } from '../utils/helpers';
import path from 'path'; 
import fs from 'fs'; 

export class SiswaController {
  
  // ============================================================
  // DASHBOARD
  // ============================================================
  static async getDashboard(req: Request, res: Response) {
    try {
      const idSiswa = (req as any).user.id_siswa; 
      const idKelas = (req as any).user.id_kelas; 
      if (!idSiswa || !idKelas) return responseError(res, 'Data siswa tidak lengkap', null, 401);
      
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const stats = await SiswaService.getDashboardStats(idSiswa, idKelas);
      responseSuccess(res, 'Dashboard siswa berhasil diambil', stats);
    } catch (error) {
      responseError(res, 'Gagal mengambil dashboard siswa', error);
    }
  }

  // ============================================================
  // MATERI (DOWNLOAD & PREVIEW DIPERBAIKI)
  // ============================================================
  static async getAllMateri(req: Request, res: Response) {
    try {
      const idKelas = (req as any).user.id_kelas;
      if (!idKelas) return responseError(res, 'Token tidak valid', null, 401);
      
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const materi = await SiswaService.getMateriByKelas(idKelas);
      responseSuccess(res, 'Data materi berhasil diambil', materi);
    } catch (error) {
      responseError(res, 'Gagal mengambil data materi', error);
    }
  }

  static async getMateriByMapel(req: Request, res: Response) {
    try {
      const { id_mapel } = req.params;
      const materi = await SiswaService.getMateriByMapel(parseInt(id_mapel));
      responseSuccess(res, 'Data materi berhasil diambil', materi);
    } catch (error) {
      responseError(res, 'Gagal mengambil data materi', error);
    }
  }

  // ✅ LOGIKA DOWNLOAD & PREVIEW YANG KUAT (ANTI-GAGAL)
  static async downloadMateriFile(req: Request, res: Response) {
    try {
      const { id_materi } = req.params; 
      const idSiswa = (req as any).user.id_siswa;
      const idKelas = (req as any).user.id_kelas;

      if (!idSiswa || !idKelas) {
         return res.status(401).json({ success: false, message: 'Autentikasi tidak valid' });
      }

      // 1. Ambil Info File dari DB
      const fileDetails = await SiswaService.getMateriFileDetails(parseInt(id_materi), idKelas);
      
      if (!fileDetails || !fileDetails.file_name) {
        return res.status(404).json({ success: false, message: 'Data materi tidak ditemukan di database' });
      }

      const fileName = fileDetails.file_name;
      console.log(`📂 [Controller] Mencari fisik file: "${fileName}"`);

      // 2. Cari File Fisik (Strategi Multi-Path)
      // Ini akan mencari file di beberapa kemungkinan lokasi folder uploads
      const possiblePaths = [
        path.join(process.cwd(), 'uploads', 'materi', fileName),           // Root/uploads
        path.join(__dirname, '../../uploads', 'materi', fileName),         // src/../uploads
        path.join(__dirname, '../../../uploads', 'materi', fileName)       // Mundur 3 langkah
      ];

      let finalPath = '';
      let found = false;

      for (const p of possiblePaths) {
        if (fs.existsSync(p)) {
          finalPath = p;
          found = true;
          console.log(`✅ File fisik DITEMUKAN di: ${finalPath}`);
          break;
        }
      }

      if (!found) {
        console.error(`❌ File fisik TIDAK DITEMUKAN di manapun!`);
        return res.status(404).json({ success: false, message: 'File fisik hilang dari server' });
      }

      // 3. Tentukan MIME Type (Agar Preview Jalan)
      const ext = path.extname(fileName).toLowerCase();
      let mimeType = 'application/octet-stream'; // Default download

      if (ext === '.pdf') mimeType = 'application/pdf';
      else if (['.jpg', '.jpeg'].includes(ext)) mimeType = 'image/jpeg';
      else if (['.png'].includes(ext)) mimeType = 'image/png';
      else if (['.gif'].includes(ext)) mimeType = 'image/gif';
      else if (['.mp4'].includes(ext)) mimeType = 'video/mp4';
      else if (['.txt'].includes(ext)) mimeType = 'text/plain';

      // 4. Kirim File dengan Header yang Benar
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${fileDetails.original_name}"`);
      
      res.sendFile(finalPath);

    } catch (error) {
      console.error("❌ [Controller] Download Error:", error);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Gagal memuat file', error: (error as Error).message });
      }
    }
  }

  // ============================================================
  // TUGAS
  // ============================================================
  static async getAllTugas(req: Request, res: Response) {
    try {
      const idKelas = (req as any).user.id_kelas;
      if (!idKelas) return responseError(res, 'Token tidak valid', null, 401);

      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const tugas = await SiswaService.getTugasByKelas(idKelas);
      responseSuccess(res, 'Data tugas berhasil diambil', tugas);
    } catch (error) {
      responseError(res, 'Gagal mengambil data tugas', error);
    }
  }

  static async getTugasByMapel(req: Request, res: Response) {
    try {
      const { id_mapel } = req.params;
      const tugas = await SiswaService.getTugasByMapel(parseInt(id_mapel));
      responseSuccess(res, 'Data tugas berhasil diambil', tugas);
    } catch (error) {
      responseError(res, 'Gagal mengambil data tugas', error);
    }
  }

  static async getTugasSaya(req: Request, res: Response) {
    try {
      const idSiswa = (req as any).user.id_siswa;
      const tugas = await SiswaService.getTugasSaya(idSiswa);
      responseSuccess(res, 'Data tugas saya berhasil diambil', tugas);
    } catch (error) {
      responseError(res, 'Gagal mengambil data tugas saya', error);
    }
  }

  static async kumpulkanTugas(req: Request, res: Response) {
    try {
      const idSiswa = (req as any).user.id_siswa;
      const pengumpulanData = {
        id_tugas: req.body.id_tugas, 
        id_siswa: idSiswa,
        jawaban_teks: req.body.jawaban_teks || null, 
        file_jawaban: req.file ? req.file.filename : null,
        nama_file_asli: req.file ? req.file.originalname : null
      };
      if (!pengumpulanData.id_tugas) {
        return responseError(res, 'ID Tugas tidak boleh kosong', null, 400);
      }
      const idPengumpulan = await SiswaService.kumpulkanTugas(pengumpulanData);
      responseSuccess(res, 'Tugas berhasil dikumpulkan', { id_pengumpulan: idPengumpulan });
    } catch (error) {
      responseError(res, 'Gagal mengumpulkan tugas', error);
    }
  }

  static async downloadTugasFile(req: Request, res: Response) {
    try {
      const { id_tugas } = req.params;
      const idSiswa = (req as any).user.id_siswa;
      const idKelas = (req as any).user.id_kelas;
      
      if (!idSiswa || !idKelas) return responseError(res, 'Autentikasi tidak valid', null, 401);

      const tugasDetails = await SiswaService.getTugasFileDetails(parseInt(id_tugas), idKelas);
      
      if (!tugasDetails || !tugasDetails.file_name) { 
        return responseError(res, 'Tugas tidak ditemukan', null, 404);
      }
      
      const fileName = tugasDetails.file_name;
      
      // Cari File Fisik (Multi-Path)
      const possiblePaths = [
        path.join(process.cwd(), 'uploads', 'tugas', fileName),           
        path.join(__dirname, '../../uploads', 'tugas', fileName)
      ];

      let finalPath = '';
      for (const p of possiblePaths) {
        if (fs.existsSync(p)) { finalPath = p; break; }
      }

      if (!finalPath) {
        return responseError(res, 'File fisik tidak ditemukan di server', null, 404);
      }
      
      // Tugas didownload (bukan preview)
      res.download(finalPath, tugasDetails.original_name || fileName); 

    } catch (error) {
      responseError(res, 'Gagal men-download file', error);
    }
  }

  // ============================================================
  // JADWAL & ABSENSI
  // ============================================================
  static async getJadwalSaya(req: Request, res: Response) {
    try {
      const idKelas = (req as any).user.id_kelas;
      const jadwal = await SiswaService.getJadwalSiswa(idKelas);
      responseSuccess(res, 'Jadwal siswa berhasil diambil', jadwal);
    } catch (error) {
      responseError(res, 'Gagal mengambil jadwal siswa', error);
    }
  }

  // ✅ ABSENSI HARIAN (DEFAULT HARI INI)
  static async getAbsensiSaya(req: Request, res: Response) {
    try {
      const idSiswa = (req as any).user.id_siswa;
      // Ambil tanggal dari query, atau pakai hari ini (YYYY-MM-DD)
      const tanggal = (req.query.tanggal as string) || new Date().toISOString().split('T')[0];

      const absensi = await SiswaService.getAbsensiHariIni(idSiswa, tanggal);
      responseSuccess(res, 'Data absensi berhasil diambil', absensi);
    } catch (error) {
      // Return array kosong agar frontend tidak error
      res.json({ success: true, data: [] });
    }
  }

  static async catatKehadiran(req: Request, res: Response) {
    try {
      const idSiswa = (req as any).user.id_siswa;
      const idKelas = (req as any).user.id_kelas;
      const { id_mapel, keterangan } = req.body;
      
      if (!id_mapel) return responseError(res, 'id_mapel tidak boleh kosong', null, 400);
      
      const result = await SiswaService.catatKehadiran(idSiswa, idKelas, parseInt(id_mapel), keterangan || null);
      responseSuccess(res, 'Kehadiran berhasil dicatat', result);
    } catch (error: any) {
      if (error.message.includes('sudah diabsen')) return responseError(res, error.message, null, 409);
      responseError(res, 'Gagal mencatat kehadiran', error);
    }
  }

  // ✅ REKAP ABSENSI (DASHBOARD)
  static async getRekapAbsensi(req: Request, res: Response) {
    try {
      const idSiswa = (req as any).user.id_siswa;
      const { bulan, tahun } = req.query;
      
      const bulanCari = bulan ? parseInt(bulan as string) : new Date().getMonth() + 1;
      const tahunCari = tahun ? parseInt(tahun as string) : new Date().getFullYear();

      const rekap = await SiswaService.getRekapAbsensi(idSiswa, bulanCari, tahunCari);
      responseSuccess(res, 'Rekap absensi berhasil diambil', rekap);
    } catch (error) {
      // Return default 0 agar dashboard tidak blank
      res.json({ success: true, data: { hadir: 0, izin: 0, sakit: 0, alpha: 0 } });
    }
  }

  // ============================================================
  // PENGUMUMAN
  // ============================================================
  static async getPengumuman(req: Request, res: Response) {
    try {
      const idKelas = (req as any).user.id_kelas;
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const pengumuman = await SiswaService.getPengumumanForSiswa(idKelas);
      responseSuccess(res, 'Data pengumuman berhasil diambil', pengumuman);
    } catch (error) {
      console.error('❌ [SiswaController] Error getPengumuman:', error);
      responseError(res, 'Gagal mengambil data pengumuman', error);
    }
  }
}