import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs'; // Impor 'fs'

// --- ⬇️ PERBAIKAN UTAMA DI SINI ⬇️ ---
// 'folderName' sekarang akan menjadi 'tugas', 'materi', atau 'profile'
// berdasarkan apa yang Anda kirim dari file rute
const storage = (folderName: string) => multer.diskStorage({
  destination: (req, file, cb) => {
    // Path sekarang dinamis berdasarkan 'folderName'
    const uploadPath = path.resolve(__dirname, '..', '..', 'uploads', folderName);

    // Buat folder jika belum ada
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});
// --- ⬆️ BATAS PERBAIKAN ⬆️ ---

const fileFilter = (req: any, file: any, cb: any) => {
  // Allow specific file types
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/zip',
    'application/x-rar-compressed',
    'text/plain',
    'application/octet-stream' // Tambahkan ini untuk file (seperti .docx)
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    console.warn(`[UploadMiddleware] Jenis file ditolak: ${file.mimetype}`);
    cb(new Error('Jenis file tidak diizinkan'), false);
  }
};

// --- ⬇️ PERBAIKAN KEDUA DI SINI ⬇️ ---
// 'type' sekarang akan diteruskan ke 'storage'
export const uploadMiddleware = (type: string) => {
  return multer({
    storage: storage(type), // Panggil 'storage' sebagai fungsi dengan 'type'
    fileFilter: fileFilter,
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    }
  });
};