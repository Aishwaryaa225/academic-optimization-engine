const { getQuery, getAllQuery, runQuery, transaction } = require('../config/sqlite');

class Course {
  // Get all courses
  static async findAll() {
    return await getAllQuery(`
      SELECT c.*, u.name as faculty_name, u.email as faculty_email
      FROM courses c
      LEFT JOIN users u ON c.faculty_id = u.id
      ORDER BY c.code
    `);
  }

  // Find course by ID
  static async findById(id) {
    return await getQuery(`
      SELECT c.*, u.name as faculty_name, u.email as faculty_email
      FROM courses c
      LEFT JOIN users u ON c.faculty_id = u.id
      WHERE c.id = ?
    `, [id]);
  }

  // Find course by code
  static async findByCode(code) {
    return await getQuery('SELECT * FROM courses WHERE code = ?', [code]);
  }

  // Create new course
  static async create(courseData) {
    const { name, code, description, credits, faculty_id, room, schedule } = courseData;
    const result = await runQuery(
      `INSERT INTO courses (name, code, description, credits, faculty_id, room, schedule) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, code, description, credits, faculty_id, room, schedule]
    );
    return await this.findById(result.id);
  }

  // Update course
  static async update(id, updateData) {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    await runQuery(
      `UPDATE courses SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );
    return await this.findById(id);
  }

  // Delete course
  static async delete(id) {
    return await runQuery('DELETE FROM courses WHERE id = ?', [id]);
  }

  // Get courses by faculty
  static async findByFaculty(facultyId) {
    return await getAllQuery(
      'SELECT * FROM courses WHERE faculty_id = ? ORDER BY code',
      [facultyId]
    );
  }

  // Enroll student in course
  static async enrollStudent(courseId, studentId) {
    const result = await runQuery(
      `INSERT INTO attendance (student_id, course_id, date, status, marked_by) 
       VALUES (?, ?, date('now'), 'enrolled', ?)`,
      [studentId, courseId, studentId]
    );
    return await this.findById(result.id);
  }

  // Get course statistics
  static async getStats(courseId) {
    return await getQuery(`
      SELECT 
        COUNT(*) as total_sessions,
        COUNT(CASE WHEN status = 'present' THEN 1 END) as present_count,
        COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent_count,
        COUNT(CASE WHEN status = 'late' THEN 1 END) as late_count,
        COUNT(DISTINCT student_id) as unique_students
      FROM attendance 
      WHERE course_id = ?
    `, [courseId]);
  }

  // Get all courses with student counts
  static async findAllWithStats() {
    return await getAllQuery(`
      SELECT c.*, u.name as faculty_name,
             COUNT(DISTINCT a.student_id) as enrolled_students,
             COUNT(a.id) as total_attendance_records
      FROM courses c
      LEFT JOIN users u ON c.faculty_id = u.id
      LEFT JOIN attendance a ON c.id = a.course_id
      GROUP BY c.id, u.name
      ORDER BY c.code
    `);
  }
}

module.exports = Course;
