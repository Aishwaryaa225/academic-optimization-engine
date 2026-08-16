const { getQuery, getAllQuery, runQuery, transaction } = require('../config/sqlite');
const bcrypt = require('bcryptjs');

class User {
  // Find user by email
  static async findByEmail(email) {
    return await getQuery('SELECT * FROM users WHERE email = ?', [email]);
  }

  // Find user by roll number
  static async findByRollNumber(rollNumber) {
    return await getQuery('SELECT id, name, email, role, roll_number FROM users WHERE roll_number = ?', [rollNumber]);
  }

  // Find user by ID
  static async findById(id) {
    return await getQuery(
      'SELECT id, name, email, role, roll_number, department, semester, created_at FROM users WHERE id = ?',
      [id]
    );
  }

  // Create new user
  static async create(userData) {
    const { name, email, password, role = 'student', roll_number, rollNumber, department, semester } = userData;
    // Accept either roll_number or rollNumber for compatibility
    const finalRollNumber = roll_number || rollNumber || null;
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await runQuery(
      `INSERT INTO users (name, email, password, role, roll_number, department, semester) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, email, hashedPassword, role, finalRollNumber, department, semester]
    );
    return await this.findById(result.id);
  }

  // Password comparison method
  static async matchPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Get all users by role
  static async findByRole(role) {
    return await getAllQuery(
      'SELECT id, name, email, roll_number, department, semester FROM users WHERE role = ? ORDER BY name',
      [role]
    );
  }

  // Update user
  static async update(id, updateData) {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const setClause = fields.map(field => `${field} = ?`).join(', ');

    await runQuery(
      `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );
    return await this.findById(id);
  }

  // Delete user
  static async delete(id) {
    return await runQuery('DELETE FROM users WHERE id = ?', [id]);
  }

  // Get all users
  static async findAll() {
    return await getAllQuery(
      'SELECT id, name, email, role, roll_number, department, semester, created_at FROM users ORDER BY name'
    );
  }

  // Search users
  static async search(searchTerm, role = null) {
    let sql = `SELECT id, name, email, role, roll_number, department, semester 
               FROM users WHERE (name LIKE ? OR email LIKE ? OR roll_number LIKE ?)`;
    let params = [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`];

    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }

    sql += ' ORDER BY name LIMIT 50';

    return await getAllQuery(sql, params);
  }
}

module.exports = User;
