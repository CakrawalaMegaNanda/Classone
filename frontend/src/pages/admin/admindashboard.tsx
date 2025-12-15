import React from 'react';
import { Card } from '../../components/ui/card';
import { StatCard } from '../../components/ui/statcard';
import { Header } from '../../components/layout/header';
import { SimpleChart } from '../../components/ui/simplechart';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState('overview');

  // Icons untuk stat cards
  const UserIcon = () => <span className="text-lg">👨‍🏫</span>;
  const StudentIcon = () => <span className="text-lg">👨‍🎓</span>;
  const ClassIcon = () => <span className="text-lg">🏫</span>;
  const BookIcon = () => <span className="text-lg">📚</span>;

  const stats = [
    { 
      title: 'Total Guru', 
      value: '24', 
      change: '+2', 
      description: 'Tahun ajaran ini',
      icon: <UserIcon />,
      color: 'blue' as const
    },
    { 
      title: 'Total Siswa', 
      value: '480', 
      change: '+15', 
      description: 'Tahun ajaran ini',
      icon: <StudentIcon />,
      color: 'green' as const
    },
    { 
      title: 'Kelas Aktif', 
      value: '18', 
      change: '+3', 
      description: 'Dari 6 jurusan',
      icon: <ClassIcon />,
      color: 'purple' as const
    },
    { 
      title: 'Mata Pelajaran', 
      value: '12', 
      change: '0', 
      description: 'Semester ini',
      icon: <BookIcon />,
      color: 'orange' as const
    }
  ];

  const activityData = [65, 59, 80, 81, 56, 55, 40];
  const activityLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header dengan gradient */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Dashboard Administrator
          </h1>
          <p className="text-gray-600 mt-2">Kelola sistem akademik sekolah dengan mudah</p>
        </div>

        {/* Navigation Tabs Modern */}
        <div className="mb-8">
          <nav className="flex space-x-1 bg-white/80 backdrop-blur-sm rounded-2xl p-1 shadow-sm border border-gray-200">
            {[
              { id: 'overview', name: '📊 Overview', icon: '📊' },
              { id: 'guru', name: '👨‍🏫 Guru', icon: '👨‍🏫' },
              { id: 'siswa', name: '👨‍🎓 Siswa', icon: '👨‍🎓' },
              { id: 'kelas', name: '🏫 Kelas', icon: '🏫' },
              { id: 'mapel', name: '📚 Mapel', icon: '📚' },
              { id: 'settings', name: '⚙️ Settings', icon: '⚙️' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3 px-6 rounded-xl font-medium text-sm transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-white shadow-md text-blue-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <StatCard
                  key={index}
                  title={stat.title}
                  value={stat.value}
                  change={stat.change}
                  description={stat.description}
                  icon={stat.icon}
                  color={stat.color}
                />
              ))}
            </div>

            {/* Charts & Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Activity Chart */}
              <Card hover={true} className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Aktivitas Sistem</h3>
                    <p className="text-sm text-gray-600">7 hari terakhir</p>
                  </div>
                  <div className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-sm font-medium">
                    +12%
                  </div>
                </div>
                <SimpleChart 
                  data={activityData} 
                  labels={activityLabels}
                  color="#3b82f6"
                  height={120}
                />
              </Card>

              {/* Quick Stats */}
              <Card hover={true} className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Statistik Cepat</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Kehadiran Guru', value: '94%', trend: '+2%', color: 'text-green-600' },
                    { label: 'Kelas Terisi', value: '88%', trend: '+5%', color: 'text-blue-600' },
                    { label: 'Tugas Terkumpul', value: '76%', trend: '-3%', color: 'text-orange-600' },
                    { label: 'Nilai Rata-rata', value: '82.5', trend: '+1.2', color: 'text-purple-600' }
                  ].map((stat, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                      <span className="text-gray-700">{stat.label}</span>
                      <div className="text-right">
                        <span className={`font-semibold ${stat.color}`}>{stat.value}</span>
                        <span className="text-xs text-gray-500 ml-2">{stat.trend}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Quick Actions dengan Hover Effects */}
            <Card hover={true} className="p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Aksi Cepat</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { icon: '👨‍🏫', title: 'Tambah Guru', desc: 'Kelola data guru', color: 'from-blue-500 to-blue-600' },
                  { icon: '👨‍🎓', title: 'Tambah Siswa', desc: 'Kelola data siswa', color: 'from-green-500 to-green-600' },
                  { icon: '🏫', title: 'Buat Kelas', desc: 'Management kelas', color: 'from-purple-500 to-purple-600' },
                  { icon: '⚙️', title: 'Pengaturan', desc: 'System settings', color: 'from-orange-500 to-orange-600' }
                ].map((action, index) => (
                  <button
                    key={index}
                    className="group text-left p-6 rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-200 hover:shadow-lg transition-all duration-300 hover:scale-105"
                  >
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${action.color} flex items-center justify-center text-white text-xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      {action.icon}
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2">{action.title}</h4>
                    <p className="text-sm text-gray-600">{action.desc}</p>
                  </button>
                ))}
              </div>
            </Card>

            {/* Recent Activity dengan Badges */}
            <Card hover={true} className="p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Aktivitas Terbaru</h3>
              <div className="space-y-4">
                {[
                  { 
                    activity: 'Guru baru bergabung: Bu Siti', 
                    time: '2 jam lalu', 
                    type: 'success',
                    icon: '✅'
                  },
                  { 
                    activity: 'Pembuatan kelas 11 IPA 3', 
                    time: '1 hari lalu', 
                    type: 'info',
                    icon: '🏫'
                  },
                  { 
                    activity: 'Update jadwal pelajaran', 
                    time: '2 hari lalu', 
                    type: 'warning',
                    icon: '📅'
                  },
                  { 
                    activity: 'Backup database sistem', 
                    time: '3 hari lalu', 
                    type: 'success',
                    icon: '💾'
                  }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-200 hover:shadow-md transition-all duration-300">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                        {item.icon}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{item.activity}</p>
                        <p className="text-sm text-gray-500">{item.time}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.type === 'success' ? 'bg-green-100 text-green-800' :
                      item.type === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {item.type}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'guru' && (
          <Card className="p-8 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl mx-auto mb-6">
                👨‍🏫
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Manajemen Guru</h2>
              <p className="text-gray-600 mb-6">Fitur manajemen guru akan segera tersedia dengan antarmuka yang modern dan intuitif</p>
              <button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300">
                Notify Me When Ready
              </button>
            </div>
          </Card>
        )}

        {activeTab === 'siswa' && (
          <Card className="p-8 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl mx-auto mb-6">
                👨‍🎓
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Manajemen Siswa</h2>
              <p className="text-gray-600 mb-6">Fitur manajemen siswa sedang dalam pengembangan dengan fitur yang lengkap</p>
              <button className="bg-gradient-to-r from-green-500 to-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300">
                Coming Soon
              </button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};