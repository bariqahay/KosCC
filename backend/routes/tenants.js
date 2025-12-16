const express = require('express');
const tenantController = require('../controllers/tenantController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// Admin routes
router.get('/', verifyToken, verifyAdmin, tenantController.getAllTenants);
router.post('/', verifyToken, verifyAdmin, tenantController.createTenant);
router.get('/:id', verifyToken, tenantController.getTenantById);
router.put('/:id', verifyToken, verifyAdmin, tenantController.updateTenant);

// Tenant routes
router.get('/user/:userId', verifyToken, tenantController.getTenantByUser);

module.exports = router;
