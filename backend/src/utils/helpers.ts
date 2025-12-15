import { Response } from 'express';

export const responseSuccess = (res: Response, message: string, data?: any) => {
  res.status(200).json({
    success: true,
    message,
    data
  });
};

export const responseError = (res: Response, message: string, error?: any) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
};

export const responseNotFound = (res: Response, message: string) => {
  res.status(404).json({
    success: false,
    message
  });
};

export const responseUnauthorized = (res: Response, message: string = 'Unauthorized') => {
  res.status(401).json({
    success: false,
    message
  });
};

export const responseForbidden = (res: Response, message: string = 'Forbidden') => {
  res.status(403).json({
    success: false,
    message
  });
};

export const validateRequiredFields = (body: any, requiredFields: string[]): string | null => {
  for (const field of requiredFields) {
    if (!body[field]) {
      return `Field ${field} diperlukan`;
    }
  }
  return null;
};

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const generateRandomPassword = (length: number = 8): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};