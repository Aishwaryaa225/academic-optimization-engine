const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { generate, save, load, checkConflict, setCancelled } = require('../controllers/timetableController');

// Load saved timetable — all authenticated users
router.get('/', protect, load);

// Generate new timetable — admin/faculty only
router.post('/generate', protect, authorize('admin', 'faculty'), generate);

// Save timetable — admin/faculty only
router.post('/save', protect, authorize('admin', 'faculty'), save);

// Cancel or restore a timetable entry — admin/faculty only
router.patch('/:id/cancel', protect, authorize('admin', 'faculty'), setCancelled);

// Check conflict — admin/faculty only
router.post('/check-conflict', protect, authorize('admin', 'faculty'), checkConflict);

module.exports = router;
