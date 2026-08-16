// Attendance AI Service — Risk Prediction Engine
const { getAllQuery } = require('../config/sqlite');

class AttendanceAI {

  // ── Core risk prediction ────────────────────────────────────────────────
  // Fetches per-student per-course attendance and computes risk levels.
  // Risk levels:
  //   critical  — already below 75% (shortage)
  //   high      — 75–79% (one absence away from shortage)
  //   medium    — 80–84% (at risk within 2–3 absences)
  //   low       — 85–89% (watch list)
  //   safe      — 90%+
  static async predictRisk() {
    const rows = await getAllQuery(`
      SELECT
        s.id            AS student_id,
        s.name          AS student_name,
        s.roll_number,
        s.department,
        s.semester,
        c.id            AS course_id,
        c.code          AS course_code,
        c.name          AS course_name,
        COUNT(a.id)                                                        AS total_classes,
        COUNT(CASE WHEN a.status IN ('present','late') THEN 1 END)         AS attended,
        COUNT(CASE WHEN a.status = 'absent' THEN 1 END)                    AS absences,
        COUNT(CASE WHEN a.status = 'late'   THEN 1 END)                    AS lates,
        ROUND(
          COUNT(CASE WHEN a.status IN ('present','late') THEN 1 END) * 100.0
          / CASE WHEN COUNT(a.id) = 0 THEN 1 ELSE COUNT(a.id) END, 2
        )                                                                   AS attendance_pct,
        MAX(a.date)                                                         AS last_seen
      FROM users s
      JOIN attendance a ON a.student_id = s.id
      JOIN courses  c ON a.course_id  = c.id
      WHERE s.role = 'student'
      GROUP BY s.id, c.id
      HAVING total_classes > 0
      ORDER BY attendance_pct ASC, s.name
    `);

    return rows.map(r => {
      const pct = parseFloat(r.attendance_pct) || 0;
      const risk = pct < 75 ? 'critical'
        : pct < 80 ? 'high'
          : pct < 85 ? 'medium'
            : pct < 90 ? 'low'
              : 'safe';

      // How many more absences before hitting 75%?
      // (attended / (total + x)) = 0.75  →  x = (attended - 0.75*total) / 0.75
      const classesUntilShortage = pct >= 75
        ? Math.floor((r.attended - 0.75 * r.total_classes) / 0.75)
        : 0;

      // Classes needed to recover to 75% if already in shortage
      // (attended + x) / (total + x) = 0.75  →  x = (0.75*total - attended) / 0.25
      const classesNeededToRecover = pct < 75
        ? Math.ceil((0.75 * r.total_classes - r.attended) / 0.25)
        : 0;

      return {
        student_id: r.student_id,
        student_name: r.student_name,
        roll_number: r.roll_number,
        department: r.department,
        semester: r.semester,
        course_id: r.course_id,
        course_code: r.course_code,
        course_name: r.course_name,
        total_classes: r.total_classes,
        attended: r.attended,
        absences: r.absences,
        lates: r.lates,
        attendance_pct: pct,
        risk,
        classes_until_shortage: classesUntilShortage,
        classes_needed_to_recover: classesNeededToRecover,
        last_seen: r.last_seen,
        recommendation: AttendanceAI._recommend(risk, classesUntilShortage, classesNeededToRecover)
      };
    });
  }

  // ── Summary stats for the risk dashboard ───────────────────────────────
  static async getRiskSummary() {
    const all = await AttendanceAI.predictRisk();
    const byRisk = { critical: 0, high: 0, medium: 0, low: 0, safe: 0 };
    const studentSet = new Set();
    const criticalStudents = new Set();

    for (const r of all) {
      byRisk[r.risk]++;
      studentSet.add(r.student_id);
      if (r.risk === 'critical' || r.risk === 'high') criticalStudents.add(r.student_id);
    }

    return {
      total_records: all.length,
      unique_students: studentSet.size,
      at_risk_students: criticalStudents.size,
      by_risk: byRisk,
      records: all
    };
  }

  // ── Per-student risk across all courses ────────────────────────────────
  static async getStudentRisk(studentId) {
    const all = await AttendanceAI.predictRisk();
    const studentRecords = all.filter(r => r.student_id === parseInt(studentId));
    
    // If student has attendance records, return them
    if (studentRecords.length > 0) {
      return studentRecords;
    }
    
    // Fallback: If no attendance records, get student info and show all available courses
    // This helps students see which courses they could be enrolled in
    try {
      const { getAllQuery, getQuery } = require('../config/sqlite');
      
      // Get student info
      const student = await getQuery('SELECT name, roll_number, department, semester FROM users WHERE id = ? AND role = ?', [studentId, 'student']);
      
      // Get all available courses
      const courses = await getAllQuery(`
        SELECT 
          c.id AS course_id,
          c.code AS course_code,
          c.name AS course_name,
          0 AS total_classes,
          0 AS attended,
          0 AS absences,
          0 AS lates,
          0.0 AS attendance_pct,
          'safe' AS risk,
          0 AS classes_until_shortage,
          0 AS classes_needed_to_recover,
          NULL AS last_seen,
          'No attendance recorded yet. Ask faculty to mark attendance.' AS recommendation
        FROM courses c
        ORDER BY c.code
      `);
      
      if (courses.length > 0) {
        return courses.map(r => ({
          ...r,
          student_id: parseInt(studentId),
          student_name: student?.name || 'You',
          roll_number: student?.roll_number || '',
          department: student?.department || '',
          semester: student?.semester || ''
        }));
      }
    } catch (err) {
      console.error('Error fetching courses:', err.message);
    }
    
    return studentRecords;
  }

  // ── Per-course risk report ──────────────────────────────────────────────
  static async getCourseRisk(courseId) {
    const all = await AttendanceAI.predictRisk();
    return all.filter(r => r.course_id === parseInt(courseId));
  }

  // ── Internal: generate human-readable recommendation ───────────────────
  static _recommend(risk, classesUntilShortage, classesNeededToRecover) {
    switch (risk) {
      case 'critical':
        return `Attendance shortage. Must attend ${classesNeededToRecover} consecutive class(es) to recover to 75%.`;
      case 'high':
        return `Dangerously close to shortage. Can afford only ${classesUntilShortage} more absence(s).`;
      case 'medium':
        return `At risk. ${classesUntilShortage} absence(s) remaining before shortage warning.`;
      case 'low':
        return `On watch list. Maintain current attendance to stay safe.`;
      default:
        return 'Attendance is satisfactory. Keep it up!';
    }
  }
}

module.exports = AttendanceAI;
