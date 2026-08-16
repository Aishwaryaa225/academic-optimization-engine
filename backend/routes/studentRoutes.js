const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentAttendance,
  getStudentCourses
} = require('../controllers/studentController');

// GET /api/students
router.get('/', protect, authorize('admin', 'faculty'), getStudents);

// GET /api/students/:id
router.get('/:id', protect, getStudent);

// POST /api/students
router.post('/', protect, authorize('admin', 'faculty'), createStudent);

// PUT /api/students/:id
router.put('/:id', protect, authorize('admin', 'faculty'), updateStudent);

// DELETE /api/students/:id
router.delete('/:id', protect, authorize('admin', 'faculty'), deleteStudent);

// GET /api/students/:id/attendance
router.get('/:id/attendance', protect, authorize('admin', 'faculty'), getStudentAttendance);

// GET /api/students/:id/courses
router.get('/:id/courses', protect, getStudentCourses);

module.exports = router;
