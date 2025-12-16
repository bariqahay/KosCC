import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { complaintsAPI } from '../../services/api';

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingComplaint, setEditingComplaint] = useState(null);
  const [formData, setFormData] = useState({
    status: 'pending',
    admin_response: ''
  });

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    try {
      const response = await complaintsAPI.getAll();
      setComplaints(response.data.data);
    } catch (err) {
      setError('Gagal memuat komplain');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (complaint) => {
    setEditingComplaint(complaint);
    setFormData({
      status: complaint.status,
      admin_response: complaint.admin_response || ''
    });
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
      await complaintsAPI.update(editingComplaint._id, formData);
      setSuccess('Komplain berhasil diperbarui');
      loadComplaints();
      setShowModal(false);
    } catch (err) {
      setError('Gagal memperbarui komplain');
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
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />

        <div className="flex-1 bg-gray-50 p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Manajemen Komplain</h1>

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
                    <div className="bg-blue-50 p-4 rounded-lg mb-4 border-l-4 border-primary">
                      <p className="text-sm font-semibold text-primary mb-1">Tanggapan Admin:</p>
                      <p className="text-sm text-gray-700">{complaint.admin_response}</p>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span>{new Date(complaint.created_at).toLocaleDateString('id-ID')}</span>
                    <button
                      onClick={() => openModal(complaint)}
                      className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-600"
                    >
                      Perbarui Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        title="Perbarui Status Komplain"
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
            >
              <option value="pending">Tertunda</option>
              <option value="in_progress">Sedang Diproses</option>
              <option value="resolved">Selesai</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggapan Admin</label>
            <textarea
              name="admin_response"
              value={formData.admin_response}
              onChange={handleChange}
              placeholder="Tuliskan tanggapan atau update untuk penghuni..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              rows="4"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
