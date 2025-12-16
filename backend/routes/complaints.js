const express = require('express');
const complaintController = require('../controllers/complaintController');
const { verifyToken, verifyAdmin, verifyTenant } = require('../middleware/auth');

const router = express.Router();

// Get routes
router.get('/', verifyToken, complaintController.getAllComplaints);
router.get('/:id', verifyToken, complaintController.getComplaintById);
router.get('/tenant/:tenantId', verifyToken, complaintController.getComplaintsByTenant);

// Create/Update routes
router.post('/', verifyToken, verifyTenant, complaintController.createComplaint);
router.put('/:id', verifyToken, verifyAdmin, complaintController.updateComplaintStatus);

module.exports = router;
