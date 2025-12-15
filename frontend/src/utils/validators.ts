export const validators = {
  required: (value: any): string | null => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return 'Field ini wajib diisi';
    }
    return null;
  },

  email: (value: string): string | null => {
    if (!value) return null;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value) ? null : 'Format email tidak valid';
  },

  minLength: (min: number) => (value: string): string | null => {
    if (!value) return null;
    return value.length >= min ? null : `Minimal ${min} karakter`;
  },

  maxLength: (max: number) => (value: string): string | null => {
    if (!value) return null;
    return value.length <= max ? null : `Maksimal ${max} karakter`;
  },

  password: (value: string): string | null => {
    if (!value) return null;
    if (value.length < 6) return 'Password minimal 6 karakter';
    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(value)) {
      return 'Password harus mengandung huruf dan angka';
    }
    return null;
  },

  confirmPassword: (password: string) => (value: string): string | null => {
    return value === password ? null : 'Password tidak cocok';
  },

  number: (value: any): string | null => {
    if (!value) return null;
    return isNaN(Number(value)) ? 'Harus berupa angka' : null;
  },

  min: (min: number) => (value: number): string | null => {
    return value >= min ? null : `Nilai minimal ${min}`;
  },

  max: (max: number) => (value: number): string | null => {
    return value <= max ? null : `Nilai maksimal ${max}`;
  },
};