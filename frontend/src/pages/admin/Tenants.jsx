import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { tenantsAPI, roomsAPI } from '../../services/api';

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    user_id: '',
    room_id: '',
    check_in_date: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tenantRes, roomRes] = await Promise.all([
        tenantsAPI.getAll(),
        roomsAPI.getAll()
      ]);
      setTenants(tenantRes.data.data);
      setRooms(roomRes.data.data.filter(r => r.status === 'available'));
    } catch (err) {
      setError('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      await tenantsAPI.create(formData);
      setSuccess('Penghuni berhasil ditambahkan');
      setShowModal(false);
      setFormData({ user_id: '', room_id: '', check_in_date: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menambahkan penghuni');
    }
  };

  const columns = [
    { key: 'name', label: 'Nama', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'room_number', label: 'Kamar', sortable: true },
    { key: 'phone', label: 'HP', sortable: false },
    {
      key: 'status',
      label: 'Status',
      render: (status) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          status === 'active'
            ? 'bg-success/20 text-success'
            : 'bg-danger/20 text-danger'
        }`}>
          {status === 'active' ? 'Aktif' : 'Nonaktif'}
        </span>
      )
    }
  ];

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />

        <div className="flex-1 bg-gray-50 p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Manajemen Penghuni</h1>
            <button
              onClick={() => setShowModal(true)}
              className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
            >
              + Tambah Penghuni
            </button>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}
          {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

          <div className="bg-white rounded-lg shadow-md p-6">
            <Table
              columns={columns}
              data={tenants}
              loading={loading}
            />
          </div>
        </div>
      </div>

      <Modal
        title="Tambah Penghuni"
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ID Pengguna</label>
            <input
              type="number"
              name="user_id"
              value={formData.user_id}
              onChange={handleChange}
              placeholder="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kamar</label>
            <select
              name="room_id"
              value={formData.room_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              required
            >
              <option value="">Pilih Kamar</option>
              {rooms.map(room => (
                <option key={room.id} value={room.id}>
                  Kamar {room.room_number} - Rp {room.price.toLocaleString('id-ID')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Check-in</label>
            <input
              type="date"
              name="check_in_date"
              value={formData.check_in_date}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
