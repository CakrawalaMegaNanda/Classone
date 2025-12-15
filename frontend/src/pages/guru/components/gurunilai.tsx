// Di frontend/src/pages/guru/components/gurunilai.tsx
import React, { useState, useEffect } from 'react';
import { GuruService } from '../../../services/guru.service';
import { useNotification } from '../../../hooks/usenotification';
import { NilaiSiswa, MataPelajaran, Kelas } from '../../../types/database';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Loading } from '../../../components/ui/loading';
import { Badge } from '../../../components/ui/badge';
import { Modal } from '../../../components/ui/modal';

// Tipe data siswa (Anda bisa pindahkan ke types/database.ts)
interface SiswaSimple {
  id_siswa: number;
  nama_lengkap: string;
}

export const GuruNilai: React.FC = () => {
  const [nilai, setNilai] = useState<NilaiSiswa[]>([]);
  const [mapelList, setMapelList] = useState<MataPelajaran[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [siswaList, setSiswaList] = useState<SiswaSimple[]>([]); // Data siswa
  const [loading, setLoading] = useState(false); // Loading utama
  const [loadingFilter, setLoadingFilter] = useState(true); // Loading untuk dropdown
  const [loadingSiswa, setLoadingSiswa] = useState(false);
  const [selectedMapel, setSelectedMapel] = useState('');
  const [selectedKelas, setSelectedKelas] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingNilai, setEditingNilai] = useState<NilaiSiswa | null>(null);
  const [formData, setFormData] = useState({
    id_siswa: '',
    nilai_tugas: '',
    nilai_uts: '',
    nilai_uas: '',
    semester: 'Ganjil', // Default value
    tahun_ajaran: '2024/2025' // Default value
  });
  const { showNotification } = useNotification();

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedMapel && selectedKelas) {
      loadNilai();
    } else {
      setNilai([]);
    }

    if (selectedKelas) {
      loadSiswaByKelas(parseInt(selectedKelas));
    } else {
      setSiswaList([]);
    }
  }, [selectedMapel, selectedKelas]);

  const loadInitialData = async () => {
    try {
      setLoadingFilter(true);
      const [mapelRes, kelasRes] = await Promise.all([
        GuruService.getMapelSaya(),
        GuruService.getKelasSaya()
      ]);
      setMapelList(mapelRes.data);
      setKelasList(kelasRes.data);

      if (mapelRes.data.length > 0) {
        setSelectedMapel(mapelRes.data[0].id_mapel.toString());
      }
      if (kelasRes.data.length > 0) {
        setSelectedKelas(kelasRes.data[0].id_kelas.toString());
      }
    } catch (error) {
      showNotification('Gagal memuat data filter', 'error');
    } finally {
      setLoadingFilter(false);
    }
  };

  const loadNilai = async () => {
    try {
      setLoading(true);
      const response = await GuruService.getNilaiKelas(
        parseInt(selectedKelas),
        parseInt(selectedMapel)
      );
      setNilai(response.data);
    } catch (error: any) {
      showNotification('Gagal memuat data nilai', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadSiswaByKelas = async (idKelas: number) => {
    try {
      setLoadingSiswa(true);
      const response = await GuruService.getSiswaByKelas(idKelas);
      setSiswaList(response.data);
    } catch (error) {
      console.error('Gagal memuat data siswa:', error);
      showNotification('Gagal memuat daftar siswa', 'error');
    } finally {
      setLoadingSiswa(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const nilaiData = {
        id_siswa: parseInt(formData.id_siswa),
        id_mapel: parseInt(selectedMapel),
        nilai_tugas: formData.nilai_tugas ? parseFloat(formData.nilai_tugas) : undefined,
        nilai_uts: formData.nilai_uts ? parseFloat(formData.nilai_uts) : undefined,
        nilai_uas: formData.nilai_uas ? parseFloat(formData.nilai_uas) : undefined,
        semester: formData.semester,
        tahun_ajaran: formData.tahun_ajaran
      };

      if (editingNilai) {
        await GuruService.updateNilai(editingNilai.id_nilai, nilaiData);
        showNotification('Nilai berhasil diperbarui', 'success');
      } else {
        await GuruService.inputNilai(nilaiData);
        showNotification('Nilai berhasil disimpan', 'success');
      }
      
      setShowModal(false);
      resetForm();
      loadNilai(); // Muat ulang data
    } catch (error: any) {
      showNotification('Gagal menyimpan nilai', 'error');
    }
  };

  const handleEdit = (nilai: NilaiSiswa) => {
    setEditingNilai(nilai);
    setFormData({
      id_siswa: nilai.id_siswa.toString(),
      nilai_tugas: nilai.nilai_tugas?.toString() || '',
      nilai_uts: nilai.nilai_uts?.toString() || '',
      nilai_uas: nilai.nilai_uas?.toString() || '',
      semester: nilai.semester,
      tahun_ajaran: nilai.tahun_ajaran
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      id_siswa: '',
      nilai_tugas: '',
      nilai_uts: '',
      nilai_uas: '',
      semester: 'Ganjil', // Reset ke default
      tahun_ajaran: '2024/2025' // Reset ke default
    });
    setEditingNilai(null);
  };

  const getNamaMapel = (idMapel: number) => {
    const mapel = mapelList.find(m => m.id_mapel === idMapel);
    return mapel ? mapel.nama_mapel : `Mapel ${idMapel}`;
  };

  const getNamaKelas = (idKelas: number) => {
    const kelas = kelasList.find(k => k.id_kelas === idKelas);
    return kelas ? kelas.nama_kelas : `Kelas ${idKelas}`;
  };

  const calculateNilaiAkhir = (nilai: NilaiSiswa) => {
    // Rumus: 30% tugas + 30% UTS + 40% UAS
    const tugas = nilai.nilai_tugas || 0;
    const uts = nilai.nilai_uts || 0;
    const uas = nilai.nilai_uas || 0;
    return (tugas * 0.3) + (uts * 0.3) + (uas * 0.4);
  };

  const getGrade = (nilai: number) => {
    if (nilai >= 85) return { grade: 'A', color: 'success' };
    if (nilai >= 75) return { grade: 'B', color: 'primary' };
    if (nilai >= 65) return { grade: 'C', color: 'warning' };
    if (nilai >= 55) return { grade: 'D', color: 'danger' };
    return { grade: 'E', color: 'danger' };
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Nilai</h1>
      </div>

      {/* Filter */}
      <Card className="p-4">
        {loadingFilter ? <Loading /> : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mata Pelajaran
              </label>
              <select
                value={selectedMapel}
                onChange={(e) => setSelectedMapel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Pilih Mata Pelajaran</option>
                {mapelList.map((mapel) => (
                  <option key={mapel.id_mapel} value={mapel.id_mapel}>
                    {mapel.nama_mapel}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kelas
              </label>
              <select
                value={selectedKelas}
                onChange={(e) => setSelectedKelas(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Pilih Kelas</option>
                {kelasList.map((kelas) => (
                  <option key={kelas.id_kelas} value={kelas.id_kelas}>
                    {kelas.nama_kelas}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex items-end">
              <Button
                onClick={() => setShowModal(true)}
                disabled={!selectedMapel || !selectedKelas}
              >
                + Input Nilai
              </Button>
            </div>
          </div>
        )}
      </Card>

      {loading ? (
        <Loading />
      ) : selectedMapel && selectedKelas ? (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">
              Data Nilai - {getNamaMapel(parseInt(selectedMapel))} - {getNamaKelas(parseInt(selectedKelas))}
            </h2>
            <span className="text-sm text-gray-600">
              Total: {nilai.length} siswa
            </span>
          </div>

          {nilai.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Belum ada data nilai untuk kombinasi ini</p>
              <Button onClick={() => setShowModal(true)} className="mt-4">
                + Input Nilai Pertama
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Siswa
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tugas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      UTS
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      UAS
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nilai Akhir
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {nilai.map((item) => {
                    const nilaiAkhir = calculateNilaiAkhir(item);
                    const grade = getGrade(nilaiAkhir);
                    return (
                      <tr key={item.id_nilai} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {item.nama_lengkap || `Siswa ${item.id_siswa}`}
                            </div>
                            <div className="text-sm text-gray-500">
                              Semester {item.semester}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.nilai_tugas || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.nilai_uts || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.nilai_uas || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">
                            {nilaiAkhir.toFixed(2)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={grade.color as any}>
                            {grade.grade}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ) : (
        <Card className="p-6">
          <div className="text-center py-8">
            <p className="text-gray-500">Pilih mata pelajaran dan kelas untuk melihat data nilai</p>
          </div>
        </Card>
      )}

      {/* Modal Input/Edit Nilai */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        title={editingNilai ? 'Edit Nilai' : 'Input Nilai Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Siswa
            </label>
            <select
              value={formData.id_siswa}
              onChange={(e) => setFormData(prev => ({ ...prev, id_siswa: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              required
              disabled={loadingSiswa || siswaList.length === 0 || !!editingNilai}
            >
              <option value="">{loadingSiswa ? 'Memuat siswa...' : 'Pilih Siswa'}</option>
              {siswaList.map((siswa) => (
                <option key={siswa.id_siswa} value={siswa.id_siswa}>
                  {siswa.nama_lengkap}
                </option>
              ))}
            </select>
Examples          </div>
          
          <Input
            label="Nilai Tugas"
            type="number"
            min="0"
            max="100"
            value={formData.nilai_tugas}
S            onChange={(e) => setFormData(prev => ({ ...prev, nilai_tugas: e.target.value }))}
          />
          
          <Input
            label="Nilai UTS"
            type="number"
            min="0"
            max="100"
            value={formData.nilai_uts}
            onChange={(e) => setFormData(prev => ({ ...prev, nilai_uts: e.target.value }))}
s          />
          
          <Input
            label="Nilai UAS"
            type="number"
            min="0"
            max="100"
s            value={formData.nilai_uas}
            onChange={(e) => setFormData(prev => ({ ...prev, nilai_uas: e.target.value }))}
          />
          
          <Input
            label="Semester"
            value={formData.semester}
            onChange={(e) => setFormData(prev => ({ ...prev, semester: e.target.value }))}
s            required
          />
          
          <Input
            label="Tahun Ajaran"
            value={formData.tahun_ajaran}
            onChange={(e) => setFormData(prev => ({ ...prev, tahun_ajaran: e.target.value }))}
s            placeholder="2024/2025"
            required
          />
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
    G          onClick={() => {
                setShowModal(false);
                resetForm();
              }}
            >
              Batal
            </Button>
            <Button type="submit">
              {editingNilai ? 'Update Nilai' : 'Simpan Nilai'}
SAP            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};