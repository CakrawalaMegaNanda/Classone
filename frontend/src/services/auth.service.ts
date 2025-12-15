import api from './api';
import { LoginData, AuthResponse, UserProfile } from '../types/auth';

export class AuthService {
  static async login(loginData: LoginData): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/login', loginData);
      return response.data;
    } catch (error: any) {
      if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
        throw new Error('Backend server tidak berjalan. Pastikan server backend sudah dijalankan pada port 3000.');
      }
      
      if (error.response?.status === 404) {
        throw new Error('Endpoint login tidak ditemukan. Pastikan backend routes sudah benar.');
      }
      
      throw error;
    }
  }

  static async getProfile(): Promise<{ success: boolean; data: UserProfile }> {
    const response = await api.get('/auth/profile');
    return response.data;
  }

  static async updateProfile(profileData: Partial<UserProfile>): Promise<{ success: boolean; message: string }> {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  }

  static async changePassword(passwordData: {
    current_password: string;
    new_password: string;
  }): Promise<{ success: boolean; message: string }> {
    const response = await api.put('/auth/change-password', passwordData);
    return response.data;
  }

  static logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  static getToken(): string | null {
    return localStorage.getItem('token');
  }

  static getUser(): UserProfile | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  static isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Method untuk check koneksi backend
  static async checkBackendConnection(): Promise<boolean> {
    try {
      const response = await api.get('/health');
      return response.data.success === true;
    } catch (error) {
      console.error('Backend connection check failed:', error);
      return false;
    }
  }
}