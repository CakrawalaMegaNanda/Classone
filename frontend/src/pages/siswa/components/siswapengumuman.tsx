// frontend/src/pages/siswa/components/siswapengumuman.tsx
import React, { useState, useEffect } from 'react';
import { SiswaService } from '../../../services/siswa.service';
import { useNotification } from '../../../hooks/usenotification';
import { Pengumuman } from '../../../types/database';
import { Card } from '../../../components/ui/card';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';

// Perluas interface untuk data join dari backend
interface PengumumanExtended extends Pengumuman {
  guru_nama?: string;
}

export const SiswaPengumuman: React.FC = () => {
  const [pengumumanList, setPengumumanList] = useState<PengumumanExtended[]>([]);
  const [loading, setLoading] = useState(true);
  const { showNotification } = useNotification();

  useEffect(() => {
    loadPengumuman();
  }, []);

  const loadPengumuman = async () => {
    try {
      setLoading(true);
      const response = await SiswaService.getAllPengumuman();
      // Handle berbagai kemungkinan struktur response
      const data = Array.isArray(response) ? response : (response as any).data || [];
      setPengumumanList(data);
    } catch (error) {
      console.error(error);
      showNotification('Gagal memuat pengumuman', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getTargetLabel = (target: string) => {
    if (target === 'semua') return '📢 Info Umum';
    if (target === 'per_kelas') return '🏫 Info Kelas';
    return '👤 Info Personal';
  };

  const isExpired = (date?: string) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Papan Pengumuman</h1>
          <p className="text-gray-500 text-sm">Informasi terbaru dari sekolah dan guru.</p>
        </div>
      </div>

      {pengumumanList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
          <span className="text-5xl mb-4">📭</span>
          <p className="text-gray-500 text-lg">Tidak ada pengumuman aktif.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pengumumanList.map((item) => {
            const expired = isExpired(item.tanggal_berlaku);
            const isKelas = item.target === 'per_kelas';

            return (
              <Card 
                key={item.id_pengumuman} 
                className={`flex flex-col h-full hover:shadow-md transition-shadow border-l-4 ${
                  isKelas ? 'border-l-blue-500' : 'border-l-gray-300'
                } ${expired ? 'opacity-60 bg-gray-50' : 'bg-white'}`}
              >
                <div className="p-5 flex-1">
                  <div className="flex justify-between items-start mb-3">
                    <Badge variant="secondary" className={`${isKelas ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}>
                      {getTargetLabel(item.target)}
                    </Badge>
                    {item.tanggal_berlaku && (
                      <span className={`text-xs font-medium px-2 py-1 rounded ${expired ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {expired ? 'Kadaluarsa' : 'Aktif'}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-lg text-gray-900 mb-2">{item.judul_pengumuman}</h3>
                  
                  <div className="bg-gray-50 p-3 rounded text-sm text-gray-700 whitespace-pre-line mb-4 border border-gray-100">
                    {item.isi_pengumuman}
                  </div>
                </div>

                <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 rounded-b-lg flex justify-between items-center text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-600 rounded-full text-white flex items-center justify-center font-bold">
                      {item.guru_nama ? item.guru_nama.charAt(0) : 'A'}
                    </div>
                    <span>{item.guru_nama || 'Admin Sekolah'}</span>
                  </div>
                  <span>{new Date(item.tanggal_dibuat).toLocaleDateString('id-ID')}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};