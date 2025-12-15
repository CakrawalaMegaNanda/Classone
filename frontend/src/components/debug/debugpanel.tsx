import React from 'react';
import { useAuth } from '../../contexts/authcontext';

export const DebugPanel: React.FC = () => {
  const { user, loading } = useAuth();
  const [showPanel, setShowPanel] = React.useState(true);

  if (!showPanel) {
    return (
      <button
        onClick={() => setShowPanel(true)}
        className="fixed top-4 left-4 z-50 bg-blue-500 text-white p-2 rounded-lg shadow-lg text-sm"
      >
        🐛 Show Debug
      </button>
    );
  }

  return (
    <div className="fixed top-4 left-4 z-50 bg-yellow-100 border-2 border-yellow-400 p-4 rounded-lg shadow-lg max-w-md">
      <div className="flex justify-between items-start mb-2">
        <div className="font-bold text-lg">🐛 DEBUG PANEL</div>
        <button
          onClick={() => setShowPanel(false)}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>
      
      <div className="text-sm font-mono space-y-1">
        <div><strong>Loading:</strong> {loading ? '✅ YES' : '❌ NO'}</div>
        <div><strong>User:</strong> {user ? '✅ LOGGED IN' : '❌ NOT LOGGED IN'}</div>
        {user && (
          <>
            <div><strong>Role:</strong> 
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                user.role === 'admin' ? 'bg-red-500 text-white' :
                user.role === 'siswa' ? 'bg-green-500 text-white' :
                'bg-blue-500 text-white'
              }`}>
                {user.role.toUpperCase()}
              </span>
            </div>
            <div><strong>Email:</strong> {user.email}</div>
            <div><strong>Name:</strong> {user.name}</div>
            <div><strong>Should be at:</strong> /{user.role}/dashboard</div>
            <div><strong>Actual path:</strong> {window.location.pathname}</div>
          </>
        )}
      </div>
      
      <div className="mt-3 pt-2 border-t border-yellow-300">
        <button
          onClick={() => {
            localStorage.clear();
            sessionStorage.clear();
            window.location.reload();
          }}
          className="bg-red-500 text-white px-3 py-1 rounded text-xs"
        >
          Clear Storage & Reload
        </button>
      </div>
    </div>
  );
};