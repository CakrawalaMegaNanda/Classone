// frontend/src/components/layout/layout.tsx
import React from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { Footer } from './footer';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    // Background dengan Gradient Jelas (Indigo ke Purple ke Pink)
    <div className="flex h-screen bg-gradient-to-br from-cyan-300 via-sky-300 to-blue-400 font-sans antialiased text-slate-900 overflow-hidden relative">
  
  {/* Dekorasi Blob Biru Tua */}
  <div className="fixed bottom-0 right-0 w-[600px] h-[600px] bg-blue-500 rounded-full blur-[120px] opacity-30 pointer-events-none z-0 mix-blend-overlay" />
  <div className="fixed top-0 left-0 w-[500px] h-[500px] bg-teal-400 rounded-full blur-[100px] opacity-40 pointer-events-none z-0 mix-blend-overlay" />
      {/* SIDEBAR */}
      {/* Sidebar dibuat glass agar background warna terlihat samar di belakangnya */}
      <div className="relative z-20 h-screen bg-white/80 backdrop-blur-xl border-r border-white/40 shadow-xl">
        <Sidebar />
      </div>

      {/* MAIN WRAPPER */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        
        {/* HEADER */}
        {/* Header Transparan Glass */}
        <div className="sticky top-0 z-30 bg-white/40 backdrop-blur-md border-b border-white/30 shadow-sm">
          <Header />
        </div>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 scroll-smooth">
          <div className="container mx-auto max-w-7xl min-h-[calc(100vh-180px)]">
            {children}
          </div>

          <div className="mt-8">
            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
};