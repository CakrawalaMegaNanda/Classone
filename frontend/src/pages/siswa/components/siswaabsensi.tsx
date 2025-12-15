// frontend/src/pages/siswa/components/siswaabsensi.tsx
import React, { useState, useEffect } from 'react';
import { SiswaService } from '../../../services/siswa.service';
import { Card } from '../../../components/ui/card';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';

export const SiswaAbsensi: React.FC = () => {
  const [absensiList, setAbsensiList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAbsensi();
  }, []);

  const loadAbsensi = async () => {
    setLoading(true);
    try {
      // Panggil service yang sudah diperbaiki (akan otomatis kirim tanggal hari ini)
      const response = await SiswaService.getAbsensiHariIni();
      
      // Handle struktur response
      const data = Array.isArray(response) ? response : (response.data || []);
      setAbsensiList(data);
    } catch (error) {
      console.error("Error loading absensi:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'hadir': return 'success';
      case 'izin': return 'warning';
      case 'sakit': return 'info'; // atau blue
      case 'alpha': return 'danger';
      default: return 'secondary';
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Absensi Hari Ini</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      <Card className="p-6">
        {absensiList.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Belum ada data absensi hari ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700 uppercase">
                <tr>
                  <th className="px-4 py-3">Mata Pelajaran</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {absensiList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {item.nama_mapel || 'Mapel Umum'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getStatusColor(item.status)}>
                        {item.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {item.keterangan || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};