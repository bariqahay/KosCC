import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { roomsAPI, paymentsAPI, tenantsAPI } from '../../services/api';
import Alert from '../../components/Alert';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    totalTenants: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [roomStats, paymentStats, tenants] = await Promise.all([
        roomsAPI.getStats(),
        paymentsAPI.getStats(),
        tenantsAPI.getAll()
      ]);

      setStats({
        totalRooms: roomStats.data.data.total,
        availableRooms: roomStats.data.data.available,
        occupiedRooms: roomStats.data.data.occupied,
        totalRevenue: paymentStats.data.data.totalRevenue,
        pendingPayments: paymentStats.data.data.pendingCount,
        totalTenants: tenants.data.data.length
      });
    } catch (err) {
      setError('Gagal memuat statistik');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        
        <div className="flex-1 bg-gray-50 p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard Admin</h1>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}

          {loading ? (
            <div className="text-center py-12">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Rooms Stats */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-semibold mb-2">Total Kamar</h3>
                <p className="text-4xl font-bold text-primary">{stats.totalRooms}</p>
                <p className="text-xs text-gray-500 mt-2">Tersedia: {stats.availableRooms} | Terisi: {stats.occupiedRooms}</p>
              </div>

              {/* Available Rooms */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-semibold mb-2">Kamar Tersedia</h3>
                <p className="text-4xl font-bold text-success">{stats.availableRooms}</p>
                <p className="text-xs text-gray-500 mt-2">Siap untuk disewa</p>
              </div>

              {/* Occupied Rooms */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-semibold mb-2">Kamar Terisi</h3>
                <p className="text-4xl font-bold text-warning">{stats.occupiedRooms}</p>
                <p className="text-xs text-gray-500 mt-2">Ditempati penghuni</p>
              </div>

              {/* Revenue */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-semibold mb-2">Pendapatan Bulan Ini</h3>
                <p className="text-3xl font-bold text-primary">Rp {stats.totalRevenue.toLocaleString('id-ID')}</p>
                <p className="text-xs text-gray-500 mt-2">Dari pembayaran terverifikasi</p>
              </div>

              {/* Pending Payments */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-semibold mb-2">Pembayaran Tertunda</h3>
                <p className="text-4xl font-bold text-danger">{stats.pendingPayments}</p>
                <p className="text-xs text-gray-500 mt-2">Menunggu verifikasi atau jatuh tempo</p>
              </div>

              {/* Total Tenants */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-semibold mb-2">Total Penghuni</h3>
                <p className="text-4xl font-bold text-secondary">{stats.totalTenants}</p>
                <p className="text-xs text-gray-500 mt-2">Penghuni aktif</p>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <a
              href="/admin/rooms"
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-2">🛏️ Kelola Kamar</h3>
              <p className="text-gray-600 text-sm">Tambah, edit, atau hapus informasi kamar</p>
            </a>

            <a
              href="/admin/payments"
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-2">💰 Kelola Pembayaran</h3>
              <p className="text-gray-600 text-sm">Verifikasi dan kelola pembayaran penghuni</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
