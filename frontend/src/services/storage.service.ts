// src/services/storage.service.ts

// Service untuk localStorage operations
export const storageService = {
  // General methods
  get: <T>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error getting from localStorage:', error);
      return null;
    }
  },

  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error setting to localStorage:', error);
    }
  },

  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  },

  // ==================== MATERI SPECIFIC METHODS ====================
  // GUNAKAN KEY YANG SAMA UNTUK GURU DAN SISWA
  MATERI_KEY: 'sistem_akademik_materi',

  getMateri: (): any[] => {
    try {
      const materi = storageService.get<any[]>(storageService.MATERI_KEY);
      console.log('📖 STORAGE - Get materi:', materi?.length || 0, 'items');
      return materi || [];
    } catch (error) {
      console.error('❌ STORAGE - Error getMateri:', error);
      return [];
    }
  },

  saveMateri: (materi: any[]): void => {
    try {
      console.log('💾 STORAGE - Save materi:', materi.length, 'items');
      storageService.set(storageService.MATERI_KEY, materi);
      
      // Trigger custom event untuk sinkronisasi real-time
      window.dispatchEvent(new CustomEvent('materiUpdated', { 
        detail: { count: materi.length } 
      }));
    } catch (error) {
      console.error('❌ STORAGE - Error saveMateri:', error);
    }
  },

  addMateri: (materi: any): void => {
    try {
      console.log('➕ STORAGE - Add new materi:', materi.judul);
      const existing = storageService.getMateri();
      const newMateri = {
        ...materi,
        id: materi.id || `materi-${Date.now()}`,
        created_at: materi.created_at || new Date().toISOString()
      };
      
      existing.unshift(newMateri); // Add to beginning
      storageService.saveMateri(existing);
      console.log('✅ STORAGE - Materi added. Total:', existing.length);
    } catch (error) {
      console.error('❌ STORAGE - Error addMateri:', error);
    }
  },

  // Debug methods
  debugMateri: (): void => {
    const materi = storageService.getMateri();
    console.log('🐛 DEBUG MATERI:', {
      count: materi.length,
      items: materi.map(m => ({ id: m.id, judul: m.judul, mapel: m.mapel }))
    });
  },

  clearMateri: (): void => {
    storageService.remove(storageService.MATERI_KEY);
    console.log('🧹 STORAGE - All materi cleared');
  }
};