// frontend/src/pages/guru/components/guruabsensi.tsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { GuruService } from "../../../services/guru.service";
import { Loading } from "../../../components/ui/loading";
import { Button } from "../../../components/ui/button";
import { useNotification } from "../../../hooks/usenotification";

export const GuruAbsensi = () => {
  const { idKelas } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const [loading, setLoading] = useState(true);
  const [siswa, setSiswa] = useState<any[]>([]);
  const [mapelList, setMapelList] = useState<any[]>([]);
  const [absensiData, setAbsensiData] = useState<{[key: number]: string}>({});
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMapel, setSelectedMapel] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [idKelas]);

  const loadData = async () => {
    if (!idKelas) return;
    try {
      setLoading(true);
      
      // Load Siswa
      const resSiswa = await GuruService.getSiswaByKelas(parseInt(idKelas));
      const dataSiswa = Array.isArray(resSiswa) ? resSiswa : resSiswa.data || [];
      setSiswa(dataSiswa);
      
      // Default status: HADIR
      const initialStatus: any = {};
      dataSiswa.forEach((s: any) => initialStatus[s.id_siswa] = 'hadir');
      setAbsensiData(initialStatus);

      // Load Mapel
      const resMapel = await GuruService.getMapelSaya();
      const dataMapel = Array.isArray(resMapel) ? resMapel : (resMapel as any).data || [];
      setMapelList(dataMapel);

    } catch (err) {
      showNotification('Gagal memuat data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const setAllStatus = (status: string) => {
    const newData: any = {};
    siswa.forEach(s => newData[s.id_siswa] = status);
    setAbsensiData(newData);
    showNotification(`Semua siswa ditandai ${status}`, 'success');
  };

  const handleStatusChange = (idSiswa: number, status: string) => {
    setAbsensiData(prev => ({ ...prev, [idSiswa]: status }));
  };

  const handleSubmit = async () => {
    if (!selectedMapel) {
      showNotification('Harap pilih Mata Pelajaran terlebih dahulu!', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        id_kelas: parseInt(idKelas!),
        id_mapel: parseInt(selectedMapel),
        tanggal: tanggal,
        data_absensi: siswa.map(s => ({
          id_siswa: s.id_siswa,
          status: absensiData[s.id_siswa],
          keterangan: absensiData[s.id_siswa] !== 'hadir' ? `Absen ${absensiData[s.id_siswa]}` : ''
        }))
      };

      await GuruService.createAbsensiBatch(payload);
      
      showNotification('Data absensi berhasil disimpan!', 'success');
      setTimeout(() => navigate('/guru/kelas-saya'), 1500);

    } catch (error: any) {
      console.error(error);
      showNotification('Gagal menyimpan absensi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper untuk style tombol status
  const getStatusBtnClass = (currentStatus: string, btnType: string) => {
    const base = "px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 border flex items-center gap-1 ";
    
    if (currentStatus === btnType) {
      // Style Active
      switch(btnType) {
        case 'hadir': return base + "bg-green-500 text-white border-green-600 shadow-md shadow-green-200 scale-105";
        case 'izin': return base + "bg-amber-400 text-white border-amber-500 shadow-md shadow-amber-200 scale-105";
        case 'sakit': return base + "bg-blue-500 text-white border-blue-600 shadow-md shadow-blue-200 scale-105";
        case 'alpha': return base + "bg-rose-500 text-white border-rose-600 shadow-md shadow-rose-200 scale-105";
        default: return base;
      }
    } else {
      // Style Inactive (Ghost)
      return base + "bg-white text-slate-400 border-slate-200 hover:bg-slate-50 hover:border-slate-300";
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      
      {/* 1. HEADER (Glass Effect) */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50 sticky top-0 z-20">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">
            Input Presensi
          </h1>
          <p className="text-slate-500 mt-1">
            Catat kehadiran siswa secara real-time.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-3">
          <Button variant="secondary" onClick={() => navigate(-1)} className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200">
            ← Kembali
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={submitting}
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-200 border-none px-6"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Presensi ✅'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* 2. SIDEBAR KONTROL (Kiri) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 sticky top-28">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              ⚙️ Pengaturan
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Tanggal</label>
                <input 
                  type="date" 
                  className="w-full border border-slate-300 rounded-xl p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-medium text-slate-700 bg-slate-50" 
                  value={tanggal} 
                  onChange={e => setTanggal(e.target.value)} 
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Mata Pelajaran</label>
                <select 
                  className="w-full border border-slate-300 rounded-xl p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white" 
                  value={selectedMapel} 
                  onChange={e => setSelectedMapel(e.target.value)}
                >
                  <option value="">-- Pilih Mapel --</option>
                  {mapelList.map(m => (
                    <option key={m.id || m.id_mapel} value={m.id || m.id_mapel}>
                      {m.nama_mapel}
                    </option>
                  ))}
                </select>
              </div>

              <hr className="border-slate-100 my-2"/>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Isi Cepat (Set Semua)</label>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setAllStatus('hadir')} className="py-2 bg-green-50 text-green-700 text-xs font-bold rounded-lg border border-green-100 hover:bg-green-100 transition">
                    Hadir Semua
                  </button>
                  <button onClick={() => setAllStatus('izin')} className="py-2 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-100 hover:bg-amber-100 transition">
                    Izin Semua
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. DAFTAR SISWA (Kanan - Tabel) */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden relative">
             {/* Top Accent */}
             <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500"></div>
             
             <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-slate-800">Daftar Siswa</h2>
                  <span className="text-xs bg-slate-100 text-slate-500 px-3 py-1 rounded-full font-medium">
                    Total: {siswa.length} Siswa
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-2 w-10 text-center">No</th>
                        <th className="py-3 px-4">Nama Siswa</th>
                        <th className="py-3 px-4 text-center">Status Kehadiran</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {siswa.map((s, idx) => (
                        <tr key={s.id_siswa} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="py-4 px-2 text-center text-slate-400 text-sm font-medium">{idx + 1}</td>
                          <td className="py-4 px-4">
                            <p className="font-bold text-slate-700 group-hover:text-emerald-600 transition-colors">
                              {s.nama_lengkap}
                            </p>
                            <p className="text-[10px] text-slate-400">NIS: {s.nis || '-'}</p>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex justify-center gap-2">
                              <button 
                                onClick={() => handleStatusChange(s.id_siswa, 'hadir')}
                                className={getStatusBtnClass(absensiData[s.id_siswa], 'hadir')}
                              >
                                ✅ Hadir
                              </button>
                              <button 
                                onClick={() => handleStatusChange(s.id_siswa, 'izin')}
                                className={getStatusBtnClass(absensiData[s.id_siswa], 'izin')}
                              >
                                ✋ Izin
                              </button>
                              <button 
                                onClick={() => handleStatusChange(s.id_siswa, 'sakit')}
                                className={getStatusBtnClass(absensiData[s.id_siswa], 'sakit')}
                              >
                                💊 Sakit
                              </button>
                              <button 
                                onClick={() => handleStatusChange(s.id_siswa, 'alpha')}
                                className={getStatusBtnClass(absensiData[s.id_siswa], 'alpha')}
                              >
                                ❌ Alpha
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {siswa.length === 0 && (
                   <div className="text-center py-10 text-slate-400 text-sm italic">
                      Tidak ada data siswa di kelas ini.
                   </div>
                )}
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};