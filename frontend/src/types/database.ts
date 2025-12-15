// User Types
export interface User {
  id_user: number;
  username: string;
  nama_lengkap: string;
  email: string;
  role: 'guru' | 'siswa';
  foto_profil: string | null;
  tanggal_dibuat: string;
  terakhir_login: string | null;
}

export interface Siswa extends User {
  id_siswa: number;
  id_kelas: number;
  nis: string;
  nisn: string;
  jenis_kelamin: 'L' | 'P';
  tanggal_lahir: string;
  alamat: string;
  nama_orangtua: string;
  telepon_orangtua: string;
}

export interface Guru extends User {
  id_guru: number;
  nip: string;
  bidang_keahlian: string;
  telepon: string;
}

// Kelas Types
export interface Kelas {
  id_kelas: number;
  nama_kelas: string;
  tingkat: string;
  wali_kelas: number;
  tahun_ajaran: string;
}

// Mata Pelajaran Types
export interface MataPelajaran {
  id_mapel: number;
  kode_mapel: string;
  nama_mapel: string;
  deskripsi: string;
  id_guru_pengampu: number;
}

// Materi Types
export interface MateriPembelajaran {
  id_materi: number;
  id_mapel: number;
  id_guru: number;
  judul_materi: string;
  deskripsi_materi: string;
  file_materi: string | null;
  link_video: string | null;
  tanggal_dibuat: string;
  tanggal_diperbarui: string | null;
  status: 'draft' | 'publik';
  nama_mapel?: string;
  guru_nama?: string;
}

// Tugas Types
export interface Tugas {
  id_tugas: number;
  id_mapel: number;
  id_guru: number;
  judul_tugas: string;
  deskripsi_tugas: string;
  file_tugas: string | null;
  tanggal_dibuat: string;
  tanggal_deadline: string;
  status: 'aktif' | 'nonaktif';
  nama_mapel?: string;
  guru_nama?: string;
}

// Pengumpulan Tugas Types
export interface PengumpulanTugas {
  id_pengumpulan: number;
  id_tugas: number;
  id_siswa: number;
  file_jawaban: string | null;
  jawaban_teks: string | null;
  tanggal_pengumpulan: string;
  nilai: number | null;
  catatan_guru: string | null;
  status: 'dikumpulkan' | 'dinilai' | 'terlambat';
  nama_lengkap?: string;
  nis?: string;
  judul_tugas?: string;
}

// Absensi Types
export interface Absensi {
  id_absensi: number;
  id_siswa: number;
  id_mapel: number;
  tanggal: string;
  jam_mulai: string | null;
  jam_selesai: string | null;
  status: 'hadir' | 'izin' | 'sakit' | 'alpha';
  keterangan: string | null;
  dibuat_oleh: number;
  tanggal_dibuat: string;
  nama_lengkap?: string;
  nama_mapel?: string;
}

// Pengumuman Types
export interface Pengumuman {
  id_pengumuman: number;
  judul_pengumuman: string;
  isi_pengumuman: string;
  id_guru: number;
  target: 'semua' | 'per_kelas' | 'per_siswa';
  id_kelas_target: number | null;
  tanggal_dibuat: string;
  tanggal_berlaku: string | null;
  status: 'aktif' | 'nonaktif';
  guru_nama?: string;
}

// Dashboard Stats Types
export interface DashboardStats {
  stats_kelas: Array<{
    nama_kelas: string;
    jumlah_siswa: number;
  }>;
  tugas_aktif: Array<{
    judul_tugas: string;
    nama_mapel: string;
    sudah_dikumpulkan: number;
    total_siswa: number;
  }>;
  absensi_hari_ini: Absensi[];
}

export interface SiswaDashboardStats {
  materi_terbaru: MateriPembelajaran[];
  tugas_aktif: Array<Tugas & {
    status_pengumpulan: string;
    sudah_dinilai: boolean;
  }>;
  pengumuman_terbaru: Pengumuman[];
  rekap_absensi: {
    hadir: number;
    izin: number;
    sakit: number;
    alpha: number;
  } | null;
}