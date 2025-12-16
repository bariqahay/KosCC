import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import Alert from '../../components/Alert';
import { tenantsAPI, paymentsAPI, complaintsAPI } from '../../services/api';
import { getUser } from '../../utils/auth';

export default function TenantDashboard() {
  const user = getUser();
  const [tenant, setTenant] = useState(null);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const tenantRes = await tenantsAPI.getByUser(user.id);
      setTenant(tenantRes.data.data);

      if (tenantRes.data.data) {
        const [paymentsRes, complaintsRes] = await Promise.all([
          paymentsAPI.getByTenant(tenantRes.data.data.id),
          complaintsAPI.getByTenant(tenantRes.data.data.id)
        ]);

        setPayments(paymentsRes.data.data);
        setComplaints(complaintsRes.data.data);
      }
    } catch (err) {
      setError('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { label: 'Dashboard', path: '/tenant/dashboard', icon: '📊' },
    { label: 'Pembayaran', path: '/tenant/payments', icon: '💰' },
    { label: 'Komplain', path: '/tenant/complaints', icon: '🔧' }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex-1 bg-gray-50">
        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 bg-white shadow-lg">
            <div className="p-6">
              <h2 className="text-lg font-bold text-gray-800">Menu Penghuni</h2>
            </div>
            <nav className="mt-4">
              {menuItems.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  className="block px-6 py-3 text-gray-700 hover:bg-gray-100 transition border-l-4 border-transparent hover:border-primary"
                >
                  <span className="mr-3">{item.icon}</span>
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard Penghuni</h1>

            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            {loading ? (
              <div className="text-center py-12">Loading...</div>
            ) : (
              <>
                {tenant && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Room Info */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                      <h3 className="text-lg font-bold text-gray-800 mb-4">Informasi Kamar</h3>
                      <div className="space-y-2 text-gray-700">
                        <p><strong>Kamar:</strong> {tenant.room_number}</p>
                        <p><strong>Tipe:</strong> {tenant.type.charAt(0).toUpperCase() + tenant.type.slice(1)}</p>
                        <p><strong>Harga:</strong> Rp {tenant.price.toLocaleString('id-ID')}/bulan</p>
                        <p><strong>Tanggal Masuk:</strong> {new Date(tenant.check_in_date).toLocaleDateString('id-ID')}</p>
                        <p><strong>Status:</strong> <span className="text-success font-semibold">Aktif</span></p>
                      </div>
                    </div>

                    {/* Payment Status */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                      <h3 className="text-lg font-bold text-gray-800 mb-4">Status Pembayaran Terakhir</h3>
                      {payments.length > 0 ? (
                        <div className="space-y-2 text-gray-700">
                          <p><strong>Jumlah:</strong> Rp {payments[0].amount.toLocaleString('id-ID')}</p>
                          <p><strong>Jatuh Tempo:</strong> {new Date(payments[0].due_date).toLocaleDateString('id-ID')}</p>
                          <p>
                            <strong>Status:</strong> 
                            <span className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold ${
                              payments[0].status === 'paid'
                                ? 'bg-success/20 text-success'
                                : payments[0].status === 'overdue'
                                ? 'bg-danger/20 text-danger'
                                : 'bg-warning/20 text-warning'
                            }`}>
                              {payments[0].status === 'paid' ? 'Lunas' : payments[0].status === 'overdue' ? 'Jatuh Tempo' : 'Tertunda'}
                            </span>
                          </p>
                        </div>
                      ) : (
                        <p className="text-gray-500">Tidak ada data pembayaran</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Complaints Summary */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Ringkasan Komplain</h3>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-warning">{complaints.filter(c => c.status === 'pending').length}</p>
                      <p className="text-sm text-gray-600">Tertunda</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-primary">{complaints.filter(c => c.status === 'in_progress').length}</p>
                      <p className="text-sm text-gray-600">Diproses</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-success">{complaints.filter(c => c.status === 'resolved').length}</p>
                      <p className="text-sm text-gray-600">Selesai</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
