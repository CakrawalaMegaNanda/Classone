// frontend/src/pages/guru/gurudashboard.tsx
import React, { useState, useEffect } from 'react';
import { GuruService } from '../../services/guru.service';
import { useNotification } from '../../hooks/usenotification';
import { useAuth } from '../../contexts/authcontext';
import { DashboardStats } from '../../types/database'; // Pastikan type ini ada
import { Card } from '../../components/ui/card';
import { Loading } from '../../components/ui/loading';
import { Badge } from '../../components/ui/badge';

export const GuruDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const response = await GuruService.getDashboardStats();
      const data = (response as any).data || response;
      setStats(data);
    } catch (error: any) {
      console.error(error);
      showNotification('Gagal memuat data dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  // Data Helpers (Safe Access)
  const totalSiswa = stats?.stats_kelas.reduce((acc, curr) => acc + curr.jumlah_siswa, 0) || 0;
  const absensiList = stats?.absensi_hari_ini || [];
  const tugasList = stats?.tugas_aktif || [];
  const kelasList = stats?.stats_kelas || [];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. WELCOME BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white shadow-xl">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">
            Selamat Datang, {user?.nama_lengkap || 'Guru'}! 👨‍🏫
          </h1>
          <p className="text-indigo-100 text-lg">
            Pantau aktivitas kelas, progres tugas, dan absensi siswa hari ini.
          </p>
        </div>
        {/* Dekorasi Background Abstrak */}
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-white opacity-10 rounded-full blur-xl"></div>
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-24 h-24 bg-purple-400 opacity-20 rounded-full blur-xl"></div>
      </div>

      {/* 2. STATISTIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Kelas" 
          value={kelasList.length} 
          icon="🏫" 
          color="bg-blue-50 text-blue-600" 
          delay="100ms"
        />
        <StatCard 
          title="Tugas Aktif" 
          value={tugasList.length} 
          icon="📝" 
          color="bg-purple-50 text-purple-600" 
          delay="200ms"
        />
        <StatCard 
          title="Absensi Hari Ini" 
          value={absensiList.length} 
          icon="✅" 
          color="bg-green-50 text-green-600" 
          delay="300ms"
        />
        <StatCard 
          title="Total Siswa" 
          value={totalSiswa} 
          icon="👨‍🎓" 
          color="bg-orange-50 text-orange-600" 
          delay="400ms"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KOLOM KIRI (LEBIH LEBAR) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* 3. PROGRESS TUGAS */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="bg-purple-100 text-purple-600 p-1.5 rounded-lg">📊</span>
              Progress Pengumpulan Tugas
            </h2>

            <div className="space-y-5">
              {tugasList.length === 0 ? (
                <EmptyState message="Tidak ada tugas aktif saat ini." />
              ) : (
                tugasList.map((tugas, idx) => {
                  const percentage = Math.round((tugas.sudah_dikumpulkan / tugas.total_siswa) * 100) || 0;
                  return (
                    <div key={idx} className="group p-4 rounded-xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-200 hover:shadow-sm transition-all duration-300">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-bold text-gray-800 group-hover:text-purple-700 transition-colors">
                            {tugas.judul_tugas}
                          </h4>
                          <span className="text-xs text-gray-500">{tugas.nama_mapel}</span>
                        </div>
                        <Badge variant={percentage === 100 ? 'success' : 'secondary'}>
                          {tugas.sudah_dikumpulkan} / {tugas.total_siswa} Siswa
                        </Badge>
                      </div>
                      
                      {/* Bar Progress */}
                      <div className="relative w-full h-2.5 bg-gray-200 rounded-full overflow-hidden mt-2">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ease-out ${
                            percentage === 100 ? 'bg-green-500' : 
                            percentage > 50 ? 'bg-purple-500' : 'bg-yellow-500'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="text-right mt-1">
                        <span className="text-[10px] font-bold text-gray-400">{percentage}% Selesai</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 4. ABSENSI (SIMPLE VERSION) */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span className="bg-green-100 text-green-600 p-1.5 rounded-lg">📅</span>
                Aktivitas Absensi
              </h2>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">Hari Ini</span>
            </div>

            {absensiList.length === 0 ? (
              <EmptyState message="Belum ada data absensi masuk." />
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                {absensiList.map((item, idx) => {
                  // Logic warna simple
                  const isHadir = item.status === 'hadir';
                  const isSakitIzin = ['sakit', 'izin'].includes(item.status);
                  const isAlpha = item.status === 'alpha';

                  // Warna Dot Indikator
                  const dotColor = isHadir ? 'bg-green-500' : isSakitIzin ? 'bg-yellow-500' : 'bg-red-500';
                  
                  // Warna Background Row (Alpha merah tipis, Sakit kuning tipis, Hadir putih bersih)
                  const rowBg = isAlpha ? 'bg-red-50' : isSakitIzin ? 'bg-yellow-50' : 'bg-white hover:bg-gray-50';
                  
                  // Warna Text Badge
                  const badgeClass = isHadir ? 'text-green-700 bg-green-100' : isSakitIzin ? 'text-yellow-700 bg-yellow-100' : 'text-red-700 bg-red-100';

                  return (
                    <div 
                      key={idx} 
                      className={`flex items-center p-3 rounded-xl border border-gray-100 transition-all ${rowBg}`}
                    >
                      {/* Indikator Dot */}
                      <div className={`w-2.5 h-2.5 rounded-full ${dotColor} shrink-0 mr-4 shadow-sm ring-2 ring-white`}></div>

                      {/* Info Siswa */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-gray-800 truncate">
                          {item.nama_lengkap}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span className="truncate">{item.nama_mapel}</span>
                          {item.keterangan && (
                            <span className="text-gray-400 italic truncate max-w-[150px] border-l pl-2 border-gray-300">
                              "{item.keterangan}"
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className="ml-3">
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md ${badgeClass}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* KOLOM KANAN (SIDEBAR) */}
        <div className="space-y-8">
          
          {/* 5. DATA KELAS */}
          <Card className="p-6 border-none shadow-lg bg-gradient-to-b from-white to-slate-50 h-full">
            <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
              🏫 Data Kelas Anda
            </h3>
            
            <div className="space-y-4">
              {kelasList.length === 0 ? (
                <p className="text-gray-400 text-center text-sm py-4">Tidak ada kelas yang diajar.</p>
              ) : (
                kelasList.map((kelas, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all cursor-default">
                    <div className="flex items-center gap-3">
                      {/* Avatar Inisial Kelas */}
                      <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm border border-indigo-100">
                        {kelas.nama_kelas.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 text-sm">{kelas.nama_kelas}</h4>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wide">Tahun Ajaran Aktif</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-gray-50 border-gray-200">
                      {kelas.jumlah_siswa} Siswa
                    </Badge>
                  </div>
                ))
              )}
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-200">
               <div className="p-4 bg-blue-50 rounded-xl text-blue-800 text-xs leading-relaxed text-center">
                  💡 <strong>Info:</strong> <br/>
                  Pastikan untuk memeriksa tugas yang sudah melewati deadline.
               </div>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

// --- INTERNAL COMPONENTS (Identik dengan SiswaDashboard) ---

const StatCard = ({ title, value, icon, color, delay }: any) => (
  <div 
    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-slide-up"
    style={{ animationDelay: delay }}
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
        {icon}
      </div>
      <span className="text-3xl font-bold text-gray-800">{value}</span>
    </div>
    <h3 className="text-gray-500 font-medium text-sm">{title}</h3>
  </div>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="p-8 text-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
    <p className="text-gray-400 font-medium text-sm">{message}</p>
  </div>
);