// backend/src/routes/guru.routes.ts
import { Router } from 'express';
import { GuruController } from '../controllers/guru.controller';
import { authMiddleware } from '../middleware/auth.middleware'; // Pastikan sesuai dengan export di middleware
import { uploadMiddleware } from '../middleware/upload.middleware';

const router = Router();

// Middleware Global (Hanya Guru)
router.use(authMiddleware('guru'));

// Dashboard
router.get('/dashboard', GuruController.getDashboard);

// Data Pendukung
router.get('/kelas-saya', GuruController.getKelasSaya);
router.get('/mata-pelajaran', GuruController.getMapelSaya);
router.get('/kelas/:id_kelas/siswa', GuruController.getSiswaByKelas);

// Materi
router.get('/materi', GuruController.getAllMateri);
router.post('/materi', uploadMiddleware('materi').single('file'), GuruController.createMateri);
router.put('/materi/:id', uploadMiddleware('materi').single('file'), GuruController.updateMateri);
router.delete('/materi/:id', GuruController.deleteMateri);

// Tugas
router.get('/tugas', GuruController.getAllTugas);
router.post('/tugas', uploadMiddleware('tugas').single('file'), GuruController.createTugas);
router.put('/tugas/:id', uploadMiddleware('tugas').single('file'), GuruController.updateTugas);
router.delete('/tugas/:id', GuruController.deleteTugas);
router.get('/tugas/:id/download', GuruController.downloadTugasFile);

// Absensi
router.post('/absensi/batch', GuruController.createAbsensiBatch); // ✅ ROUTE PENTING
router.get('/absensi', GuruController.getAbsensi);
router.post('/absensi', GuruController.createAbsensi);
router.put('/absensi/:id', GuruController.updateAbsensi);
router.delete('/absensi/:id', GuruController.deleteAbsensi);

// Pengumuman
router.get('/pengumuman', GuruController.getAllPengumuman);
router.post('/pengumuman', GuruController.createPengumuman);
router.put('/pengumuman/:id', GuruController.updatePengumuman);
router.delete('/pengumuman/:id', GuruController.deletePengumuman);

// Penilaian
router.get('/tugas/:id_tugas/pengumpulan', GuruController.getPengumpulanTugas);
router.put('/pengumpulan/:id/nilai', GuruController.updateNilaiTugas);
router.get('/pengumpulan/:id/download', GuruController.downloadSubmissionFile);

export default router;