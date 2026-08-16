const Attendance = require('../models/AttendanceSQLite');
const { getAllQuery, getQuery, runQuery } = require('../config/sqlite');
const AttendanceAI = require('../services/attendanceAI');
const NotificationService = require('../services/notificationService');

// ── Helper: insert a notification for a single recipient ──────────────────────
const notify = async (recipientId, title, message, type = 'info', priority = 'medium') => {
  try {
    await runQuery(
      `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
       VALUES (?, ?, ?, ?, NULL, ?)`,
      [title, message, type, priority, recipientId]
    );
  } catch (e) {
    console.error('Notification insert failed:', e.message);
  }
};

// @desc   Get all attendance records (admin/faculty) or own records (student)
// @route  GET /api/attendance
const getAttendance = async (req, res) => {
  try {
    // Students always get their own records using the verified DB id from the token
    if (req.user.role === 'student') {
      const records = await Attendance.findByStudent(req.user.id);
      return res.json({ success: true, count: records.length, data: records });
    }
    const records = await Attendance.findAll();
    res.json({ success: true, count: records.length, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get attendance for a student
// @route  GET /api/attendance/student/:studentId
const getStudentAttendance = async (req, res) => {
  try {
    const records = await Attendance.findByStudent(req.params.studentId);
    res.json({ success: true, count: records.length, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Mark attendance (bulk)
// @route  POST /api/attendance/mark
const markAttendance = async (req, res) => {
  try {
    const { courseId, date, records, markedBy } = req.body;
    if (!courseId || !date || !records || !records.length)
      return res.status(400).json({ success: false, message: 'courseId, date, and records are required' });

    const today = date || new Date().toISOString().split('T')[0];
    const bulkRecords = records.map(r => ({
      student_id: r.studentId,
      course_id: courseId,
      date: today,
      status: r.status || 'present',
      class_type: r.classType || 'lecture',
      marked_by: markedBy || null
    }));

    const saved = await Attendance.createBulk(bulkRecords);

    // ── Auto-notify each student AND their parents about attendance ───────
    try {
      const course = await getQuery('SELECT code, name FROM courses WHERE id = ?', [courseId]);
      const courseLabel = course ? `${course.code} (${course.name})` : `Course #${courseId}`;

      for (const r of records) {
        const statusLabel = r.status === 'present' ? '✅ Present'
          : r.status === 'late' ? '⚠️ Late' : '❌ Absent';
        const isAbsent = r.status === 'absent';
        const isLate = r.status === 'late';

        // Notify student
        const studentTitle = `Attendance Marked — ${course?.code || 'Course'}`;
        const studentMessage = `Your attendance for ${courseLabel} on ${today} has been recorded as ${statusLabel}.`
          + (isAbsent ? ' Please contact your faculty if this is incorrect.' : '')
          + (isLate ? ' Please try to arrive on time.' : '');

        await notify(r.studentId, studentTitle, studentMessage,
          isAbsent ? 'alert' : isLate ? 'warning' : 'attendance',
          isAbsent ? 'high' : isLate ? 'medium' : 'low'
        );

        // Notify parents of this student — only for absent/late (not every present)
        if (isAbsent || isLate) {
          try {
            const studentRow = await getQuery('SELECT name FROM users WHERE id = ?', [r.studentId]);
            const studentName = studentRow?.name || 'Your child';

            const linkedParents = await getAllQuery(
              'SELECT parent_id FROM parent_student WHERE student_id = ?',
              [r.studentId]
            );

            for (const { parent_id } of linkedParents) {
              const parentTitle = isAbsent
                ? `Absence Alert — ${course?.code}`
                : `Late Arrival — ${course?.code}`;
              const parentMessage = isAbsent
                ? `${studentName} was marked ❌ Absent for ${courseLabel} on ${today}.`
                : `${studentName} was marked ⚠️ Late for ${courseLabel} on ${today}.`;

              await notify(parent_id, parentTitle, parentMessage,
                isAbsent ? 'alert' : 'warning', 'high'
              );
            }
          } catch (parentNotifErr) {
            console.error('Parent attendance notification error:', parentNotifErr.message);
          }
        }
      }
    } catch (notifErr) {
      console.error('Attendance notification error:', notifErr.message);
    }

    res.json({ success: true, message: `Marked attendance for ${saved.length} students`, data: saved });

    // ── Post-save: check if any student crossed a risk threshold ─────────
    // Run asynchronously so it never delays the HTTP response
    setImmediate(async () => {
      try {
        const uniqueStudentIds = [...new Set(records.map(r => r.studentId))];
        for (const studentId of uniqueStudentIds) {
          const riskRecords = await AttendanceAI.getStudentRisk(studentId);
          for (const r of riskRecords) {
            if (r.risk === 'critical' || r.risk === 'high') {
              await NotificationService.notifyRiskAlert(
                studentId,
                r.course_code,
                r.course_name,
                r.risk,
                r.recommendation
              );
            }
          }
        }
      } catch (riskErr) {
        console.error('Post-attendance risk notification error:', riskErr.message);
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Get attendance for a course
// @route  GET /api/attendance/course/:courseId
const getCourseAttendance = async (req, res) => {
  try {
    const records = await Attendance.findByCourse(req.params.courseId);
    res.json({ success: true, count: records.length, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get shortage report for a student
// @route  GET /api/attendance/shortage/:studentId
const getShortageReport = async (req, res) => {
  try {
    const stats = await Attendance.getStats(req.params.studentId);
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Delete attendance record
// @route  DELETE /api/attendance/:id
const deleteAttendance = async (req, res) => {
  try {
    await Attendance.delete(req.params.id);
    res.json({ success: true, message: 'Attendance record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAttendance,
  getStudentAttendance,
  markAttendance,
  getShortageReport,
  getCourseAttendance,
  deleteAttendance
};
