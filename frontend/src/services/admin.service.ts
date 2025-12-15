import apiService from './api';
import { User, Kelas } from '../types/database';

export const adminService = {
    getDashboardStats: () => apiService.get('/admin/dashboard'),
  // System Statistics
  getSystemStats: () =>
    apiService.get<any>('/admin/stats'),

  // User Management
  getAllUsers: () =>
    apiService.get<User[]>('/admin/users'),

  getUserById: (userId: number) =>
    apiService.get<User>(`/admin/users/${userId}`),

  createUser: (data: any) =>
    apiService.post<User>('/admin/users', data),

  updateUser: (userId: number, data: any) =>
    apiService.put<User>(`/admin/users/${userId}`, data),

  deleteUser: (userId: number) =>
    apiService.delete(`/admin/users/${userId}`),

  // Kelas Management
  getAllKelas: () =>
    apiService.get<Kelas[]>('/admin/kelas'),

  createKelas: (data: any) =>
    apiService.post<Kelas>('/admin/kelas', data),
};