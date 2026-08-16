const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { findSubstitutes, getWorkload, assignSubstitute } = require('../controllers/substituteController');

// Find substitutes — admin/faculty only
router.post('/find', protect, authorize('admin', 'faculty'), findSubstitutes);

// Assign a substitute — admin/faculty only
router.post('/assign', protect, authorize('admin', 'faculty'), assignSubstitute);

// Faculty workload — admin/faculty only
router.get('/workload', protect, authorize('admin', 'faculty'), getWorkload);

module.exports = router;
