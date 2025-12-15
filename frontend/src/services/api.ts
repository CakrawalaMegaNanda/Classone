import axios from 'axios';

const API_BASE_URL = '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor untuk menambahkan token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('🔐 [API] Token yang digunakan:', token ? 'Ada' : 'Tidak ada');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ [API] Header Authorization ditambahkan');
    } else {
      console.log('❌ [API] Token tidak ditemukan di localStorage');
    }
    
    return config;
  },
  (error) => {
    console.error('❌ [API] Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor untuk handle error
api.interceptors.response.use(
  (response) => {
    console.log('✅ [API] Response sukses:', response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ [API] Response error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message,
      headers: error.config?.headers
    });

    if (error.response?.status === 401) {
      console.log('🚪 [API] Token invalid, logout...');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
      console.error('🌐 [API] Backend server tidak berjalan');
    }
    
    return Promise.reject(error);
  }
);

export default api;