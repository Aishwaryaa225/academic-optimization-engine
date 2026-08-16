const User = require('../models/UserSQLite');
const Attendance = require('../models/AttendanceSQLite');
const Course = require('../models/CourseSQLite');
const EnrollmentService = require('../services/enrollmentService');

// @desc   Get all students
// @route  GET /api/students
exports.getStudents = async (req, res) => {
  try {
    const students = await User.findByRole('student');
    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get single student
// @route  GET /api/students/:id
exports.getStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student')
      return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Create new student
// @route  POST /api/students
exports.createStudent = async (req, res) => {
  try {
    const { name, email, password, roll_number, department, semester } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });

    const existing = await User.findByEmail(email);
    if (existing)
      return res.status(400).json({ success: false, message: 'Student with this email already exists' });

    const student = await User.create({ name, email, password, role: 'student', roll_number, department, semester });

    // Auto-enroll in courses and send welcome notification (same as self-registration)
    setImmediate(() => {
      EnrollmentService.enrollNewStudent(student.id, department, semester).catch(e =>
        console.error('Admin-create enrollment error:', e.message)
      );
    });

    res.status(201).json({ success: true, data: student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Update student
// @route  PUT /api/students/:id
exports.updateStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student')
      return res.status(404).json({ success: false, message: 'Student not found' });
    const updated = await User.update(req.params.id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Delete student
// @route  DELETE /api/students/:id
exports.deleteStudent = async (req, res) => {
  try {
    await User.delete(req.params.id);
    res.json({ success: true, message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get student attendance
// @route  GET /api/students/:id/attendance
exports.getStudentAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByStudent(req.params.id);
    res.json({ success: true, count: attendance.length, data: attendance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get student courses
// @route  GET /api/students/:id/courses
exports.getStudentCourses = async (req, res) => {
  try {
    const courses = await Course.findAll();
    res.json({ success: true, count: courses.length, data: courses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
