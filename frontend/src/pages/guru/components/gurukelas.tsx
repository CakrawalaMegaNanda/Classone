// frontend/src/pages/guru/components/gurukelas.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GuruService } from '../../../services/guru.service';
import { useNotification } from '../../../hooks/usenotification';
import { Kelas } from '../../../types/database';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';
import { Modal } from '../../../components/ui/modal';

export const GuruKelas: React.FC = () => {
  const navigate = useNavigate();
  const [kelas, setKelas] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);
  
  const [formData, setFormData] = useState({
    nama_kelas: '',
    tingkat: '',
    tahun_ajaran: ''
  });
  
  const { showNotification } = useNotification();

  useEffect(() => {
    loadKelas();
  }, []);

  const loadKelas = async () => {
    try {
      const response = await GuruService.getKelasSaya();
      const data = Array.isArray(response) ? response : response.data || [];
      setKelas(data);
    } catch (error: any) {
      console.error(error);
      showNotification('Gagal memuat data kelas', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    showNotification('Fitur tambah kelas dikelola oleh Admin.', 'info');
    setShowModal(false);
  };

  const handleEdit = (kelas: Kelas) => {
    setEditingKelas(kelas);
    setFormData({
      nama_kelas: kelas.nama_kelas,
      tingkat: kelas.tingkat,
      tahun_ajaran: kelas.tahun_ajaran
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ nama_kelas: '', tingkat: '', tahun_ajaran: '' });
    setEditingKelas(null);
  };

  const getTingkatBadgeColor = (tingkat: string) => {
    // Style custom untuk badge tingkat
    const colors: { [key: string]: string } = {
      'X': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      'XI': 'bg-blue-100 text-blue-700 border-blue-200',
      'XII': 'bg-purple-100 text-purple-700 border-purple-200'
    };
    return colors[tingkat] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const goToAbsensi = (id: number) => {
    if (id) {
        navigate(`/guru/absensi/${id}`);
    } else {
        showNotification("Error: ID Kelas tidak valid", "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* 1. HEADER SECTION (Glass Effect) */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
            Daftar Kelas Saya
          </h1>
          <p className="text-slate-500 mt-1">
            Kelola kelas perwalian dan lakukan presensi harian.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button 
            onClick={() => setShowModal(true)}
            className="bg-white text-violet-600 border border-violet-200 hover:bg-violet-50 hover:border-violet-300 shadow-sm"
          >
            + Request Kelas Baru
          </Button>
        </div>
      </div>

      {/* 2. CONTENT GRID */}
      {kelas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white/50 border-2 border-dashed border-violet-200 rounded-3xl text-center">
          <div className="w-20 h-20 bg-violet-50 rounded-full flex items-center justify-center text-4xl mb-4">
            🏫
          </div>
          <h3 className="text-xl font-bold text-violet-900">Belum Ada Kelas</h3>
          <p className="text-violet-400 max-w-md mx-auto mt-2">
            Anda belum ditugaskan ke kelas manapun. Hubungi admin sekolah untuk assign kelas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kelas.map((item) => (
            <div 
              key={item.id_kelas} 
              className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-slate-100 flex flex-col h-full"
            >
              {/* Top Accent (Violet Gradient) */}
              <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500"></div>

              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${getTingkatBadgeColor(item.tingkat)}`}>
                    Tingkat {item.tingkat}
                  </div>
                  <div className="p-2 bg-slate-50 rounded-full text-lg">
                    🎓
                  </div>
                </div>
                
                <h3 className="font-bold text-2xl text-slate-800 mb-1 group-hover:text-violet-600 transition-colors">
                  {item.nama_kelas}
                </h3>
                
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  <div className="flex items-center text-sm text-slate-500">
                    <span className="w-6 text-center mr-2">📅</span>
                    <span>Tahun Ajaran: <strong className="text-slate-700">{item.tahun_ajaran}</strong></span>
                  </div>
                  <div className="flex items-center text-sm text-slate-500">
                    <span className="w-6 text-center mr-2">👨‍🏫</span>
                    <span>Wali Kelas: <strong className="text-slate-700">Anda</strong></span>
                  </div>
                </div>
              </div>
              
              {/* Footer Actions */}
              <div className="bg-slate-50 p-4 border-t border-slate-100 flex gap-3">
                <Button 
                  className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white shadow-md shadow-violet-200 border-none"
                  onClick={() => goToAbsensi(item.id_kelas)}
                >
                  📋 Isi Presensi
                </Button>
                
                <Button 
                  variant="secondary" 
                  className="bg-white border-slate-200 text-slate-500 hover:text-violet-600 hover:border-violet-200"
                  onClick={() => handleEdit(item)}
                >
                  ⚙️ Edit
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title={editingKelas ? 'Detail Data Kelas' : 'Request Kelas Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-blue-800 text-sm mb-4">
            ℹ️ <strong>Info:</strong> Data kelas dikelola terpusat oleh Admin. Anda hanya dapat melihat detail atau mengajukan perubahan.
          </div>

          <Input 
            label="Nama Kelas" 
            value={formData.nama_kelas} 
            onChange={(e) => setFormData({...formData, nama_kelas: e.target.value})} 
            disabled 
            className="bg-gray-50 text-gray-500 cursor-not-allowed"
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Input 
                label="Tingkat" 
                value={formData.tingkat} 
                onChange={() => {}} 
                disabled 
                className="bg-gray-50 text-gray-500 cursor-not-allowed"
            />
            <Input 
                label="Tahun Ajaran" 
                value={formData.tahun_ajaran} 
                onChange={() => {}} 
                disabled 
                className="bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Tutup</Button>
            {/* Tombol Simpan dihilangkan karena guru biasanya tidak boleh edit data master kelas langsung */}
          </div>
        </form>
      </Modal>
    </div>
  );
};