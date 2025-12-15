import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { environment } from './config/environment';
import { errorMiddleware } from './middleware/error.middleware';

// Import routes
import authRoutes from './routes/auth.routes';
import guruRoutes from './routes/guru.routes';
import siswaRoutes from './routes/siswa.routes';
import adminRoutes from './routes/admin.routes';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files (DINONAKTIFKAN KARENA ALASAN KEAMANAN)
// Kita akan menggunakan endpoint khusus untuk menyajikan file
// app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Debug middleware untuk log semua request
app.use((req, res, next) => {
  console.log('=== REQUEST DEBUG ===');
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Original URL:', req.originalUrl);
  console.log('Path:', req.path);
  console.log('Base URL:', req.baseUrl);
  console.log('=====================');
  next();
});

// Test basic route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Test route works!' });
});

// Test auth route directly in app.ts
app.post('/api/auth/test-login', (req, res) => {
  console.log('Test login body:', req.body);
  res.json({
    success: true,
    message: 'Test login endpoint works!',
    received: req.body
  });
});

// Routes - Pastikan ini dieksekusi
console.log('Setting up routes...');
app.use('/api/auth', authRoutes);
app.use('/api/guru', guruRoutes);
app.use('/api/siswa', siswaRoutes);
app.use('/api/admin', adminRoutes);
console.log('Routes setup completed');

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: environment.NODE_ENV
  });
});

// Error handling middleware
app.use(errorMiddleware);

// 404 handler untuk API routes
app.use('/api/*', (req, res) => {
  console.log('404 - API Route not found:', req.originalUrl);
  console.log('Available routes should include /api/auth/login');
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.originalUrl}`,
    method: req.method
  });
});

// 404 handler untuk root
app.use('*', (req, res) => {
  console.log('404 - General Route not found:', req.originalUrl);
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

export default app;