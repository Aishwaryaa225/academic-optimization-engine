const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getRiskReport, getStudentRisk, getCourseRisk } = require('../controllers/riskController');

// Full risk report — admin/faculty only
router.get('/', protect, authorize('admin', 'faculty'), getRiskReport);

// Student's own risk — student can see their own
router.get('/student/:studentId', protect, getStudentRisk);

// Course risk — admin/faculty only
router.get('/course/:courseId', protect, authorize('admin', 'faculty'), getCourseRisk);

module.exports = router;
