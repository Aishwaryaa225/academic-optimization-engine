const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getAuditLog, getAuditStats, clearAuditLog } = require('../controllers/auditController');

// All audit routes — admin only
router.get('/', protect, authorize('admin'), getAuditLog);
router.get('/stats', protect, authorize('admin'), getAuditStats);
router.delete('/', protect, authorize('admin'), clearAuditLog);

module.exports = router;
