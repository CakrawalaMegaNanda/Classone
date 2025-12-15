// frontend/src/pages/guru/components/gurumateri.tsx
import React, { useState, useEffect } from 'react';
import { GuruService } from '../../../services/guru.service';
import { useNotification } from '../../../hooks/usenotification';
import { MateriPembelajaran, MataPelajaran } from '../../../types/database';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';
import { Modal } from '../../../components/ui/modal';
import { FileUpload } from '../../../components/ui/fileupload';

export const GuruMateri: React.FC = () => {
  const [materi, setMateri] = useState<MateriPembelajaran[]>([]);
  const [mapelList, setMapelList] = useState<MataPelajaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMateri, setEditingMateri] = useState<MateriPembelajaran | null>(null);
  
  const [formData, setFormData] = useState({
    judul_materi: '',
    deskripsi_materi: '',
    id_mapel: '',
    link_video: '',
    status: 'publik' as 'draft' | 'publik'
  });
  
  const [file, setFile] = useState<File | null>(null);
  const { showNotification } = useNotification();

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [resMateri, resMapel] = await Promise.all([
        GuruService.getAllMateri(),
        GuruService.getMapelSaya()
      ]);

      const materiData = Array.isArray(resMateri) ? resMateri : (resMateri as any).data || [];
      const mapelData = Array.isArray(resMapel) ? resMapel : (resMapel as any).data || [];

      setMateri(materiData);
      setMapelList(mapelData);
    } catch (error: any) {
      console.error(error);
      showNotification('Gagal memuat data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id_mapel) {
      showNotification('Pilih mata pelajaran terlebih dahulu', 'error');
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('judul_materi', formData.judul_materi);
      formDataToSend.append('deskripsi_materi', formData.deskripsi_materi);
      formDataToSend.append('id_mapel', formData.id_mapel);
      formDataToSend.append('link_video', formData.link_video);
      formDataToSend.append('status', formData.status);
      if (file) formDataToSend.append('file', file);

      if (editingMateri) {
        await GuruService.updateMateri(editingMateri.id_materi, formDataToSend);
        showNotification('Materi berhasil diperbarui', 'success');
      } else {
        await GuruService.createMateri(formDataToSend);
        showNotification('Materi berhasil dibuat', 'success');
      }
      
      setShowModal(false);
      resetForm();
      loadInitialData();
    } catch (error: any) {
      showNotification(editingMateri ? 'Gagal memperbarui materi' : 'Gagal membuat materi', 'error');
    }
  };

  const handleEdit = (item: MateriPembelajaran) => {
    setEditingMateri(item);
    setFormData({
      judul_materi: item.judul_materi,
      deskripsi_materi: item.deskripsi_materi,
      id_mapel: String(item.id_mapel),
      link_video: item.link_video || '',
      status: item.status
    });
    setFile(null);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      judul_materi: '',
      deskripsi_materi: '',
      id_mapel: '',
      link_video: '',
      status: 'publik'
    });
    setFile(null);
    setEditingMateri(null);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Yakin ingin menghapus materi ini?')) {
      try {
        await GuruService.deleteMateri(id);
        showNotification('Materi dihapus', 'success');
        loadInitialData();
      } catch (error: any) {
        showNotification('Gagal menghapus materi', 'error');
      }
    }
  };

  const getNamaMapel = (idMapel: number) => {
    const m = mapelList.find(x => x.id_mapel === idMapel || x.id === idMapel);
    return m ? m.nama_mapel : `Mapel ID: ${idMapel}`;
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
            Bank Materi
          </h1>
          <p className="text-slate-500 mt-1">
            Kelola bahan ajar digital untuk siswa Anda dengan mudah.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button 
            onClick={() => { resetForm(); setShowModal(true); }}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-200 border-none px-6"
          >
            + Tambah Materi Baru
          </Button>
        </div>
      </div>

      {/* CONTENT GRID */}
      {materi.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white/50 border-2 border-dashed border-indigo-200 rounded-3xl text-center">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-4xl mb-4">
            📂
          </div>
          <h3 className="text-xl font-bold text-indigo-900">Belum Ada Materi</h3>
          <p className="text-indigo-400 max-w-md mx-auto mt-2">
            Anda belum mengunggah materi apapun. Mulai bagikan ilmu dengan menekan tombol tambah di atas.
          </p>
          <Button onClick={() => { resetForm(); setShowModal(true); }} variant="outline" className="mt-6 border-indigo-200 text-indigo-700 hover:bg-indigo-50">
            Upload Materi Pertama
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {materi.map((item) => (
            <div 
              key={item.id_materi} 
              className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-slate-100 flex flex-col h-full"
            >
              {/* TOP ACCENT (Gradient Bar) */}
              <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

              <div className="p-6 flex-1 flex flex-col">
                {/* Header Card: Badges */}
                <div className="flex justify-between items-start mb-4">
                  <Badge className="bg-slate-100 text-slate-600 border-slate-200 font-medium">
                    {getNamaMapel(item.id_mapel)}
                  </Badge>
                  <div className={`w-2 h-2 rounded-full ${item.status === 'publik' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-amber-400'}`} title={item.status === 'publik' ? 'Publik' : 'Draft'} />
                </div>

                {/* Title & Desc */}
                <h3 className="font-bold text-lg text-slate-800 mb-2 leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors">
                  {item.judul_materi}
                </h3>
                <p className="text-slate-500 text-sm line-clamp-3 mb-4 flex-1 leading-relaxed">
                  {item.deskripsi_materi}
                </p>

                {/* File/Video Indicators */}
                <div className="flex gap-2 mt-auto pt-4 border-t border-slate-50">
                  {item.file_materi ? (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-100">
                      📄 Dokumen
                    </div>
                  ) : null}
                  {item.link_video ? (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-100">
                      📺 Video
                    </div>
                  ) : null}
                  {(!item.file_materi && !item.link_video) && (
                    <span className="text-xs text-slate-400 italic py-1.5">Teks Saja</span>
                  )}
                </div>
              </div>

              {/* Action Footer */}
              <div className="bg-slate-50 px-6 py-3 flex justify-between items-center border-t border-slate-100">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  {new Date(item.tanggal_dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button 
                    onClick={() => handleEdit(item)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id_materi)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                    title="Hapus"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL (Tetap Standard agar fokus fungsi) */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title={editingMateri ? 'Edit Materi' : 'Buat Materi Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Judul Materi"
            value={formData.judul_materi}
            onChange={(e) => setFormData({ ...formData, judul_materi: e.target.value })}
            required
            placeholder="Contoh: Pengenalan Algoritma"
          />
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Deskripsi Singkat</label>
            <textarea
              className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              rows={4}
              value={formData.deskripsi_materi}
              onChange={(e) => setFormData({ ...formData, deskripsi_materi: e.target.value })}
              required
              placeholder="Jelaskan secara ringkas tentang materi ini..."
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mata Pelajaran</label>
              <select
                className="w-full border border-slate-300 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm"
                value={formData.id_mapel}
                onChange={(e) => setFormData({ ...formData, id_mapel: e.target.value })}
                required
              >
                <option value="">-- Pilih Mapel --</option>
                {mapelList.map((m) => (
                  <option key={m.id || m.id_mapel} value={m.id || m.id_mapel}>
                    {m.nama_mapel}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status</label>
              <select
                className="w-full border border-slate-300 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <option value="publik">✅ Publik</option>
                <option value="draft">🔒 Draft (Sembunyi)</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-4 pt-2 border-t border-slate-100">
             <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Lampiran (Opsional)</p>
             
             <Input
               label="Link Video (YouTube)"
               value={formData.link_video}
               onChange={(e) => setFormData({ ...formData, link_video: e.target.value })}
               placeholder="https://youtube.com/..."
             />
             
             <FileUpload
               onFileSelect={setFile}
               acceptedTypes=".pdf,.doc,.docx,.ppt,.pptx,.txt"
               currentFile={editingMateri?.file_materi}
               label="Upload Dokumen PDF/PPT"
             />
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>
              Batal
            </Button>
            <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
              {editingMateri ? 'Simpan Perubahan' : 'Terbitkan Materi'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};