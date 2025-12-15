/** @type {import('tailwindcss').Config} */
export default {
  // Tentukan file mana saja yang akan di-scan oleh Tailwind
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // 1. Konfigurasi Font Utama (Inter)
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      // 2. Konfigurasi Warna (Professional Blue Theme)
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6', // Blue 500 (Standard)
          600: '#2563eb', // Blue 600 (Main Action)
          700: '#1d4ed8', // Blue 700 (Hover)
          800: '#1e40af', // Blue 800 (Dark Mode / Active)
          900: '#1e3a8a', // Blue 900 (Very Dark)
          950: '#172554',
        },
        secondary: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155', // Slate 700 (Text)
          800: '#1e293b', // Slate 800 (Heading)
          900: '#0f172a', // Slate 900 (Sidebar)
        },
        success: '#10b981', // Green 500
        warning: '#f59e0b', // Amber 500
        danger: '#ef4444',  // Red 500
        info: '#3b82f6',    // Blue 500
      },
      // 3. Konfigurasi Animasi (Untuk Loading, Modal, dll)
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      // 4. Konfigurasi Box Shadow (Agar UI lebih 'pop')
      boxShadow: {
        'soft': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        'card': '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.025)',
      }
    },
  },
  plugins: [],
}