import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

console.log('Auth routes initializing...');

// Test route untuk memastikan router bekerja
router.get('/test', (req, res) => {
  console.log('Auth test route hit');
  res.json({
    success: true,
    message: 'Auth router is working!'
  });
});

// Public routes
router.post('/login', (req, res) => {
  console.log('Auth login route hit');
  AuthController.login(req, res);
});

// Protected routes
router.get('/profile', authMiddleware(), (req, res) => {
  AuthController.getProfile(req, res);
});

router.put('/profile', authMiddleware(), (req, res) => {
  AuthController.updateProfile(req, res);
});

router.put('/change-password', authMiddleware(), (req, res) => {
  AuthController.changePassword(req, res);
});

console.log('Auth routes initialized');

export default router;