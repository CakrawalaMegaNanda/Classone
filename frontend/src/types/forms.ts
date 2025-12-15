export interface LoginForm {
  email: string;
  password: string;
}

export interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface CreateMateriForm {
  judul: string;
  deskripsi: string;
  tipe: 'PDF' | 'DOC' | 'VIDEO' | 'TEXT';
  kelas_id: number;
  file?: File;
}

export interface CreateTugasForm {
  judul: string;
  deskripsi: string;
  tipe: 'TUGAS' | 'KUIS';
  deadline: string;
  kelas_id: number;
  file?: File;
}

export interface AbsensiForm {
  kelas_id: number;
  tanggal: string;
  absensi: Array<{
    siswa_id: number;
    status: 'HADIR' | 'SAKIT' | 'IZIN' | 'ALPHA';
    keterangan?: string;
  }>;
}

export interface PengumumanForm {
  judul: string;
  isi: string;
  target: 'SEMUA' | 'KELAS' | 'GURU';
  kelas_id?: number;
}

export interface SubmitTugasForm {
  tugas_id: number;
  jawaban_text?: string;
  file?: File;
}