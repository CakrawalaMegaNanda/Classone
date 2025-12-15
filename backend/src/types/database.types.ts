export interface User {
  id_user: number;
  username: string;
  password: string;
  nama_lengkap: string;
  email: string | null;
  role: 'guru' | 'siswa';
  foto_profil: string | null;
  tanggal_dibuat: Date;
  terakhir_login: Date | null;
}

export interface Kelas {
  id_kelas: number;
  nama_kelas: string;
  tingkat: string | null;
  wali_kelas: number | null;
  tahun_ajaran: string | null;
}

export interface Siswa {
  id_siswa: number;
  id_user: number;
  id_kelas: number | null;
  nis: string | null;
  nisn: string | null;
  jenis_kelamin: 'L' | 'P' | null;
  tanggal_lahir: Date | null;
  alamat: string | null;
  nama_orangtua: string | null;
  telepon_orangtua: string | null;
}

export interface Guru {
  id_guru: number;
  id_user: number;
  nip: string | null;
  bidang_keahlian: string | null;
  telepon: string | null;
}

export interface MataPelajaran {
  id_mapel: number;
  kode_mapel: string;
  nama_mapel: string;
  deskripsi: string | null;
  id_guru_pengampu: number | null;
}

export interface MateriPembelajaran {
  id_materi: number;
  id_mapel: number;
  id_guru: number;
  judul_materi: string;
  deskripsi_materi: string | null;
  file_materi: string | null;
  link_video: string | null;
  tanggal_dibuat: Date;
  tanggal_diperbarui: Date | null;
  status: 'draft' | 'publik';
}

export interface Absensi {
  id_absensi: number;
  id_siswa: number;
  id_mapel: number;
  tanggal: Date;
  jam_mulai: string | null;
  jam_selesai: string | null;
  status: 'hadir' | 'izin' | 'sakit' | 'alpha';
  keterangan: string | null;
  dibuat_oleh: number;
  tanggal_dibuat: Date;
}

export interface Tugas {
  id_tugas: number;
  id_mapel: number;
  id_guru: number;
  judul_tugas: string;
  deskripsi_tugas: string | null;
  file_tugas: string | null;
  tanggal_dibuat: Date;
  tanggal_deadline: Date | null;
  status: 'aktif' | 'nonaktif';
}

export interface PengumpulanTugas {
  id_pengumpulan: number;
  id_tugas: number;
  id_siswa: number;
  file_jawaban: string | null;
  jawaban_teks: string | null;
  tanggal_pengumpulan: Date;
  nilai: number | null;
  catatan_guru: string | null;
  status: 'dikumpulkan' | 'dinilai' | 'terlambat';
}

export interface Pengumuman {
  id_pengumuman: number;
  judul_pengumuman: string;
  isi_pengumuman: string;
  id_guru: number;
  target: 'semua' | 'per_kelas' | 'per_siswa';
  id_kelas_target: number | null;
  tanggal_dibuat: Date;
  tanggal_berlaku: Date | null;
  status: 'aktif' | 'nonaktif';
}

export interface Notifikasi {
  id_notifikasi: number;
  id_user: number;
  judul_notifikasi: string;
  isi_notifikasi: string;
  tipe: 'tugas' | 'pengumuman' | 'materi' | 'absensi';
  id_referensi: number;
  sudah_dibaca: boolean;
  tanggal_notifikasi: Date;
}