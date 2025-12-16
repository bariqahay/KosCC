const express = require('express');
const roomController = require('../controllers/roomController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', roomController.getAllRooms);
router.get('/:id', roomController.getRoomById);

// Admin routes
router.post('/', verifyToken, verifyAdmin, roomController.createRoom);
router.put('/:id', verifyToken, verifyAdmin, roomController.updateRoom);
router.delete('/:id', verifyToken, verifyAdmin, roomController.deleteRoom);
router.get('/stats/overview', verifyToken, verifyAdmin, roomController.getRoomStats);

module.exports = router;
