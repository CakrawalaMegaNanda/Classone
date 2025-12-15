import { Request, Response, NextFunction } from 'express';

export const errorMiddleware = (error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', error);

  // Default error
  let statusCode = 500;
  let message = 'Internal Server Error';

  // Database errors
  if (error.code === 'ER_DUP_ENTRY') {
    statusCode = 400;
    message = 'Data sudah ada';
  } else if (error.code === 'ER_NO_REFERENCED_ROW') {
    statusCode = 400;
    message = 'Data referensi tidak ditemukan';
  } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
    statusCode = 500;
    message = 'Database connection error';
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token tidak valid';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token telah kadaluarsa';
  }

  // Validation errors
  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Data tidak valid';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
};