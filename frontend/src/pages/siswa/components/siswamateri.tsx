import React, { useState, useEffect } from 'react';
import { SiswaService } from '../../../services/siswa.service';
import { useNotification } from '../../../hooks/usenotification';
import { MateriPembelajaran } from '../../../types/database';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';
import { Modal } from '../../../components/ui/modal';

// Extended interface untuk data join
interface MateriExtended extends MateriPembelajaran {
  guru_nama?: string;
  nama_mapel?: string;
  nama_file_asli?: string;
}

export const SiswaMateri: React.FC = () => {
  const [materi, setMateri] = useState<MateriExtended[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State untuk Modal Preview
  const [previewItem, setPreviewItem] = useState<MateriExtended | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [fileUrl, setFileUrl] = useState<string>(''); // URL Blob untuk preview
  const [loadingFile, setLoadingFile] = useState(false);

  const { showNotification } = useNotification();

  useEffect(() => {
    loadMateri();
    
    // Cleanup URL object saat unmount untuk mencegah memory leak
    return () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
    };
  }, []);

  const loadMateri = async () => {
    setLoading(true);
    try {
      const response = await SiswaService.getAllMateri();
      const data = Array.isArray(response) ? response : (response as any).data || [];
      setMateri(data);
    } catch (error) {
      showNotification('Gagal memuat materi', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 1. FUNGSI PREVIEW (UTAMA)
  const handlePreview = async (item: MateriExtended) => {
    if (!item.file_materi) return;

    // Bersihkan URL lama
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFileUrl('');
    setPreviewItem(item);
    setShowPreview(true);
    setLoadingFile(true);

    try {
      const ext = item.file_materi.split('.').pop()?.toLowerCase();
      
      // Jika file bisa dipreview (PDF/Gambar/Video/Text)
      if (['pdf', 'jpg', 'jpeg', 'png', 'mp4', 'webm', 'txt'].includes(ext || '')) {
        // Ambil file sebagai BLOB
        const blob = await SiswaService.downloadMateriBlob(item.id_materi);
        const url = URL.createObjectURL(blob);
        setFileUrl(url);
      } else {
        // Jika file office/zip, biarkan url kosong (nanti render pesan)
        setFileUrl(''); 
      }
    } catch (e) {
      console.error(e);
      showNotification('Gagal memuat file untuk preview', 'error');
    } finally {
      setLoadingFile(false);
    }
  };

  // 2. FUNGSI DOWNLOAD MANUAL (BACKUP)
  const handleDownload = async (item: MateriExtended) => {
    try {
      const namaFile = item.nama_file_asli || item.file_materi || 'materi-download';
      await SiswaService.downloadMateri(item.id_materi, namaFile);
    } catch (error) {
      showNotification('Gagal download', 'error');
    }
  };

  // 3. RENDER KONTEN MODAL
  const renderPreviewContent = () => {
    if (loadingFile) {
      return (
        <div className="flex flex-col items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-500">Sedang memuat dokumen...</p>
        </div>
      );
    }

    if (!previewItem) return null;
    
    const ext = previewItem.file_materi?.split('.').pop()?.toLowerCase();

    // Tampilan jika URL ada (Berarti file support preview)
    if (fileUrl) {
      if (ext === 'pdf') {
        return <iframe src={fileUrl} className="w-full h-[75vh] border rounded bg-white" title="PDF Preview" />;
      }
      if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) {
        return (
          <div className="flex justify-center bg-gray-100 rounded p-4">
            <img src={fileUrl} alt="Preview" className="max-w-full max-h-[75vh] object-contain shadow-lg" />
          </div>
        );
      }
      if (['mp4', 'webm'].includes(ext || '')) {
        return (
          <div className="bg-black rounded overflow-hidden">
            <video controls src={fileUrl} className="w-full max-h-[75vh]" />
          </div>
        );
      }
      if (ext === 'txt') {
        return <iframe src={fileUrl} className="w-full h-[50vh] bg-white border p-4 font-mono text-sm" />;
      }
    }

    // Tampilan jika file TIDAK support preview (Word, PPT, ZIP)
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg">
        <span className="text-5xl mb-4">📄</span>
        <h3 className="text-lg font-semibold text-gray-700">Preview Tidak Tersedia</h3>
        <p className="text-gray-500 mb-6 text-center max-w-md">
          File tipe <strong>.{ext?.toUpperCase()}</strong> tidak dapat ditampilkan langsung di browser. 
          Silakan unduh untuk melihat isinya.
        </p>
        <Button onClick={() => handleDownload(previewItem)}>
          📥 Unduh File ({ext?.toUpperCase()})
        </Button>
      </div>
    );
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Materi Pembelajaran</h1>
          <p className="text-gray-500 text-sm">Klik tombol mata untuk melihat materi tanpa download.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {materi.map((item) => {
          const ext = item.file_materi?.split('.').pop()?.toLowerCase();
          
          return (
            <Card key={item.id_materi} className="flex flex-col h-full hover:shadow-lg transition-all border border-gray-200 group">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                    {item.nama_mapel || 'Mapel Umum'}
                  </Badge>
                  {ext && <span className="text-[10px] font-bold uppercase bg-gray-100 px-2 py-1 rounded text-gray-500">{ext}</span>}
                </div>

                <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                  {item.judul_materi}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                  {item.deskripsi_materi || 'Tidak ada deskripsi.'}
                </p>
              </div>

              <div className="px-5 pb-5 pt-0 mt-auto space-y-2">
                {/* Tombol Preview */}
                {item.file_materi && (
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                    onClick={() => handlePreview(item)}
                  >
                    👁️ Lihat Materi
                  </Button>
                )}

                {/* Link Video Eksternal */}
                {item.link_video && (
                  <a href={item.link_video} target="_blank" rel="noreferrer" className="flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 transition-colors">
                    📺 Tonton Video Youtube
                  </a>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* MODAL POPUP */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
            
            {/* Header Modal */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800 truncate pr-4">
                {previewItem?.judul_materi}
              </h3>
              <button 
                onClick={() => { setShowPreview(false); setFileUrl(''); }}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content Modal */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-100 flex items-center justify-center min-h-[300px]">
              {renderPreviewContent()}
            </div>

            {/* Footer Modal */}
            <div className="p-4 border-t border-gray-200 bg-white flex justify-between items-center">
              <span className="text-xs text-gray-500">
                {previewItem?.nama_file_asli || previewItem?.file_materi}
              </span>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => { setShowPreview(false); setFileUrl(''); }}>
                  Tutup
                </Button>
                {/* Tombol Download Backup */}
                {previewItem && (
                  <Button variant="outline" onClick={() => handleDownload(previewItem)}>
                    💾 Simpan File
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};