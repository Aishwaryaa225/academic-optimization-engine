const Course = require('../models/CourseSQLite');
const { getAllQuery, runQuery } = require('../config/sqlite');

// ── Helper: notify all students enrolled in a course ─────────────────────────
const notifyEnrolled = async (courseId, title, message, type = 'info', priority = 'medium') => {
  try {
    const enrolled = await getAllQuery(
      'SELECT DISTINCT student_id FROM attendance WHERE course_id = ?',
      [courseId]
    );
    for (const { student_id } of enrolled) {
      await runQuery(
        `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
         VALUES (?, ?, ?, ?, NULL, ?)`,
        [title, message, type, priority, student_id]
      );
    }
    return enrolled.length;
  } catch (e) {
    console.error('Course notification error:', e.message);
    return 0;
  }
};

// @desc   Get all courses
// @route  GET /api/courses
exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.findAll();
    res.json({ success: true, count: courses.length, data: courses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get single course
// @route  GET /api/courses/:id
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, data: course });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Create course
// @route  POST /api/courses
exports.createCourse = async (req, res) => {
  try {
    const { name, code, description, credits, faculty_id, room, schedule } = req.body;
    if (!name || !code)
      return res.status(400).json({ success: false, message: 'Course name and code are required' });

    const existing = await Course.findByCode(code);
    if (existing)
      return res.status(400).json({ success: false, message: 'A course with this code already exists' });

    const course = await Course.create({ name, code, description, credits, faculty_id, room, schedule });
    res.status(201).json({ success: true, data: course });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Update course
// @route  PUT /api/courses/:id
exports.updateCourse = async (req, res) => {
  try {
    const existing = await Course.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Course not found' });
    const course = await Course.update(req.params.id, req.body);

    // Notify enrolled students about the update
    const changes = [];
    if (req.body.schedule && req.body.schedule !== existing.schedule)
      changes.push(`Schedule changed to: ${req.body.schedule}`);
    if (req.body.room && req.body.room !== existing.room)
      changes.push(`Room changed to: ${req.body.room}`);
    if (req.body.name && req.body.name !== existing.name)
      changes.push(`Course renamed to: ${req.body.name}`);

    const detail = changes.length ? ` Changes: ${changes.join('. ')}.` : '';
    await notifyEnrolled(
      req.params.id,
      `Course Updated: ${existing.code}`,
      `Your course ${existing.code} (${existing.name}) has been updated.${detail}`,
      'info',
      changes.length ? 'high' : 'medium'
    );

    res.json({ success: true, data: course });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Delete course
// @route  DELETE /api/courses/:id
exports.deleteCourse = async (req, res) => {
  try {
    const existing = await Course.findById(req.params.id);
    if (existing) {
      // Notify enrolled students before deleting
      await notifyEnrolled(
        req.params.id,
        `Course Removed: ${existing.code}`,
        `The course ${existing.code} (${existing.name}) has been removed from the system. Please contact your faculty for more information.`,
        'alert',
        'high'
      );
    }
    await Course.delete(req.params.id);
    res.json({ success: true, message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
