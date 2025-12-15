// frontend/src/pages/guru/components/gurupengumuman.tsx
import React, { useState, useEffect } from 'react';
import { GuruService } from '../../../services/guru.service';
import { useNotification } from '../../../hooks/usenotification';
import { Pengumuman, Kelas } from '../../../types/database';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';
import { Modal } from '../../../components/ui/modal';

export const GuruPengumuman: React.FC = () => {
  const [pengumuman, setPengumuman] = useState<Pengumuman[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPengumuman, setEditingPengumuman] = useState<Pengumuman | null>(null);
  
  const [formData, setFormData] = useState({
    judul_pengumuman: '',
    isi_pengumuman: '',
    target: 'semua' as 'semua' | 'per_kelas' | 'per_siswa',
    id_kelas_target: '',
    tanggal_berlaku: '',
    status: 'aktif' as 'aktif' | 'nonaktif'
  });

  const { showNotification } = useNotification();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resPengumuman, resKelas] = await Promise.all([
        GuruService.getAllPengumuman(),
        GuruService.getKelasSaya()
      ]);
      
      const dataPengumuman = Array.isArray(resPengumuman) ? resPengumuman : resPengumuman.data || [];
      const dataKelas = Array.isArray(resKelas) ? resKelas : resKelas.data || [];

      setPengumuman(dataPengumuman);
      setKelasList(dataKelas);
    } catch (error) {
      showNotification('Gagal memuat data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        judul_pengumuman: formData.judul_pengumuman,
        isi_pengumuman: formData.isi_pengumuman,
        target: formData.target,
        id_kelas_target: formData.id_kelas_target ? parseInt(formData.id_kelas_target) : null,
        tanggal_berlaku: formData.tanggal_berlaku || null,
        status: formData.status
      };

      if (editingPengumuman) {
        await GuruService.updatePengumuman(editingPengumuman.id_pengumuman, payload);
        showNotification('Pengumuman diperbarui', 'success');
      } else {
        await GuruService.createPengumuman(payload);
        showNotification('Pengumuman dibuat', 'success');
      }
      
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      showNotification('Gagal menyimpan pengumuman', 'error');
    }
  };

  const handleEdit = (item: Pengumuman) => {
    setEditingPengumuman(item);
    setFormData({
      judul_pengumuman: item.judul_pengumuman,
      isi_pengumuman: item.isi_pengumuman,
      target: item.target,
      id_kelas_target: item.id_kelas_target?.toString() || '',
      tanggal_berlaku: item.tanggal_berlaku ? new Date(item.tanggal_berlaku).toISOString().split('T')[0] : '',
      status: item.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Hapus pengumuman ini?')) {
      try {
        await GuruService.deletePengumuman(id);
        showNotification('Pengumuman dihapus', 'success');
        loadData();
      } catch (error) {
        showNotification('Gagal menghapus', 'error');
      }
    }
  };

  const resetForm = () => {
    setFormData({ judul_pengumuman: '', isi_pengumuman: '', target: 'semua', id_kelas_target: '', tanggal_berlaku: '', status: 'aktif' });
    setEditingPengumuman(null);
  };

  const getTargetLabel = (target: string, idKelas?: number | null) => {
    if (target === 'semua') return '🌐 Semua Siswa';
    if (target === 'per_kelas') {
        const k = kelasList.find(c => c.id_kelas === idKelas);
        return `🏫 Kelas ${k ? k.nama_kelas : idKelas}`;
    }
    return '👤 Personal';
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-600">
            Papan Pengumuman
          </h1>
          <p className="text-slate-500 mt-1">
            Bagikan informasi penting kepada siswa atau kelas tertentu.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button 
             onClick={() => { resetForm(); setShowModal(true); }}
             className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-lg shadow-orange-200 border-none px-6"
          >
            + Buat Pengumuman
          </Button>
        </div>
      </div>

      {/* CONTENT GRID */}
      {pengumuman.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white/50 border-2 border-dashed border-orange-200 rounded-3xl text-center">
          <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center text-4xl mb-4">
            📢
          </div>
          <h3 className="text-xl font-bold text-orange-900">Tidak Ada Pengumuman</h3>
          <p className="text-orange-400 max-w-md mx-auto mt-2">
            Belum ada informasi yang dibagikan. Klik tombol di atas untuk membuat pengumuman baru.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pengumuman.map((item) => (
            <div 
              key={item.id_pengumuman} 
              className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-slate-100 flex flex-col h-full"
            >
              {/* TOP ACCENT (Gradient Orange) */}
              <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-yellow-500"></div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <Badge className="bg-blue-50 text-blue-700 border-blue-100 font-medium">
                    {getTargetLabel(item.target, item.id_kelas_target)}
                  </Badge>
                  <div className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${item.status === 'aktif' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {item.status}
                  </div>
                </div>

                <h3 className="font-bold text-lg text-slate-800 mb-3 leading-snug line-clamp-2 group-hover:text-orange-600 transition-colors">
                  {item.judul_pengumuman}
                </h3>
                
                <div className="bg-orange-50/50 p-3 rounded-xl border border-orange-100 mb-4 flex-1">
                  <p className="text-slate-600 text-sm whitespace-pre-line line-clamp-4">
                    {item.isi_pengumuman}
                  </p>
                </div>

                {item.tanggal_berlaku && (
                  <p className="text-xs text-amber-600 font-medium mt-auto">
                    📅 Berlaku sampai: {new Date(item.tanggal_berlaku).toLocaleDateString('id-ID')}
                  </p>
                )}
              </div>

              {/* Action Bar */}
              <div className="bg-slate-50 px-6 py-3 flex justify-between items-center border-t border-slate-100">
                <span className="text-[10px] text-slate-400 font-semibold uppercase">
                   Dibuat: {new Date(item.tanggal_dibuat).toLocaleDateString('id-ID')}
                </span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button 
                    onClick={() => handleEdit(item)}
                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                  >
                    ✏️
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id_pengumuman)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL FORM */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title={editingPengumuman ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input 
             label="Judul Pengumuman" 
             value={formData.judul_pengumuman} 
             onChange={e => setFormData({...formData, judul_pengumuman: e.target.value})} 
             required 
             placeholder="Contoh: Libur Nasional"
          />
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Isi Pesan</label>
            <textarea 
               className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-orange-500 outline-none transition-all text-sm" 
               rows={5} 
               value={formData.isi_pengumuman} 
               onChange={e => setFormData({...formData, isi_pengumuman: e.target.value})} 
               required 
               placeholder="Tulis detail pengumuman di sini..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Target Penerima</label>
              <select 
                 className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-sm focus:ring-2 focus:ring-orange-500 outline-none" 
                 value={formData.target} 
                 onChange={e => setFormData({...formData, target: e.target.value as any})}
              >
                <option value="semua">🌐 Semua Siswa</option>
                <option value="per_kelas">🏫 Kelas Tertentu</option>
              </select>
            </div>
            
            {formData.target === 'per_kelas' && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Pilih Kelas</label>
                <select 
                   className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-sm focus:ring-2 focus:ring-orange-500 outline-none" 
                   value={formData.id_kelas_target} 
                   onChange={e => setFormData({...formData, id_kelas_target: e.target.value})} 
                   required
                >
                  <option value="">-- Pilih Kelas --</option>
                  {kelasList.map(k => <option key={k.id_kelas} value={k.id_kelas}>{k.nama_kelas}</option>)}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input 
               label="Berlaku Sampai (Opsional)" 
               type="date" 
               value={formData.tanggal_berlaku} 
               onChange={e => setFormData({...formData, tanggal_berlaku: e.target.value})} 
            />
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status</label>
              <select 
                 className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-sm focus:ring-2 focus:ring-orange-500 outline-none" 
                 value={formData.status} 
                 onChange={e => setFormData({...formData, status: e.target.value as any})}
              >
                <option value="aktif">✅ Publik</option>
                <option value="nonaktif">🔒 Draft</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 mt-2">
            <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>Batal</Button>
            <Button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white">{editingPengumuman ? 'Simpan Perubahan' : 'Sebarkan Pengumuman'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};