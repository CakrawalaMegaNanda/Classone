// frontend/src/pages/siswa/components/siswatugas.tsx
import React, { useState, useEffect } from 'react';
import { SiswaService } from '../../../services/siswa.service';
import { useNotification } from '../../../hooks/usenotification';
import { Tugas } from '../../../types/database';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';
import { Modal } from '../../../components/ui/modal';

// Definisi tipe data sesuai output Debugging Anda
interface TugasExtended extends Tugas {
  nama_mapel: string;
  guru_nama: string;
  nama_file_asli?: string;
}

export const SiswaTugas: React.FC = () => {
  const [tugasList, setTugasList] = useState<TugasExtended[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState<number | null>(null);
  
  // State untuk Modal Detail
  const [selectedTugas, setSelectedTugas] = useState<TugasExtended | null>(null);
  const [showModal, setShowModal] = useState(false);

  const { showNotification } = useNotification();

  useEffect(() => {
    loadTugas();
  }, []);

  const loadTugas = async () => {
    setLoading(true);
    try {
      const response = await SiswaService.getAllTugas();
      
      // Ambil data dari properti .data sesuai struktur response backend Anda
      const data = (response as any).data || [];
      
      if (Array.isArray(data)) {
        setTugasList(data);
      } else {
        console.warn("Format data tidak sesuai array:", data);
        setTugasList([]);
      }
    } catch (error: any) {
      console.error("Load Tugas Error:", error);
      showNotification('Gagal memuat daftar tugas', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (item: TugasExtended) => {
    if (!item.file_tugas) return;
    
    const namaFile = item.nama_file_asli || item.file_tugas;
    setIsDownloading(item.id_tugas);
    
    try {
      await SiswaService.downloadTugas(item.id_tugas, namaFile);
    } catch (error) {
      showNotification('Gagal mengunduh file', 'error');
    } finally {
      setIsDownloading(null);
    }
  };

  const isDeadlinePassed = (deadline: string) => {
    return new Date(deadline) < new Date();
  };

  const formatTanggal = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const openModal = (item: TugasExtended) => {
    setSelectedTugas(item);
    setShowModal(true);
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Daftar Tugas Kelas</h1>
        <Badge variant="outline" className="text-sm">
          {tugasList.length} Tugas
        </Badge>
      </div>

      {tugasList.length === 0 ? (
        <Card className="p-10 text-center bg-gray-50 border-dashed border-2 border-gray-300">
          <p className="text-gray-500 text-lg">Tidak ada tugas aktif saat ini.</p>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
          {tugasList.map((item) => {
            const passed = isDeadlinePassed(item.tanggal_deadline);
            
            return (
              <Card key={item.id_tugas} className="flex flex-col h-full hover:shadow-lg transition-shadow duration-200 border border-gray-200">
                <div className="p-5 flex-1">
                  {/* Header: Mapel & Status */}
                  <div className="flex justify-between items-start mb-3">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                      {item.nama_mapel}
                    </Badge>
                    <Badge variant={passed ? 'danger' : 'success'}>
                      {passed ? 'Ditutup' : 'Aktif'}
                    </Badge>
                  </div>

                  {/* Judul & Tanggal */}
                  <h3 className="font-bold text-lg text-gray-900 mb-1 leading-tight">
                    {item.judul_tugas}
                  </h3>
                  <p className="text-xs text-gray-500 mb-4 flex items-center gap-1">
                    📅 Deadline: {formatTanggal(item.tanggal_deadline)}
                  </p>

                  {/* Deskripsi Singkat */}
                  <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                    {item.deskripsi_tugas}
                  </p>

                  {/* Link Download (Jika ada file) */}
                  {item.file_tugas && (
                    <div className="text-sm mt-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDownload(item); }}
                        disabled={isDownloading === item.id_tugas}
                        className="text-blue-600 hover:underline flex items-center gap-1 font-medium transition-colors"
                      >
                        {isDownloading === item.id_tugas ? (
                          <span>⬇️ Mengunduh...</span>
                        ) : (
                          <span>📎 Download Lampiran Soal</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Footer: Guru & Tombol Aksi */}
                <div className="bg-gray-50 px-5 py-3 border-t border-gray-100 flex justify-between items-center rounded-b-lg">
                  <div className="text-xs text-gray-500">
                    <span className="block font-semibold text-gray-400 text-[10px] uppercase">Guru Pengampu</span>
                    {item.guru_nama}
                  </div>
                  <Button size="sm" onClick={() => openModal(item)}>
                    Buka Detail
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* MODAL DETAIL */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedTugas?.judul_tugas || 'Detail Tugas'}
      >
        {selectedTugas && (
          <div className="space-y-5">
            {/* Info Box */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-900">
              <div className="grid grid-cols-2 gap-y-2">
                <div>
                  <span className="font-semibold text-blue-700 block text-xs uppercase">Mata Pelajaran</span>
                  {selectedTugas.nama_mapel}
                </div>
                <div>
                  <span className="font-semibold text-blue-700 block text-xs uppercase">Guru</span>
                  {selectedTugas.guru_nama}
                </div>
                <div className="col-span-2 pt-2 border-t border-blue-200 mt-2">
                  <span className="font-semibold text-blue-700 block text-xs uppercase">Batas Waktu</span>
                  {formatTanggal(selectedTugas.tanggal_deadline)} 
                  {isDeadlinePassed(selectedTugas.tanggal_deadline) && <span className="text-red-600 font-bold ml-2">(Sudah Berakhir)</span>}
                </div>
              </div>
            </div>

            {/* Deskripsi */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Instruksi Tugas:</h4>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-gray-700 text-sm whitespace-pre-wrap leading-relaxed max-h-[300px] overflow-y-auto">
                {selectedTugas.deskripsi_tugas}
              </div>
            </div>

            {/* File Lampiran */}
            {selectedTugas.file_tugas && (
               <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Lampiran Soal:</h4>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start h-auto py-3 px-4 border-gray-300 hover:bg-gray-50 hover:text-blue-600 transition-all"
                    onClick={() => handleDownload(selectedTugas)}
                    disabled={isDownloading === selectedTugas.id_tugas}
                  >
                    <span className="mr-2 text-xl">📄</span>
                    <div className="text-left">
                      <div className="font-medium text-gray-900">Download File Tugas</div>
                      <div className="text-xs text-gray-500 font-normal">Klik untuk mengunduh dokumen</div>
                    </div>
                  </Button>
               </div>
            )}

            <hr className="border-gray-200" />

            {/* Tombol Kumpulkan */}
            <div className="pt-2">
               {isDeadlinePassed(selectedTugas.tanggal_deadline) ? (
                 <Button className="w-full" disabled variant="danger">
                   Masa Pengumpulan Berakhir
                 </Button>
               ) : (
                 <Button className="w-full py-6 text-lg shadow-md hover:shadow-lg transition-all" onClick={() => alert("Fitur upload jawaban akan segera hadir!")}>
                   📤 Kumpulkan Jawaban
                 </Button>
               )}
            </div>
            
            <div className="text-center">
               <button onClick={() => setShowModal(false)} className="text-sm text-gray-400 hover:text-gray-600 underline">
                 Tutup
               </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};