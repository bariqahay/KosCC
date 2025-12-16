const Payment = require('../models/Payment');
const Tenant = require('../models/Tenant');
const { getMongoDb } = require('../config/mongodb');

const paymentController = {
  // Get all payments
  getAllPayments: async (req, res) => {
    try {
      const payments = await Payment.findAll();
      return res.status(200).json({
        success: true,
        data: payments
      });
    } catch (error) {
      console.error('Error fetching payments:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching payments',
        error: error.message
      });
    }
  },

  // Get payment by ID
  getPaymentById: async (req, res) => {
    try {
      const { id } = req.params;
      const payment = await Payment.findById(id);

      if (!payment) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: payment
      });
    } catch (error) {
      console.error('Error fetching payment:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching payment',
        error: error.message
      });
    }
  },

  // Get payments by tenant
  getPaymentsByTenant: async (req, res) => {
    try {
      const { tenantId } = req.params;
      const payments = await Payment.findByTenant(tenantId);

      return res.status(200).json({
        success: true,
        data: payments
      });
    } catch (error) {
      console.error('Error fetching payments:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching payments',
        error: error.message
      });
    }
  },

  // Create new payment
  createPayment: async (req, res) => {
    try {
      const { tenant_id, amount, due_date } = req.body;

      // Validate input
      if (!tenant_id || !amount || !due_date) {
        return res.status(400).json({
          success: false,
          message: 'Tenant ID, amount, and due date are required'
        });
      }

      // Check if tenant exists
      const tenant = await Tenant.findById(tenant_id);
      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: 'Tenant not found'
        });
      }

      const result = await Payment.create({
        tenant_id,
        amount,
        due_date,
        status: 'pending'
      });

      // Log activity
      const mongoDb = getMongoDb();
      if (mongoDb) {
        await mongoDb.collection('activity_logs').insertOne({
          user_id: req.user.id,
          action: 'create_payment',
          timestamp: new Date(),
          details: { tenant_id, amount, due_date }
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Payment created successfully',
        paymentId: result.insertId
      });
    } catch (error) {
      console.error('Error creating payment:', error);
      return res.status(500).json({
        success: false,
        message: 'Error creating payment',
        error: error.message
      });
    }
  },

  // Update payment with proof
  submitPaymentProof: async (req, res) => {
    try {
      const { id } = req.params;
      const { proof_image_url } = req.body;

      const payment = await Payment.findById(id);
      if (!payment) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }

      await Payment.update(id, {
        status: payment.status,
        proof_image_url: proof_image_url || null
      });

      return res.status(200).json({
        success: true,
        message: 'Payment proof submitted successfully'
      });
    } catch (error) {
      console.error('Error submitting payment proof:', error);
      return res.status(500).json({
        success: false,
        message: 'Error submitting payment proof',
        error: error.message
      });
    }
  },

  // Confirm payment (admin)
  confirmPayment: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['paid', 'pending', 'overdue'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid payment status'
        });
      }

      const payment = await Payment.findById(id);
      if (!payment) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }

      await Payment.update(id, {
        status,
        proof_image_url: payment.proof_image_url,
        payment_date: status === 'paid' ? new Date() : null
      });

      // Log activity
      const mongoDb = getMongoDb();
      if (mongoDb) {
        await mongoDb.collection('activity_logs').insertOne({
          user_id: req.user.id,
          action: 'confirm_payment',
          timestamp: new Date(),
          details: { payment_id: id, status }
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Payment confirmed successfully'
      });
    } catch (error) {
      console.error('Error confirming payment:', error);
      return res.status(500).json({
        success: false,
        message: 'Error confirming payment',
        error: error.message
      });
    }
  },

  // Get payment statistics
  getPaymentStats: async (req, res) => {
    try {
      const totalRevenue = await Payment.getTotalRevenue();
      const pendingCount = await Payment.getPendingPaymentsCount();
      const allPayments = await Payment.findAll();
      
      const paidCount = allPayments.filter(p => p.status === 'paid').length;
      const overdueCount = allPayments.filter(p => p.status === 'overdue').length;

      return res.status(200).json({
        success: true,
        data: {
          totalRevenue,
          pendingCount,
          paidCount,
          overdueCount
        }
      });
    } catch (error) {
      console.error('Error fetching payment stats:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching payment stats',
        error: error.message
      });
    }
  }
};

module.exports = paymentController;
