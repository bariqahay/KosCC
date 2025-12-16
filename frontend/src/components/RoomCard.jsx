import React from 'react';

export default function RoomCard({ room, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
      <div className="aspect-video bg-gray-200 flex items-center justify-center text-4xl">
        {room.image_url ? (
          <img src={room.image_url} alt={room.room_number} className="w-full h-full object-cover" />
        ) : (
          '🛏️'
        )}
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-800">Kamar {room.room_number}</h3>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            room.status === 'available'
              ? 'bg-success/20 text-success'
              : 'bg-danger/20 text-danger'
          }`}>
            {room.status === 'available' ? 'Tersedia' : 'Terisi'}
          </span>
        </div>

        <p className="text-sm text-gray-600 mb-2">Tipe: <span className="font-semibold capitalize">{room.type}</span></p>
        <p className="text-lg font-bold text-primary mb-3">Rp {room.price.toLocaleString('id-ID')}</p>

        <p className="text-sm text-gray-600 mb-4">
          Fasilitas: {room.facilities || 'Tidak ada info'}
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => onEdit(room)}
            className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-blue-600 transition text-sm"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(room.id)}
            className="flex-1 bg-danger text-white py-2 rounded-lg hover:bg-red-600 transition text-sm"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
