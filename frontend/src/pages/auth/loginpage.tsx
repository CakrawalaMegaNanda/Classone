// frontend/src/pages/auth/loginpage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // ✅ Import useNavigate
import { useAuth } from '../../contexts/authcontext';
import { useNotification } from '../../hooks/usenotification';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate(); // ✅ Hook untuk pindah halaman

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // 1. Proses Login
      // Pastikan login mengembalikan data user agar kita tahu role-nya
      // (Jika login di context void, kita bisa ambil dari localStorage nanti)
      await login({ username, password });
      
      showNotification('Login berhasil! Mengalihkan...', 'success');

      // 2. Redirect Logic
      // Kita beri jeda sedikit agar UX lebih halus
      setTimeout(() => {
        // Ambil data user terbaru dari localStorage karena state context mungkin belum update
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;

        if (user?.role === 'guru') {
          navigate('/guru/dashboard');
        } else if (user?.role === 'siswa') {
          navigate('/siswa/dashboard');
        } else {
          // Fallback jika role tidak terbaca
          navigate('/');
        }
      }, 800);

    } catch (error: any) {
      console.error("Login Error:", error);
      showNotification('Login gagal. Periksa username dan password.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white">
      
      {/* BAGIAN KIRI (Visual & Branding) */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-blue-600 to-indigo-900 relative overflow-hidden flex-col justify-between p-12 text-white">
        {/* Hiasan Background */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <svg className="absolute right-0 bottom-0 w-1/2 h-1/2" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path fill="#FFFFFF" d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-5.3C93.5,8.6,82.2,21.4,71.6,32.6C61,43.8,51.1,53.4,39.6,61.3C28.1,69.2,15,75.4,1.2,73.3C-12.6,71.2,-27.1,60.8,-39.7,51.3C-52.3,41.8,-63,33.2,-70.6,21.8C-78.2,10.4,-82.7,-3.8,-79.3,-17.1C-75.9,-30.4,-64.6,-42.8,-52.6,-50.7C-40.6,-58.6,-27.9,-62,-15.2,-64.7C-2.5,-67.4,10.2,-69.4,23.5,-73.4L30.5,-71.9Z" transform="translate(100 100)" />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-6 border border-white/30 shadow-lg">
            <span className="font-bold text-3xl">C</span>
          </div>
          <h1 className="text-5xl font-bold mb-6 leading-tight">Selamat Datang di ClassOne</h1>
          <p className="text-blue-100 text-lg max-w-md leading-relaxed">
            Platform manajemen kelas digital terintegrasi untuk masa depan pendidikan yang lebih cerdas, efisien, dan menyenangkan.
          </p>
        </div>

        <div className="relative z-10 text-sm text-blue-200 font-medium tracking-wide">
          &copy; {new Date().getFullYear()} ClassOne System. All Rights Reserved.
        </div>
      </div>

      {/* BAGIAN KANAN (Form Login) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 bg-gray-50 lg:bg-white">
        <div className="w-full max-w-md space-y-8">
          
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Masuk Akun</h2>
            <p className="mt-2 text-sm text-gray-500">
              Masukkan kredensial Anda untuk mengakses dashboard.
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              
              {/* Input Username */}
              <div>
                <label htmlFor="username" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Username / NIS / NIP
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all duration-200 shadow-sm hover:border-blue-400"
                    placeholder="Contoh: siswa_1"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              {/* Input Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all duration-200 shadow-sm hover:border-blue-400"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="flex justify-end mt-2">
                  <a href="#" className="text-xs font-medium text-blue-600 hover:text-blue-500 transition-colors">
                    Lupa password?
                  </a>
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 transform hover:-translate-y-0.5 ${
                  isLoading ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sedang Memproses...
                  </span>
                ) : (
                  'Masuk Sekarang'
                )}
              </button>
            </div>
          </form>
          
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
             <p className="text-xs text-gray-400 font-medium">
               Mengalami kendala? Hubungi <span className="text-gray-600">Administrator Sekolah</span>.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};