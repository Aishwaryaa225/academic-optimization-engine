const User = require('../models/UserSQLite');

// @desc   Get all faculty
// @route  GET /api/faculty
const getAllFaculty = async (req, res) => {
  try {
    const faculty = await User.findByRole('faculty');
    res.json({ success: true, count: faculty.length, data: faculty });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get faculty by ID
// @route  GET /api/faculty/:id
const getFacultyById = async (req, res) => {
  try {
    const faculty = await User.findById(req.params.id);
    if (!faculty || faculty.role !== 'faculty')
      return res.status(404).json({ success: false, message: 'Faculty not found' });
    res.json({ success: true, data: faculty });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Create new faculty
// @route  POST /api/faculty
const createFaculty = async (req, res) => {
  try {
    const { name, email, password, department } = req.body;
    const existing = await User.findByEmail(email);
    if (existing)
      return res.status(400).json({ success: false, message: 'Faculty with this email already exists' });

    const faculty = await User.create({ name, email, password, role: 'faculty', department });
    res.status(201).json({ success: true, data: faculty });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Update faculty
// @route  PUT /api/faculty/:id
const updateFaculty = async (req, res) => {
  try {
    const faculty = await User.findById(req.params.id);
    if (!faculty || faculty.role !== 'faculty')
      return res.status(404).json({ success: false, message: 'Faculty not found' });
    const updated = await User.update(req.params.id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Delete faculty
// @route  DELETE /api/faculty/:id
const deleteFaculty = async (req, res) => {
  try {
    const faculty = await User.findById(req.params.id);
    if (!faculty || faculty.role !== 'faculty')
      return res.status(404).json({ success: false, message: 'Faculty not found' });
    await User.delete(req.params.id);
    res.json({ success: true, message: 'Faculty deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllFaculty, getFacultyById, createFaculty, updateFaculty, deleteFaculty };
