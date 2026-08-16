const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { protect } = require('../middleware/auth');

// Get all schedules
router.get('/', protect, scheduleController.getAllSchedules);

// Get schedule by ID
router.get('/:id', protect, scheduleController.getScheduleById);

// Create new schedule
router.post('/', protect, scheduleController.createSchedule);

// Update schedule
router.put('/:id', protect, scheduleController.updateSchedule);

// Delete schedule
router.delete('/:id', protect, scheduleController.deleteSchedule);

// Get schedules by faculty
router.get('/faculty/:facultyId', protect, scheduleController.getFacultySchedules);

// Get schedules by student
router.get('/student/:studentId', protect, scheduleController.getStudentSchedules);

module.exports = router;
