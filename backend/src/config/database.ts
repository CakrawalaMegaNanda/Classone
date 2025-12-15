import mysql from 'mysql2/promise';
import { environment } from './environment';

const dbConfig = {
  host: environment.DB_HOST,
  user: environment.DB_USER,
  password: environment.DB_PASSWORD,
  database: 'db_sekolah_tkj',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

export const connection = mysql.createPool(dbConfig);

export const testConnection = async (): Promise<void> => {
  try {
    const conn = await connection.getConnection();
    console.log('✅ Database connected successfully');
    conn.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
};