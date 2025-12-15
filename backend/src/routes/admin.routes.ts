import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Admin routes placeholder
router.use(authMiddleware('guru')); // Untuk sementara gunakan guru sebagai admin

router.get('/dashboard', (req, res) => {
  res.json({
    success: true,
    message: 'Admin dashboard',
    data: {
      total_siswa: 0,
      total_guru: 0,
      total_kelas: 0
    }
  });
});

export default router;