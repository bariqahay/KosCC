import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import RoomCard from '../../components/RoomCard';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { roomsAPI } from '../../services/api';

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    room_number: '',
    type: 'single',
    price: '',
    facilities: '',
    image_url: ''
  });

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      const response = await roomsAPI.getAll();
      setRooms(response.data.data);
    } catch (err) {
      setError('Gagal memuat data kamar');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (room = null) => {
    if (room) {
      setEditingRoom(room);
      setFormData({
        room_number: room.room_number,
        type: room.type,
        price: room.price,
        facilities: room.facilities,
        image_url: room.image_url || ''
      });
    } else {
      setEditingRoom(null);
      setFormData({
        room_number: '',
        type: 'single',
        price: '',
        facilities: '',
        image_url: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRoom(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    try {
      const data = {
        ...formData,
        price: parseInt(formData.price)
      };

      if (editingRoom) {
        await roomsAPI.update(editingRoom.id, data);
        setSuccess('Kamar berhasil diperbarui');
      } else {
        await roomsAPI.create(data);
        setSuccess('Kamar berhasil ditambahkan');
      }

      loadRooms();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan kamar');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus kamar ini?')) return;

    try {
      await roomsAPI.delete(id);
      setSuccess('Kamar berhasil dihapus');
      loadRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus kamar');
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />

        <div className="flex-1 bg-gray-50 p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Manajemen Kamar</h1>
            <button
              onClick={() => openModal()}
              className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
            >
              + Tambah Kamar
            </button>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}
          {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

          {loading ? (
            <div className="text-center py-12">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map(room => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onEdit={openModal}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        title={editingRoom ? 'Edit Kamar' : 'Tambah Kamar'}
        isOpen={showModal}
        onClose={closeModal}
        onSubmit={handleSubmit}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Kamar</label>
            <input
              type="text"
              name="room_number"
              value={formData.room_number}
              onChange={handleChange}
              placeholder="101"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipe</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
            >
              <option value="single">Single</option>
              <option value="double">Double</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Harga/Bulan (Rp)</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="1000000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fasilitas</label>
            <textarea
              name="facilities"
              value={formData.facilities}
              onChange={handleChange}
              placeholder="AC, WiFi, Kamar Mandi Dalam"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
              rows="3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL Foto</label>
            <input
              type="text"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
