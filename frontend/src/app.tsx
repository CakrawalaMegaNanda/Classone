// frontend/src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/authcontext';
import { NotificationProvider } from './contexts/notificationcontext';
import { Layout } from './components/layout/layout';
import { NotificationContainer } from './components/ui/notificationcontainer';
import { LoginPage } from './pages/auth/loginpage';

// Impor Halaman Guru
import { GuruDashboard } from './pages/guru/gurudashboard';
import { GuruMateri } from './pages/guru/components/gurumateri';
import { GuruTugas } from './pages/guru/components/gurutugas';
import { GuruAbsensi } from './pages/guru/components/guruabsensi';
import { GuruPengumuman } from './pages/guru/components/gurupengumuman';
import { GuruKelas } from './pages/guru/components/gurukelas'; 

// Impor Halaman Siswa
import { SiswaDashboard } from './pages/siswa/siswadashboard';
import { SiswaMateri } from './pages/siswa/components/siswamateri';
import { SiswaTugas } from './pages/siswa/components/siswatugas';
import { SiswaAbsensi } from './pages/siswa/components/siswaabsensi'; 
import { SiswaPengumuman } from './pages/siswa/components/siswapengumuman'; 

// Protected Route
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ 
  children, 
  allowedRoles = ['guru', 'siswa'] 
}) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user && !allowedRoles.includes(user.role)) {
    const redirectTo = user.role === 'guru' ? '/guru/dashboard' : '/siswa/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  return <Layout>{children}</Layout>;
};

// =========================================================================
// ✅ PERBAIKAN ROUTES GURU (Hapus Slash Awal di Child Routes)
// =========================================================================
const GuruRoutes: React.FC = () => (
  <Routes>
    <Route path="dashboard" element={<GuruDashboard />} />
    <Route path="materi" element={<GuruMateri />} />
    <Route path="tugas" element={<GuruTugas />} />
    <Route path="kelas" element={<GuruKelas />} />
    <Route path="pengumuman" element={<GuruPengumuman />} />
    
    {/* ✅ RUTE ABSENSI YANG BENAR */}
    {/* URL nanti menjadi: /guru/absensi/1 */}
    <Route path="absensi/:idKelas" element={<GuruAbsensi />} />

    {/* Jika URL salah, lari ke dashboard */}
    <Route path="*" element={<Navigate to="dashboard" replace />} />
  </Routes>
);


// =========================================================================
// ✅ PERBAIKAN ROUTES SISWA (Hapus Slash Awal di Child Routes)
// =========================================================================
const SiswaRoutes: React.FC = () => (
  <Routes>
    <Route path="dashboard" element={<SiswaDashboard />} />
    <Route path="materi" element={<SiswaMateri />} />
    <Route path="tugas" element={<SiswaTugas />} />
    <Route path="absensi" element={<SiswaAbsensi />} />
    <Route path="pengumuman" element={<SiswaPengumuman />} />
    <Route path="*" element={<Navigate to="dashboard" replace />} />
  </Routes>
);

const AppRoutes: React.FC = () => {
  const { user, loading } = useAuth(); 

  if (loading && !user) {
     return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      {/* Parent Route Guru */}
      <Route 
        path="/guru/*" 
        element={
          <ProtectedRoute allowedRoles={['guru']}>
            <GuruRoutes />
          </ProtectedRoute>
        } 
      />
      
      {/* Parent Route Siswa */}
      <Route 
        path="/siswa/*" 
        element={
          <ProtectedRoute allowedRoles={['siswa']}>
            <SiswaRoutes />
          </ProtectedRoute>
        } 
      />
      
      {/* Root Redirect */}
      <Route 
        path="/" 
        element={
          <ProtectedRoute allowedRoles={['guru', 'siswa']}>
            {user?.role === 'guru' ? 
              <Navigate to="/guru/dashboard" replace /> : 
              <Navigate to="/siswa/dashboard" replace /> 
            }
          </ProtectedRoute>
        } 
      />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <NotificationProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <AppRoutes />
            <NotificationContainer />
          </div>
        </Router>
      </AuthProvider>
    </NotificationProvider>
  );
};

export default App;