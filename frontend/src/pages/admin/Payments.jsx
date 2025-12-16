import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { paymentsAPI, tenantsAPI } from '../../services/api';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [formData, setFormData] = useState({
    tenant_id: '',
    amount: '',
    due_date: '',
    status: 'pending'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [paymentRes, tenantRes] = await Promise.all([
        paymentsAPI.getAll(),
        tenantsAPI.getAll()
      ]);
      setPayments(paymentRes.data.data);
      setTenants(tenantRes.data.data);
    } catch (err) {
      setError('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (payment = null) => {
    if (payment) {
      setEditingPayment(payment);
      setFormData({
        tenant_id: payment.tenant_id,
        amount: payment.amount,
        due_date: payment.due_date,
        status: payment.status
      });
    } else {
      setEditingPayment(null);
      setFormData({
        tenant_id: '',
        amount: '',
        due_date: '',
        status: 'pending'
      });
    }
    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      if (editingPayment) {
        await paymentsAPI.confirm(editingPayment.id, { status: formData.status });
        setSuccess('Pembayaran berhasil diperbarui');
      } else {
        await paymentsAPI.create({
          ...formData,
          amount: parseInt(formData.amount)
        });
        setSuccess('Pembayaran berhasil dibuat');
      }
      loadData();
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan pembayaran');
    }
  };

  const statusBadge = (status) => {
    const colors = {
      pending: 'bg-warning/20 text-warning',
      paid: 'bg-success/20 text-success',
      overdue: 'bg-danger/20 text-danger'
    };
    const labels = {
      pending: 'Tertunda',
      paid: 'Lunas',
      overdue: 'Jatuh Tempo'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const columns = [
    { key: 'tenant_name', label: 'Penghuni', sortable: true },
    { key: 'room_number', label: 'Kamar', sortable: true },
    { key: 'amount', label: 'Jumlah', render: (val) => `Rp ${val.toLocaleString('id-ID')}` },
    { key: 'due_date', label: 'Jatuh Tempo', sortable: true },
    { key: 'status', label: 'Status', render: statusBadge }
  ];

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />

        <div className="flex-1 bg-gray-50 p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Manajemen Pembayaran</h1>
            <button
              onClick={() => openModal()}
              className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
            >
              + Buat Pembayaran
            </button>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}
          {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

          <div className="bg-white rounded-lg shadow-md p-6">
            <Table
              columns={columns}
              data={payments}
              onEdit={openModal}
              loading={loading}
            />
          </div>
        </div>
      </div>

      <Modal
        title={editingPayment ? 'Verifikasi Pembayaran' : 'Buat Pembayaran'}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      >
        <div className="space-y-4">
          {!editingPayment && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Penghuni</label>
                <select
                  name="tenant_id"
                  value={formData.tenant_id}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                  required
                >
                  <option value="">Pilih Penghuni</option>
                  {tenants.map(tenant => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.name} - Kamar {tenant.room_number}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah (Rp)</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="1000000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jatuh Tempo</label>
                <input
                  type="date"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                  required
                />
              </div>
            </>
          )}

          {editingPayment && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              >
                <option value="pending">Tertunda</option>
                <option value="paid">Lunas</option>
                <option value="overdue">Jatuh Tempo</option>
              </select>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
