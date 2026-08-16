const express = require('express');
const router = express.Router();
const facultyController = require('../controllers/facultyController');
const { protect } = require('../middleware/auth');

// Get all faculty
router.get('/', protect, facultyController.getAllFaculty);

// Get faculty by ID
router.get('/:id', protect, facultyController.getFacultyById);

// Create new faculty
router.post('/', protect, facultyController.createFaculty);

// Update faculty
router.put('/:id', protect, facultyController.updateFaculty);

// Delete faculty
router.delete('/:id', protect, facultyController.deleteFaculty);

module.exports = router;
