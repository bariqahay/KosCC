const express = require('express');
const paymentController = require('../controllers/paymentController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// Get routes
router.get('/', verifyToken, paymentController.getAllPayments);
router.get('/tenant/:tenantId', verifyToken, paymentController.getPaymentsByTenant);
router.get('/stats/overview', verifyToken, verifyAdmin, paymentController.getPaymentStats);
router.get('/:id', verifyToken, paymentController.getPaymentById);

// Create/Update routes
router.post('/', verifyToken, verifyAdmin, paymentController.createPayment);
router.put('/:id/submit-proof', verifyToken, paymentController.submitPaymentProof);
router.put('/:id/confirm', verifyToken, verifyAdmin, paymentController.confirmPayment);

module.exports = router;
