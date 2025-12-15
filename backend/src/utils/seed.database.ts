import { connection } from '../config/database';
import { hashPassword } from './password';

export const seedDatabase = async (): Promise<void> => {
  try {
    console.log('🌱 Seeding database...');

    // Check if data already exists
    const [users] = await connection.execute('SELECT COUNT(*) as count FROM users');
    const userCount = (users as any)[0].count;

    if (userCount > 0) {
      console.log('✅ Database already seeded');
      return;
    }

    // Insert sample users
    const hashedPassword = await hashPassword('password123');

    // Insert guru
    const [guruResult] = await connection.execute(
      'INSERT INTO users (username, password, nama_lengkap, email, role) VALUES (?, ?, ?, ?, ?)',
      ['guru.tkj', hashedPassword, 'Budi Santoso', 'budi@sekolah.tkj', 'guru']
    );
    const guruId = (guruResult as any).insertId;

    await connection.execute(
      'INSERT INTO guru (id_user, nip, bidang_keahlian, telepon) VALUES (?, ?, ?, ?)',
      [guruId, '198302122006041001', 'Jaringan Komputer dan Pemrograman', '081234567890']
    );

    // Insert kelas
    const [kelasResult] = await connection.execute(
      'INSERT INTO kelas (nama_kelas, tingkat, wali_kelas, tahun_ajaran) VALUES (?, ?, ?, ?)',
      ['TKJ X-A', 'X', guruId, '2024/2025']
    );
    const kelasId = (kelasResult as any).insertId;

    // Insert siswa
    const siswaData = [
      ['siswa1', 'Andi Wijaya', 'andi@siswa.tkj', '2024001', '1234567890', 'L'],
      ['siswa2', 'Sari Dewi', 'sari@siswa.tkj', '2024002', '1234567891', 'P'],
      ['siswa3', 'Rudi Hermawan', 'rudi@siswa.tkj', '2024003', '1234567892', 'L'],
    ];

    for (const [username, nama, email, nis, nisn, jk] of siswaData) {
      const [siswaUserResult] = await connection.execute(
        'INSERT INTO users (username, password, nama_lengkap, email, role) VALUES (?, ?, ?, ?, ?)',
        [username, hashedPassword, nama, email, 'siswa']
      );
      const siswaUserId = (siswaUserResult as any).insertId;

      await connection.execute(
        `INSERT INTO siswa (id_user, id_kelas, nis, nisn, jenis_kelamin) 
         VALUES (?, ?, ?, ?, ?)`,
        [siswaUserId, kelasId, nis, nisn, jk]
      );
    }

    // Insert mata pelajaran
    const [mapelResult] = await connection.execute(
      'INSERT INTO mata_pelajaran (kode_mapel, nama_mapel, deskripsi, id_guru_pengampu) VALUES (?, ?, ?, ?)',
      ['TKJ001', 'Jaringan Dasar', 'Materi dasar-dasar jaringan komputer', guruId]
    );
    const mapelId = (mapelResult as any).insertId;

    // Insert sample materi
    await connection.execute(
      `INSERT INTO materi_pembelajaran 
       (id_mapel, id_guru, judul_materi, deskripsi_materi, status) 
       VALUES (?, ?, ?, ?, ?)`,
      [mapelId, guruId, 'Pengenalan Jaringan Komputer', 'Materi pengenalan dasar tentang jaringan komputer', 'publik']
    );

    // Insert sample tugas
    await connection.execute(
      `INSERT INTO tugas 
       (id_mapel, id_guru, judul_tugas, deskripsi_tugas, tanggal_deadline, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [mapelId, guruId, 'Tugas Topologi Jaringan', 'Buat diagram topologi jaringan sederhana', '2024-12-30 23:59:00', 'aktif']
    );

    // Insert sample pengumuman
    await connection.execute(
      `INSERT INTO pengumuman 
       (judul_pengumuman, isi_pengumuman, id_guru, target, status) 
       VALUES (?, ?, ?, ?, ?)`,
      ['Ujian Semester', 'Ujian semester akan dilaksanakan minggu depan. Persiapkan diri!', guruId, 'semua', 'aktif']
    );

    console.log('✅ Database seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};