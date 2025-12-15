// frontend/src/components/layout/header.tsx
import React from 'react';
import { useAuth } from '../../contexts/authcontext';

export const Header: React.FC = () => {
  const { user } = useAuth();

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-30 shadow-sm">
      {/* Kiri: Breadcrumb / Welcome */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 tracking-tight">
          Dashboard <span className="text-blue-600">Utama</span>
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">Selamat datang kembali di portal pembelajaran.</p>
      </div>

      {/* Kanan: Notifikasi & Profil */}
      <div className="flex items-center space-x-6">
        {/* Notifikasi Icon (Hiasan) */}
        <button className="relative p-2 text-gray-400 hover:text-blue-600 transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="h-8 w-px bg-gray-200"></div>

        <div className="flex items-center space-x-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-700">{user?.nama_lengkap || user?.username}</p>
            <p className="text-xs text-blue-600 font-medium uppercase tracking-wider">{user?.role}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 p-[2px] shadow-lg shadow-blue-500/30">
            <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center text-blue-700 font-bold text-lg">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};