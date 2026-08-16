const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');

// Get all courses
router.get('/', protect, courseController.getCourses);

// Get course by ID
router.get('/:id', protect, courseController.getCourse);

// Create new course - only admin and faculty
router.post('/', protect, authorize('admin', 'faculty'), courseController.createCourse);

// Update course - only admin and faculty
router.put('/:id', protect, authorize('admin', 'faculty'), courseController.updateCourse);

// Delete course - only admin and faculty
router.delete('/:id', protect, authorize('admin', 'faculty'), courseController.deleteCourse);

module.exports = router;
