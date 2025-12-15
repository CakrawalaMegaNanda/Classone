export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const ROLES = {
  GURU: 'guru',
  SISWA: 'siswa'
} as const;

export const ABSENSI_STATUS = {
  HADIR: 'hadir',
  IZIN: 'izin',
  SAKIT: 'sakit',
  ALPHA: 'alpha'
} as const;

export const TUGAS_STATUS = {
  AKTIF: 'aktif',
  NONAKTIF: 'nonaktif'
} as const;

export const PENGUMPULAN_STATUS = {
  DIKUMPULKAN: 'dikumpulkan',
  DINILAI: 'dinilai',
  TERLAMBAT: 'terlambat'
} as const;