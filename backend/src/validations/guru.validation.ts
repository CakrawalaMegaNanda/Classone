import { body, param } from 'express-validator';

export const createMateriValidation = [
  body('judul')
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Judul must be between 3 and 255 characters'),
  body('deskripsi')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Deskripsi must be at least 10 characters'),
  body('tipe')
    .isIn(['PDF', 'DOC', 'VIDEO', 'TEXT'])
    .withMessage('Tipe must be PDF, DOC, VIDEO, or TEXT'),
  body('kelas_id')
    .isInt({ min: 1 })
    .withMessage('Kelas ID must be a valid integer'),
];

export const createTugasValidation = [
  body('judul')
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Judul must be between 3 and 255 characters'),
  body('deskripsi')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Deskripsi must be at least 10 characters'),
  body('tipe')
    .isIn(['TUGAS', 'KUIS'])
    .withMessage('Tipe must be TUGAS or KUIS'),
  body('deadline')
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
  body('kelas_id')
    .isInt({ min: 1 })
    .withMessage('Kelas ID must be a valid integer'),
];

export const updateNilaiValidation = [
  param('pengumpulanId')
    .isInt({ min: 1 })
    .withMessage('Pengumpulan ID must be a valid integer'),
  body('nilai')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Nilai must be between 0 and 100'),
  body('feedback')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Feedback must be less than 1000 characters'),
];

export const recordAbsensiValidation = [
  body('kelas_id')
    .isInt({ min: 1 })
    .withMessage('Kelas ID must be a valid integer'),
  body('tanggal')
    .isISO8601()
    .withMessage('Tanggal must be a valid date'),
  body('absensi')
    .isArray({ min: 1 })
    .withMessage('Absensi must be an array with at least one record'),
  body('absensi.*.siswa_id')
    .isInt({ min: 1 })
    .withMessage('Siswa ID must be a valid integer'),
  body('absensi.*.status')
    .isIn(['HADIR', 'SAKIT', 'IZIN', 'ALPHA'])
    .withMessage('Status must be HADIR, SAKIT, IZIN, or ALPHA'),
  body('absensi.*.keterangan')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Keterangan must be less than 255 characters'),
];

export const createPengumumanValidation = [
  body('judul')
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Judul must be between 3 and 255 characters'),
  body('isi')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Isi must be at least 10 characters'),
  body('target')
    .isIn(['SEMUA', 'KELAS', 'GURU'])
    .withMessage('Target must be SEMUA, KELAS, or GURU'),
  body('kelas_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Kelas ID must be a valid integer'),
];