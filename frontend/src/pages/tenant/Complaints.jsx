import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { complaintsAPI, tenantsAPI } from '../../services/api';
import { getUser } from '../../utils/auth';

export default function TenantComplaints() {
  const user = getUser();
  const [complaints, setComplaints] = useState([]);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const tenantRes = await tenantsAPI.getByUser(user.id);
      setTenant(tenantRes.data.data);

      if (tenantRes.data.data) {
        const complaintsRes = await complaintsAPI.getByTenant(tenantRes.data.data.id);
        setComplaints(complaintsRes.data.data);
      }
    } catch (err) {
      setError('Gagal memuat data komplain');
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
      if (!tenant) {
        setError('Data penghuni tidak ditemukan');
        return;
      }

      await complaintsAPI.create({
        tenant_id: tenant.id,
        room_number: tenant.room_number,
        ...formData
      });

      setSuccess('Komplain berhasil dikirim');
      setFormData({ title: '', description: '' });
      setShowModal(false);
      loadData();
    } catch (err) {
      setError('Gagal mengirim komplain');
    }
  };

  const statusColors = {
    pending: 'bg-warning/20 text-warning',
    in_progress: 'bg-primary/20 text-primary',
    resolved: 'bg-success/20 text-success'
  };

  const statusLabels = {
    pending: 'Tertunda',
    in_progress: 'Sedang Diproses',
    resolved: 'Selesai'
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex-1 bg-gray-50 p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Komplain</h1>
          <button
            onClick={() => setShowModal(true)}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            + Ajukan Komplain
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="space-y-4">
            {complaints.map(complaint => (
              <div key={complaint._id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800">{complaint.title}</h3>
                    <p className="text-sm text-gray-600">Kamar {complaint.room_number}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[complaint.status]}`}>
                    {statusLabels[complaint.status]}
                  </span>
                </div>

                <p className="text-gray-700 mb-4">{complaint.description}</p>

                {complaint.admin_response && (
                  <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-primary">
                    <p className="text-sm font-semibold text-primary mb-1">Tanggapan Admin:</p>
                    <p className="text-sm text-gray-700">{complaint.admin_response}</p>
                  </div>
                )}

                <p className="text-sm text-gray-500 mt-4">
                  {new Date(complaint.created_at).toLocaleDateString('id-ID')} •{' '}
                  {new Date(complaint.updated_at).toLocaleDateString('id-ID')}
                </p>
              </div>
            ))}

            {complaints.length === 0 && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center text-gray-500">
                <p>Tidak ada komplain</p>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal
        title="Ajukan Komplain"
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul Komplain</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Contoh: AC Rusak"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tuliskan detail komplain Anda..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              rows="4"
              required
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
