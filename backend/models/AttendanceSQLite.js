const { getQuery, getAllQuery, runQuery, transaction } = require('../config/sqlite');

class Attendance {
  // Get all attendance records
  static async findAll() {
    return await getAllQuery(`
      SELECT a.*, 
             s.name as student_name, s.roll_number,
             c.name as course_name, c.code as course_code,
             m.name as marked_by_name
      FROM attendance a
      JOIN users s ON a.student_id = s.id
      JOIN courses c ON a.course_id = c.id
      LEFT JOIN users m ON a.marked_by = m.id
      ORDER BY a.date DESC, c.code, s.name
    `);
  }

  // Get attendance by student
  static async findByStudent(studentId) {
    return await getAllQuery(`
      SELECT a.*, c.name as course_name, c.code as course_code
      FROM attendance a
      JOIN courses c ON a.course_id = c.id
      WHERE a.student_id = ?
      ORDER BY a.date DESC
    `, [studentId]);
  }

  // Get attendance by course
  static async findByCourse(courseId) {
    return await getAllQuery(`
      SELECT a.*, s.name as student_name, s.roll_number, s.email
      FROM attendance a
      JOIN users s ON a.student_id = s.id
      WHERE a.course_id = ?
      ORDER BY a.date DESC, s.name
    `, [courseId]);
  }

  // Get attendance by date
  static async findByDate(date) {
    return await getAllQuery(`
      SELECT a.*, 
             s.name as student_name, s.roll_number,
             c.name as course_name, c.code as course_code
      FROM attendance a
      JOIN users s ON a.student_id = s.id
      JOIN courses c ON a.course_id = c.id
      WHERE a.date = ?
      ORDER BY c.code, s.name
    `, [date]);
  }

  // Create attendance record
  static async create(attendanceData) {
    const { student_id, course_id, date, status, class_type = 'lecture', marked_by } = attendanceData;
    const result = await runQuery(
      `INSERT OR REPLACE INTO attendance (student_id, course_id, date, status, class_type, marked_by) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [student_id, course_id, date, status, class_type, marked_by]
    );
    return await this.findById(result.id);
  }

  // Bulk create attendance records
  static async createBulk(records) {
    return await transaction(async () => {
      const results = [];
      for (const record of records) {
        const { student_id, course_id, date, status, class_type = 'lecture', marked_by } = record;
        const result = await runQuery(
          `INSERT OR REPLACE INTO attendance (student_id, course_id, date, status, class_type, marked_by) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [student_id, course_id, date, status, class_type, marked_by]
        );
        results.push(await this.findById(result.id));
      }
      return results;
    });
  }

  // Find attendance by ID
  static async findById(id) {
    return await getQuery(`
      SELECT a.*, 
             s.name as student_name, s.roll_number,
             c.name as course_name, c.code as course_code,
             m.name as marked_by_name
      FROM attendance a
      JOIN users s ON a.student_id = s.id
      JOIN courses c ON a.course_id = c.id
      LEFT JOIN users m ON a.marked_by = m.id
      WHERE a.id = ?
    `, [id]);
  }

  // Update attendance record
  static async update(id, updateData) {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    await runQuery(
      `UPDATE attendance SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    return await this.findById(id);
  }

  // Delete attendance record
  static async delete(id) {
    return await runQuery('DELETE FROM attendance WHERE id = ?', [id]);
  }

  // Get attendance statistics
  static async getStats(studentId = null, courseId = null) {
    let sql = `
      SELECT 
        COUNT(*) as total_records,
        COUNT(CASE WHEN status = 'present' THEN 1 END) as present_count,
        COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent_count,
        COUNT(CASE WHEN status = 'late' THEN 1 END) as late_count,
        ROUND(
          (COUNT(CASE WHEN status IN ('present', 'late') THEN 1 END) * 100.0 / 
           CASE WHEN COUNT(*) = 0 THEN 1 ELSE COUNT(*) END), 2
        ) as attendance_percentage
      FROM attendance a
      WHERE 1=1
    `;
    const params = [];
    
    if (studentId) {
      sql += ' AND a.student_id = ?';
      params.push(studentId);
    }
    
    if (courseId) {
      sql += ' AND a.course_id = ?';
      params.push(courseId);
    }

    return await getQuery(sql, params);
  }

  // Get attendance percentage for student in course
  static async getPercentage(studentId, courseId) {
    const stats = await getQuery(`
      SELECT 
        COUNT(*) as total_classes,
        COUNT(CASE WHEN status IN ('present', 'late') THEN 1 END) as attended_classes
      FROM attendance 
      WHERE student_id = ? AND course_id = ?
    `, [studentId, courseId]);
    
    if (stats.total_classes === 0) return 0;
    return Math.round((stats.attended_classes / stats.total_classes) * 100 * 100) / 100;
  }

  // Get attendance summary for dashboard
  static async getDashboardStats() {
    return await getQuery(`
      SELECT 
        COUNT(DISTINCT student_id) as total_students,
        COUNT(*) as total_records,
        COUNT(CASE WHEN status = 'present' THEN 1 END) as present_today,
        COUNT(CASE WHEN status = 'late' THEN 1 END) as late_today,
        COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent_today,
        ROUND(
          (COUNT(CASE WHEN status IN ('present', 'late') THEN 1 END) * 100.0 / 
           CASE WHEN COUNT(*) = 0 THEN 1 ELSE COUNT(*) END), 2
        ) as attendance_rate
      FROM attendance 
      WHERE date = date('now')
    `);
  }

  // Get attendance trends
  static async getTrends(days = 30) {
    return await getAllQuery(`
      SELECT 
        date,
        COUNT(*) as total_records,
        COUNT(CASE WHEN status = 'present' THEN 1 END) as present_count,
        COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent_count,
        COUNT(CASE WHEN status = 'late' THEN 1 END) as late_count
      FROM attendance 
      WHERE date >= date('now', '-${days} days')
      GROUP BY date
      ORDER BY date DESC
    `);
  }
}

module.exports = Attendance;
