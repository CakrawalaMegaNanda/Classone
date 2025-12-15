// frontend/src/pages/guru/components/gurutugas.tsx
import React, { useState, useEffect } from 'react';
import { GuruService } from '../../../services/guru.service';
import { useNotification } from '../../../hooks/usenotification';
import { Tugas, MataPelajaran, Kelas } from '../../../types/database';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';
import { Modal } from '../../../components/ui/modal';
import { FileUpload } from '../../../components/ui/fileupload';

export const GuruTugas: React.FC = () => {
  const [tugas, setTugas] = useState<Tugas[]>([]);
  const [mapelList, setMapelList] = useState<MataPelajaran[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]); 
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTugas, setEditingTugas] = useState<Tugas | null>(null);
  const [isDownloading, setIsDownloading] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    judul_tugas: '',
    deskripsi_tugas: '',
    id_mapel: '',
    id_kelas: '', 
    tanggal_deadline: '',
    status: 'aktif' as 'aktif' | 'nonaktif'
  });

  const [file, setFile] = useState<File | null>(null);
  const { showNotification } = useNotification();

  useEffect(() => {
    loadTugas();
    loadMapelList();
    loadKelasList();
  }, []);

  const loadTugas = async () => {
    setLoading(true);
    try {
      const res = await GuruService.getAllTugas();
      setTugas(res.data);
    } catch (err) {
      console.error('[FRONTEND] loadTugas error', err);
      showNotification('Gagal memuat tugas', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMapelList = async () => {
    try {
      const res = await GuruService.getMapelSaya();
      const processedMapel = res.data.map((mapel: any) => ({
        ...mapel,
        id_mapel: Number(mapel.id_mapel || mapel.id) || 0
      }));
      setMapelList(processedMapel);
    } catch (err) {
      console.error('[FRONTEND] loadMapelList error', err);
      showNotification('Gagal memuat mata pelajaran', 'error');
    }
  };

  const loadKelasList = async () => {
    try {
      const res = await GuruService.getKelasSaya();
      const kelasData = Array.isArray(res.data) ? res.data : res.data?.data ?? res.data;
      const processed = (kelasData || []).map((k: any) => ({
        ...k,
        id_kelas: Number(k.id_kelas || k.id) || 0
      }));
      setKelasList(processed);
    } catch (err) {
      console.error('[FRONTEND] loadKelasList error', err);
      showNotification('Gagal memuat kelas', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.id_mapel) {
      showNotification('Pilih mata pelajaran terlebih dahulu', 'error');
      return;
    }

    if (!formData.id_kelas) {
      showNotification('Pilih kelas terlebih dahulu', 'error');
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('judul_tugas', formData.judul_tugas);
      formDataToSend.append('deskripsi_tugas', formData.deskripsi_tugas);
      formDataToSend.append('id_mapel', formData.id_mapel); 
      formDataToSend.append('id_kelas', formData.id_kelas); 
      formDataToSend.append('tanggal_deadline', formData.tanggal_deadline);
      formDataToSend.append('status', formData.status);

      if (file) formDataToSend.append('file', file);

      if (editingTugas) {
        await GuruService.updateTugas(editingTugas.id_tugas, formDataToSend);
        showNotification('Tugas berhasil diperbarui', 'success');
      } else {
        await GuruService.createTugas(formDataToSend);
        showNotification('Tugas berhasil dibuat', 'success');
      }

      setShowModal(false);
      resetForm();
      loadTugas();
    } catch (error: any) {
      console.error('[FRONTEND] submit error', error);
      const msg = error?.response?.data?.message || 'Gagal menyimpan tugas';
      showNotification(msg, 'error');
    }
  };

  const handleEdit = (item: Tugas) => {
    setEditingTugas(item);
    setFormData({
      judul_tugas: item.judul_tugas,
      deskripsi_tugas: item.deskripsi_tugas,
      id_mapel: item.id_mapel?.toString() || '',
      id_kelas: (item as any).id_kelas?.toString() || '', 
      tanggal_deadline: item.tanggal_deadline ? new Date(item.tanggal_deadline).toISOString().split('T')[0] : '',
      status: item.status || 'aktif'
    });
    setFile(null);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      judul_tugas: '',
      deskripsi_tugas: '',
      id_mapel: '',
      id_kelas: '',
      tanggal_deadline: '',
      status: 'aktif'
    });
    setEditingTugas(null);
    setFile(null);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus tugas ini?')) return;
    try {
      await GuruService.deleteTugas(id);
      showNotification('Tugas dihapus', 'success');
      loadTugas();
    } catch (err) {
      console.error('[FRONTEND] delete error', err);
      showNotification('Gagal menghapus tugas', 'error');
    }
  };

  const handleDownload = async (item: Tugas) => {
    if (!item.file_tugas) return;
    const namaAsli = (item as any).nama_file_asli || item.file_tugas;
    setIsDownloading(item.id_tugas);
    try {
      await GuruService.downloadTugas(item.id_tugas, namaAsli);
    } catch (err) {
      console.error('[FRONTEND] download error', err);
      showNotification('Gagal mengunduh file', 'error');
    } finally {
      setIsDownloading(null);
    }
  };

  const getNamaMapel = (id: number) => {
    const m = mapelList.find((x) => x.id_mapel === id);
    return m ? m.nama_mapel : 'Tidak diketahui';
  };

  const getNamaKelas = (id: number) => {
    const k = kelasList.find((x) => x.id_kelas === id);
    return k ? k.nama_kelas : `Kelas ${id}`;
  };

  const isDeadlinePassed = (deadline: string) => new Date(deadline) < new Date();

  if (loading) return <Loading />;

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* HEADER SECTION (GLASS EFFECT) */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            Manajemen Tugas
          </h1>
          <p className="text-slate-500 mt-1">
            Pantau dan kelola penugasan siswa dengan mudah.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button 
            onClick={() => { resetForm(); setShowModal(true); }}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-200 border-none px-6"
          >
            + Buat Tugas Baru
          </Button>
        </div>
      </div>

      {/* CONTENT GRID */}
      {tugas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white/50 border-2 border-dashed border-blue-200 rounded-3xl text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-4xl mb-4">
            📝
          </div>
          <h3 className="text-xl font-bold text-blue-900">Belum Ada Tugas</h3>
          <p className="text-blue-400 max-w-md mx-auto mt-2">
            Kelas masih kosong dari tugas. Mulai buat tugas pertama Anda sekarang.
          </p>
          <Button onClick={() => { resetForm(); setShowModal(true); }} variant="outline" className="mt-6 border-blue-200 text-blue-700 hover:bg-blue-50">
            Buat Tugas
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tugas.map((item) => {
            const deadlineLewat = isDeadlinePassed(item.tanggal_deadline);
            
            return (
              <div 
                key={item.id_tugas} 
                className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-slate-100 flex flex-col h-full"
              >
                {/* TOP ACCENT (Gradient Blue) */}
                <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>

                <div className="p-6 flex-1 flex flex-col">
                  {/* Header Badges */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge className="bg-slate-100 text-slate-600 border-slate-200 font-medium">
                      {getNamaMapel(item.id_mapel)}
                    </Badge>
                    <Badge className="bg-indigo-50 text-indigo-700 border-indigo-100">
                      {getNamaKelas((item as any).id_kelas)}
                    </Badge>
                  </div>

                  {/* Title & Desc */}
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-slate-800 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {item.judul_tugas}
                    </h3>
                    <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${item.status === 'aktif' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-slate-300'}`} title={item.status} />
                  </div>
                  
                  <p className="text-slate-500 text-sm line-clamp-3 mb-4 flex-1 leading-relaxed">
                    {item.deskripsi_tugas}
                  </p>

                  {/* Footer Info (Deadline & File) */}
                  <div className="space-y-3 mt-auto pt-4 border-t border-slate-50">
                    <div className={`flex items-center gap-2 text-xs font-semibold ${deadlineLewat ? 'text-red-600 bg-red-50 p-2 rounded-lg border border-red-100' : 'text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-100'}`}>
                      <span>⏰ Deadline:</span>
                      <span>{new Date(item.tanggal_deadline).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                    </div>

                    {item.file_tugas && (
                      <Button 
                        variant="link" 
                        size="sm"
                        onClick={() => handleDownload(item)} 
                        disabled={isDownloading === item.id_tugas} 
                        className="w-full justify-start text-blue-600 hover:text-blue-800 px-0 h-auto text-xs font-medium"
                      >
                        📎 {isDownloading === item.id_tugas ? 'Sedang Mengunduh...' : 'Download File Soal'}
                      </Button>
                    )}
                  </div>
                </div>

                {/* Action Bar (Hidden by default, show on hover) */}
                <div className="bg-slate-50 px-6 py-3 flex justify-between items-center border-t border-slate-100">
                   <span className="text-[10px] text-slate-400 font-medium">
                     ID: {item.id_tugas}
                   </span>
                   <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button 
                        onClick={() => handleEdit(item)}
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                        title="Edit Tugas"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id_tugas)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                        title="Hapus Tugas"
                      >
                        🗑️
                      </button>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL FORM */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); resetForm(); }} title={editingTugas ? 'Edit Tugas' : 'Buat Tugas Baru'}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input 
            label="Judul Tugas" 
            value={formData.judul_tugas} 
            onChange={(e) => setFormData({ ...formData, judul_tugas: e.target.value })} 
            required 
            placeholder="Contoh: Latihan Soal Bab 1"
          />

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Deskripsi / Soal</label>
            <textarea 
              className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm" 
              rows={4} 
              value={formData.deskripsi_tugas} 
              onChange={(e) => setFormData({ ...formData, deskripsi_tugas: e.target.value })} 
              required 
              placeholder="Tuliskan instruksi pengerjaan tugas..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mata Pelajaran</label>
              <select className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.id_mapel} required onChange={(e) => setFormData({ ...formData, id_mapel: e.target.value })}>
                <option value="">-- Pilih Mapel --</option>
                {mapelList.map((m) => <option key={m.id_mapel} value={String(m.id_mapel)}>{m.nama_mapel}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Kelas Tujuan</label>
              <select className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.id_kelas} required onChange={(e) => setFormData({ ...formData, id_kelas: e.target.value })}>
                <option value="">-- Pilih Kelas --</option>
                {kelasList.map((k) => <option key={k.id_kelas} value={String(k.id_kelas)}>{k.nama_kelas}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <Input 
               label="Batas Waktu (Deadline)" 
               type="date" 
               value={formData.tanggal_deadline} 
               onChange={(e) => setFormData({ ...formData, tanggal_deadline: e.target.value })} 
               required 
             />
             <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status</label>
                <select className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}>
                  <option value="aktif">✅ Aktif</option>
                  <option value="nonaktif">⛔ Ditutup</option>
                </select>
             </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
             <FileUpload 
               onFileSelect={setFile} 
               currentFile={editingTugas?.file_tugas} 
               acceptedTypes=".pdf,.doc,.docx,.zip,.rar,.txt" 
               label="Lampiran Soal (Opsional)"
             />
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button variant="secondary" type="button" onClick={() => { setShowModal(false); resetForm(); }}>Batal</Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">{editingTugas ? 'Simpan Perubahan' : 'Terbitkan Tugas'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};