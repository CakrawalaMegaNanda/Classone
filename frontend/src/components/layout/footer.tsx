// frontend/src/components/layout/footer.tsx
import React from 'react';

export const Footer: React.FC = () => {
  return (
    // Hapus 'bg-white' dan 'border-t'. Gunakan margin top yang cukup.
    <footer className="py-6 px-4 mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center text-xs md:text-sm font-medium text-slate-600/80">
        
        {/* Copyright Section */}
        <div className="mb-2 md:mb-0 text-center md:text-left">
          &copy; {new Date().getFullYear()} <span className="font-bold text-slate-700">ClassOne School System</span>. 
          <span className="hidden sm:inline"> All rights reserved.</span>
        </div>

        {/* Links Section */}
        <div className="flex items-center space-x-6">
          <a href="#" className="hover:text-indigo-600 transition-colors duration-200">
            Kebijakan Privasi
          </a>
          <a href="#" className="hover:text-indigo-600 transition-colors duration-200">
            Bantuan
          </a>
          <span className="text-slate-400">v1.0.0</span>
        </div>
      </div>
    </footer>
  );
};