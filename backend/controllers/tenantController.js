const Tenant = require('../models/Tenant');
const Room = require('../models/Room');
const { getMongoDb } = require('../config/mongodb');

const tenantController = {
  // Get all tenants (admin only)
  getAllTenants: async (req, res) => {
    try {
      const tenants = await Tenant.findAll();
      return res.status(200).json({
        success: true,
        data: tenants
      });
    } catch (error) {
      console.error('Error fetching tenants:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching tenants',
        error: error.message
      });
    }
  },

  // Get tenant by ID
  getTenantById: async (req, res) => {
    try {
      const { id } = req.params;
      const tenant = await Tenant.findById(id);

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: 'Tenant not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: tenant
      });
    } catch (error) {
      console.error('Error fetching tenant:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching tenant',
        error: error.message
      });
    }
  },

  // Get tenant by user ID
  getTenantByUser: async (req, res) => {
    try {
      const { userId } = req.params;
      const tenant = await Tenant.findByUserId(userId);

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: 'Tenant not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: tenant
      });
    } catch (error) {
      console.error('Error fetching tenant:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching tenant',
        error: error.message
      });
    }
  },

  // Create new tenant
  createTenant: async (req, res) => {
    try {
      const { user_id, room_id, check_in_date } = req.body;

      // Validate input
      if (!user_id || !room_id || !check_in_date) {
        return res.status(400).json({
          success: false,
          message: 'User ID, Room ID, and check-in date are required'
        });
      }

      // Check if room exists and is available
      const room = await Room.findById(room_id);
      if (!room) {
        return res.status(404).json({
          success: false,
          message: 'Room not found'
        });
      }

      if (room.status !== 'available') {
        return res.status(400).json({
          success: false,
          message: 'Room is not available'
        });
      }

      // Create tenant
      const result = await Tenant.create({
        user_id,
        room_id,
        check_in_date,
        status: 'active'
      });

      // Update room status
      await Room.update(room_id, { ...room, status: 'occupied' });

      // Log activity
      const mongoDb = getMongoDb();
      if (mongoDb) {
        await mongoDb.collection('activity_logs').insertOne({
          user_id: req.user.id,
          action: 'add_tenant',
          timestamp: new Date(),
          details: { user_id, room_id, check_in_date }
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Tenant created successfully',
        tenantId: result.insertId
      });
    } catch (error) {
      console.error('Error creating tenant:', error);
      return res.status(500).json({
        success: false,
        message: 'Error creating tenant',
        error: error.message
      });
    }
  },

  // Update tenant
  updateTenant: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const tenant = await Tenant.findById(id);
      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: 'Tenant not found'
        });
      }

      await Tenant.update(id, { status });

      // If tenant is being marked as inactive, free up the room
      if (status === 'inactive' && tenant.status === 'active') {
        const room = await Room.findById(tenant.room_id);
        if (room) {
          await Room.update(tenant.room_id, { ...room, status: 'available' });
        }
      }

      return res.status(200).json({
        success: true,
        message: 'Tenant updated successfully'
      });
    } catch (error) {
      console.error('Error updating tenant:', error);
      return res.status(500).json({
        success: false,
        message: 'Error updating tenant',
        error: error.message
      });
    }
  }
};

module.exports = tenantController;
