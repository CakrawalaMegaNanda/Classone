// frontend/src/components/layout/sidebar.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/authcontext';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  // 1. Style untuk Link Menu
  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium mb-1 ${
      isActive
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50 translate-x-1'
        : 'text-gray-400 hover:bg-gray-800 hover:text-white hover:translate-x-1'
    }`;

  // 2. Definisi Fungsi renderNavLinks (INI YANG HILANG SEBELUMNYA)
  const renderNavLinks = () => {
    // === MENU GURU ===
    if (user?.role === 'guru') {
      return (
        <>
          <div className="px-4 py-2 mt-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Menu Utama
          </div>
          <NavLink to="/guru/dashboard" end className={getLinkClass}>
            <span>📊 Dashboard</span>
          </NavLink>
          <NavLink to="/guru/kelas" className={getLinkClass}>
            <span>🏫 Kelas & Absensi</span>
          </NavLink>
          
          <div className="px-4 py-2 mt-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Akademik
          </div>
          <NavLink to="/guru/materi" className={getLinkClass}>
            <span>📚 Materi</span>
          </NavLink>
          <NavLink to="/guru/tugas" className={getLinkClass}>
            <span>📝 Tugas</span>
          </NavLink>
          <NavLink to="/guru/pengumuman" className={getLinkClass}>
            <span>📢 Pengumuman</span>
          </NavLink>
        </>
      );
    }

    // === MENU SISWA ===
    if (user?.role === 'siswa') {
      return (
        <>
          <div className="px-4 py-2 mt-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Menu Siswa
          </div>
          <NavLink to="/siswa/dashboard" end className={getLinkClass}>
            <span>📊 Dashboard</span>
          </NavLink>
          <NavLink to="/siswa/absensi" className={getLinkClass}>
            <span>✅ Riwayat Absensi</span>
          </NavLink>
          
          <div className="px-4 py-2 mt-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Pembelajaran
          </div>
          <NavLink to="/siswa/materi" className={getLinkClass}>
            <span>📚 Materi</span>
          </NavLink>
          <NavLink to="/siswa/tugas" className={getLinkClass}>
            <span>📝 Tugas</span>
          </NavLink>
          <NavLink to="/siswa/pengumuman" className={getLinkClass}>
            <span>📢 Pengumuman</span>
          </NavLink>
        </>
      );
    }
    return null;
  };

  // 3. Render Tampilan Sidebar
  return (
    <aside className="w-72 bg-[#0f172a] text-white flex flex-col h-screen sticky top-0 shadow-2xl border-r border-gray-800 hidden md:flex">
      {/* Header Logo */}
      <div className="h-20 flex items-center px-6 border-b border-gray-800 bg-[#0f172a]">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="font-bold text-white text-xl">C</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide text-white leading-tight">ClassOne</h1>
            <p className="text-[10px] text-gray-500 font-medium tracking-widest uppercase">School System</p>
          </div>
        </div>
      </div>

      {/* Menu Scrollable */}
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
        {/* Di sini fungsi dipanggil */}
        {renderNavLinks()}
      </nav>

      {/* User Profile Mini di Bawah */}
      <div className="p-4 border-t border-gray-800 bg-[#0f172a]">
        <div className="flex items-center justify-between bg-gray-800/50 p-3 rounded-xl">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-sm font-bold shadow-md">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.username}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={logout} 
            className="text-gray-400 hover:text-red-400 transition-colors p-1"
            title="Logout"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
};