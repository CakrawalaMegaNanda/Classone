// frontend/src/pages/siswa/siswadashboard.tsx
import React, { useState, useEffect } from 'react';
import { SiswaService } from '../../services/siswa.service';
import { useNotification } from '../../hooks/usenotification';
import { Card } from '../../components/ui/card';
import { Loading } from '../../components/ui/loading';
import { Badge } from '../../components/ui/badge';
import { useAuth } from '../../contexts/authcontext';

// Definisi Tipe Data Lokal (Agar aman)
interface DashboardData {
  materi_terbaru: any[];
  tugas_aktif: any[];
  pengumuman_terbaru: any[];
  rekap_absensi: { hadir: number; izin: number; sakit: number; alpha: number };
}

export const SiswaDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const response = await SiswaService.getDashboardStats();
      const rawData = (response as any).data || response;
      setStats(rawData);
    } catch (error: any) {
      showNotification('Gagal memuat data dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  const materi = stats?.materi_terbaru || [];
  const tugas = stats?.tugas_aktif || [];
  const pengumuman = stats?.pengumuman_terbaru || [];
  const absensi = stats?.rekap_absensi || { hadir: 0, izin: 0, sakit: 0, alpha: 0 };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. WELCOME BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white shadow-xl">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">
            Halo, {user?.nama_lengkap || 'Siswa'}! 👋
          </h1>
          <p className="text-blue-100 text-lg">
            Siap belajar hal baru hari ini? Cek tugas dan materimu di bawah ini.
          </p>
        </div>
        {/* Dekorasi Background */}
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full blur-xl"></div>
        <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-blue-400 opacity-20 rounded-full blur-xl"></div>
      </div>

      {/* 2. STATISTIC CARDS (GLASS EFFECT) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Materi Baru" 
          value={materi.length} 
          icon="📚" 
          color="bg-blue-50 text-blue-600" 
          delay="100ms"
        />
        <StatCard 
          title="Tugas Aktif" 
          value={tugas.length} 
          icon="📝" 
          color="bg-purple-50 text-purple-600" 
          delay="200ms"
        />
        <StatCard 
          title="Pengumuman" 
          value={pengumuman.length} 
          icon="📢" 
          color="bg-orange-50 text-orange-600" 
          delay="300ms"
        />
        <StatCard 
          title="Hadir (Bulan Ini)" 
          value={absensi.hadir} 
          icon="✅" 
          color="bg-green-50 text-green-600" 
          delay="400ms"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 3. TUGAS TERKINI */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="bg-purple-100 text-purple-600 p-1.5 rounded-lg">📝</span>
              Tugas Perlu Dikerjakan
            </h2>
            <Badge variant="outline">{tugas.length} Pending</Badge>
          </div>

          <div className="grid gap-4">
            {tugas.length === 0 ? (
              <EmptyState message="Tidak ada tugas aktif. Santai dulu!" />
            ) : (
              tugas.map((item, idx) => (
                <div 
                  key={idx} 
                  className="group bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-purple-50 text-purple-700 border-purple-100">
                        {item.nama_mapel}
                      </Badge>
                      {item.status_pengumpulan === 'belum_dikumpulkan' && (
                        <span className="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full animate-pulse">
                          URGENT
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400 font-medium">
                      Deadline: {new Date(item.tanggal_deadline).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg mb-1 group-hover:text-blue-600 transition-colors">
                    {item.judul_tugas}
                  </h3>
                  <p className="text-gray-500 text-sm line-clamp-2">{item.deskripsi_tugas}</p>
                </div>
              ))
            )}
          </div>

          {/* MATERI TERBARU SECTION */}
          <div className="pt-4">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-600 p-1.5 rounded-lg">📚</span>
              Materi Pembelajaran Baru
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {materi.length === 0 ? (
                <div className="col-span-2"><EmptyState message="Belum ada materi baru." /></div>
              ) : (
                materi.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-blue-300 transition-all">
                    <div className="flex justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {item.nama_mapel}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(item.tanggal_dibuat).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <h4 className="font-semibold text-gray-800 line-clamp-2 mb-2">{item.judul_materi}</h4>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      👤 {item.guru_nama}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* 4. SIDEBAR KANAN (Pengumuman & Absensi) */}
        <div className="space-y-8">
          
          {/* Pengumuman Widget */}
          <Card className="p-6 border-none shadow-lg bg-gradient-to-b from-white to-gray-50">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              📢 Pengumuman
            </h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
              {pengumuman.length === 0 ? (
                <p className="text-gray-400 text-center text-sm">Tidak ada info baru.</p>
              ) : (
                pengumuman.map((item, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-semibold text-sm text-gray-800 mb-1">{item.judul_pengumuman}</h4>
                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">{item.isi_pengumuman}</p>
                    <div className="flex justify-between items-center text-[10px] text-gray-400 border-t pt-2">
                      <span>{item.guru_nama}</span>
                      <span>{new Date(item.tanggal_dibuat).toLocaleDateString('id-ID')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Absensi Widget */}
          <Card className="p-6 border-none shadow-lg">
            <h3 className="font-bold text-gray-800 mb-4">Statistik Kehadiran</h3>
            <div className="grid grid-cols-2 gap-3">
              <AbsensiBox label="Hadir" value={absensi.hadir} color="bg-green-100 text-green-700" />
              <AbsensiBox label="Izin" value={absensi.izin} color="bg-yellow-100 text-yellow-700" />
              <AbsensiBox label="Sakit" value={absensi.sakit} color="bg-blue-100 text-blue-700" />
              <AbsensiBox label="Alpha" value={absensi.alpha} color="bg-red-100 text-red-700" />
            </div>
          </Card>

        </div>
      </div>
    </div>
  );
};

// --- KOMPONEN KECIL (Internal) ---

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

const AbsensiBox = ({ label, value, color }: any) => (
  <div className={`p-3 rounded-xl text-center ${color}`}>
    <span className="block text-2xl font-bold">{value}</span>
    <span className="text-xs font-bold uppercase opacity-80">{label}</span>
  </div>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="p-8 text-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
    <p className="text-gray-400 font-medium">{message}</p>
  </div>
);