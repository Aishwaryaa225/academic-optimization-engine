const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');

// Get attendance records
router.get('/', protect, attendanceController.getAttendance);

// Mark attendance
router.post('/mark', protect, attendanceController.markAttendance);

// Get attendance by student
router.get('/student/:studentId', protect, attendanceController.getStudentAttendance);

// Get attendance by course
router.get('/course/:courseId', protect, attendanceController.getCourseAttendance);

module.exports = router;
