const Room = require('../models/Room');
const Tenant = require('../models/Tenant');
const { getMongoDb } = require('../config/mongodb');

const roomController = {
  // Get all rooms
  getAllRooms: async (req, res) => {
    try {
      const rooms = await Room.findAll();
      return res.status(200).json({
        success: true,
        data: rooms
      });
    } catch (error) {
      console.error('Error fetching rooms:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching rooms',
        error: error.message
      });
    }
  },

  // Get room by ID
  getRoomById: async (req, res) => {
    try {
      const { id } = req.params;
      const room = await Room.findById(id);

      if (!room) {
        return res.status(404).json({
          success: false,
          message: 'Room not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: room
      });
    } catch (error) {
      console.error('Error fetching room:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching room',
        error: error.message
      });
    }
  },

  // Create new room
  createRoom: async (req, res) => {
    try {
      const { room_number, type, price, facilities, image_url } = req.body;

      // Validate input
      if (!room_number || !type || !price) {
        return res.status(400).json({
          success: false,
          message: 'Room number, type, and price are required'
        });
      }

      const result = await Room.create({
        room_number,
        type,
        price,
        facilities: facilities || '',
        status: 'available',
        image_url: image_url || null
      });

      // Log activity
      const mongoDb = getMongoDb();
      if (mongoDb) {
        await mongoDb.collection('activity_logs').insertOne({
          user_id: req.user.id,
          action: 'add_room',
          timestamp: new Date(),
          details: { room_number, type, price }
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Room created successfully',
        roomId: result.insertId
      });
    } catch (error) {
      console.error('Error creating room:', error);
      return res.status(500).json({
        success: false,
        message: 'Error creating room',
        error: error.message
      });
    }
  },

  // Update room
  updateRoom: async (req, res) => {
    try {
      const { id } = req.params;
      const { room_number, type, price, facilities, status, image_url } = req.body;

      const room = await Room.findById(id);
      if (!room) {
        return res.status(404).json({
          success: false,
          message: 'Room not found'
        });
      }

      await Room.update(id, {
        room_number: room_number || room.room_number,
        type: type || room.type,
        price: price || room.price,
        facilities: facilities || room.facilities,
        status: status || room.status,
        image_url: image_url || room.image_url
      });

      return res.status(200).json({
        success: true,
        message: 'Room updated successfully'
      });
    } catch (error) {
      console.error('Error updating room:', error);
      return res.status(500).json({
        success: false,
        message: 'Error updating room',
        error: error.message
      });
    }
  },

  // Delete room
  deleteRoom: async (req, res) => {
    try {
      const { id } = req.params;

      const room = await Room.findById(id);
      if (!room) {
        return res.status(404).json({
          success: false,
          message: 'Room not found'
        });
      }

      // Check if room has tenants
      const tenants = await Tenant.findAll();
      const roomHasTenant = tenants.some(t => t.room_id === id && t.status === 'active');

      if (roomHasTenant) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete room with active tenants'
        });
      }

      await Room.delete(id);

      return res.status(200).json({
        success: true,
        message: 'Room deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting room:', error);
      return res.status(500).json({
        success: false,
        message: 'Error deleting room',
        error: error.message
      });
    }
  },

  // Get room statistics
  getRoomStats: async (req, res) => {
    try {
      const allRooms = await Room.findAll();
      const available = await Room.findByStatus('available');
      const occupied = await Room.findByStatus('occupied');

      return res.status(200).json({
        success: true,
        data: {
          total: allRooms.length,
          available: available.length,
          occupied: occupied.length
        }
      });
    } catch (error) {
      console.error('Error fetching room stats:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching room stats',
        error: error.message
      });
    }
  }
};

module.exports = roomController;
