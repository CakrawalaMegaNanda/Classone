export interface LoginData {
  username: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id_user: number;
      username: string;
      nama_lengkap: string;
      email: string;
      role: 'guru' | 'siswa';
      id_siswa?: number;
      id_guru?: number;
      id_kelas?: number;
    };
  };
}

export interface UserProfile {
  id_user: number;
  username: string;
  nama_lengkap: string;
  email: string;
  role: 'guru' | 'siswa';
  foto_profil: string | null;
  id_siswa?: number;
  id_guru?: number;
  id_kelas?: number;
  nis?: string;
  nisn?: string;
  nip?: string;
}