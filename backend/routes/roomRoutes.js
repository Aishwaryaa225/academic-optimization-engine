const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { protect } = require('../middleware/auth');

// Get all rooms
router.get('/', protect, roomController.getRooms);

// Get room by ID
router.get('/:id', protect, roomController.getRoom);

// Create new room
router.post('/', protect, roomController.createRoom);

// Update room
router.put('/:id', protect, roomController.updateRoom);

// Delete room
router.delete('/:id', protect, roomController.deleteRoom);

// Get room schedule
router.get('/:id/schedule', protect, roomController.getRoomSchedule);

module.exports = router;
