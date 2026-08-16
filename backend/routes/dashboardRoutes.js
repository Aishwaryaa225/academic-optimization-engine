const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

// Get dashboard statistics (protected route)
router.get('/stats', protect, dashboardController.getStats);

module.exports = router;
