import { Router } from 'express';
import { SiswaController } from '../controllers/siswa.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { uploadMiddleware } from '../middleware/upload.middleware';

const router = Router();

console.log('🔄 [SiswaRoutes] Menginisialisasi routes siswa...');

router.use(authMiddleware('siswa'));

// Dashboard
router.get('/dashboard', SiswaController.getDashboard);

// Materi Routes
router.get('/materi', SiswaController.getAllMateri);
router.get('/materi/mapel/:id_mapel', SiswaController.getMateriByMapel);
router.get(
  '/materi/:id_materi/download',
  SiswaController.downloadMateriFile
);

// Tugas Routes
router.get('/tugas', SiswaController.getAllTugas);
router.get('/tugas/mapel/:id_mapel', SiswaController.getTugasByMapel);
router.get('/tugas-saya', SiswaController.getTugasSaya);
router.post('/tugas/kumpulkan', uploadMiddleware('tugas').single('file'), SiswaController.kumpulkanTugas);
router.get('/tugas/:id_tugas/download', SiswaController.downloadTugasFile);

// Absensi Routes
router.get('/absensi', SiswaController.getAbsensiSaya);
router.get('/absensi/rekap', SiswaController.getRekapAbsensi);
// --- ⬇️ TAMBAHKAN RUTE BARU DI SINI ⬇️ ---
router.post('/absensi/hadir', SiswaController.catatKehadiran);
// --- ⬆️ BATAS RUTE BARU ⬆️ ---

// Pengumuman Routes
router.get('/pengumuman', SiswaController.getPengumuman);

// --- ⬇️ TAMBAHKAN RUTE JADWAL SISWA ⬇️ ---
router.get('/jadwal-saya', SiswaController.getJadwalSaya);
// --- ⬆️ BATAS RUTE BARU ⬆️ ---

console.log('✅ [SiswaRoutes] Routes siswa siap');

export default router;