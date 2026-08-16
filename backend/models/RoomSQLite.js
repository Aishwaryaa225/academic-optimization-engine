const { getQuery, getAllQuery, runQuery } = require('../config/sqlite');

class Room {
  // Get all rooms
  static async findAll() {
    return await getAllQuery('SELECT * FROM rooms ORDER BY building, name');
  }

  // Find room by ID
  static async findById(id) {
    return await getQuery('SELECT * FROM rooms WHERE id = ?', [id]);
  }

  // Create new room
  static async create(roomData) {
    const { name, building, capacity, type = 'classroom', equipment } = roomData;
    const result = await runQuery(
      `INSERT INTO rooms (name, building, capacity, type, equipment) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, building, capacity, type, JSON.stringify(equipment || [])]
    );
    return await this.findById(result.id);
  }

  // Update room
  static async update(id, updateData) {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    
    await runQuery(
      `UPDATE rooms SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );
    return await this.findById(id);
  }

  // Delete room
  static async delete(id) {
    return await runQuery('DELETE FROM rooms WHERE id = ?', [id]);
  }

  // Get rooms by building
  static async findByBuilding(building) {
    return await getAllQuery('SELECT * FROM rooms WHERE building = ? ORDER BY name', [building]);
  }

  // Get available rooms for time slot
  static async getAvailableRooms(date, time) {
    return await getAllQuery(`
      SELECT r.* FROM rooms r
      WHERE r.id NOT IN (
        SELECT DISTINCT room_id FROM schedules 
        WHERE date = ? AND time = ?
      )
      ORDER BY r.building, r.name
    `, [date, time]);
  }

  // Get room statistics
  static async getStats() {
    return await getQuery(`
      SELECT 
        COUNT(*) as total_rooms,
        COUNT(CASE WHEN type = 'classroom' THEN 1 END) as classrooms,
        COUNT(CASE WHEN type = 'lab' THEN 1 END) as labs,
        COUNT(CASE WHEN type = 'auditorium' THEN 1 END) as auditoriums,
        SUM(capacity) as total_capacity,
        AVG(capacity) as avg_capacity
      FROM rooms
    `);
  }
}

module.exports = Room;
