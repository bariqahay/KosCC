const { getMongoDb } = require('../config/mongodb');

const complaintController = {
  // Get all complaints
  getAllComplaints: async (req, res) => {
    try {
      const mongoDb = getMongoDb();
      const complaints = await mongoDb
        .collection('complaints')
        .find({})
        .sort({ created_at: -1 })
        .toArray();

      return res.status(200).json({
        success: true,
        data: complaints
      });
    } catch (error) {
      console.error('Error fetching complaints:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching complaints',
        error: error.message
      });
    }
  },

  // Get complaints by tenant
  getComplaintsByTenant: async (req, res) => {
    try {
      const { tenantId } = req.params;
      const mongoDb = getMongoDb();

      const complaints = await mongoDb
        .collection('complaints')
        .find({ tenant_id: parseInt(tenantId) })
        .sort({ created_at: -1 })
        .toArray();

      return res.status(200).json({
        success: true,
        data: complaints
      });
    } catch (error) {
      console.error('Error fetching complaints:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching complaints',
        error: error.message
      });
    }
  },

  // Get complaint by ID
  getComplaintById: async (req, res) => {
    try {
      const { id } = req.params;
      const mongoDb = getMongoDb();
      const ObjectId = require('mongodb').ObjectId;

      const complaint = await mongoDb
        .collection('complaints')
        .findOne({ _id: new ObjectId(id) });

      if (!complaint) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: complaint
      });
    } catch (error) {
      console.error('Error fetching complaint:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching complaint',
        error: error.message
      });
    }
  },

  // Create complaint
  createComplaint: async (req, res) => {
    try {
      const { tenant_id, room_number, title, description } = req.body;

      // Validate input
      if (!tenant_id || !title || !description) {
        return res.status(400).json({
          success: false,
          message: 'Tenant ID, title, and description are required'
        });
      }

      const mongoDb = getMongoDb();
      const result = await mongoDb.collection('complaints').insertOne({
        tenant_id: parseInt(tenant_id),
        room_number: room_number || '',
        title,
        description,
        status: 'pending',
        created_at: new Date(),
        updated_at: new Date(),
        admin_response: null
      });

      // Log activity
      await mongoDb.collection('activity_logs').insertOne({
        user_id: req.user.id,
        action: 'create_complaint',
        timestamp: new Date(),
        details: { tenant_id, title }
      });

      return res.status(201).json({
        success: true,
        message: 'Complaint created successfully',
        complaintId: result.insertedId
      });
    } catch (error) {
      console.error('Error creating complaint:', error);
      return res.status(500).json({
        success: false,
        message: 'Error creating complaint',
        error: error.message
      });
    }
  },

  // Update complaint status
  updateComplaintStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status, admin_response } = req.body;

      if (!['pending', 'in_progress', 'resolved'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid complaint status'
        });
      }

      const mongoDb = getMongoDb();
      const ObjectId = require('mongodb').ObjectId;

      const result = await mongoDb.collection('complaints').findOneAndUpdate(
        { _id: new ObjectId(id) },
        {
          $set: {
            status,
            updated_at: new Date(),
            admin_response: admin_response || null
          }
        },
        { returnDocument: 'after' }
      );

      if (!result.value) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found'
        });
      }

      // Log activity
      await mongoDb.collection('activity_logs').insertOne({
        user_id: req.user.id,
        action: 'update_complaint_status',
        timestamp: new Date(),
        details: { complaint_id: id, status }
      });

      return res.status(200).json({
        success: true,
        message: 'Complaint updated successfully',
        data: result.value
      });
    } catch (error) {
      console.error('Error updating complaint:', error);
      return res.status(500).json({
        success: false,
        message: 'Error updating complaint',
        error: error.message
      });
    }
  }
};

module.exports = complaintController;
