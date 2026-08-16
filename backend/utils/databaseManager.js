const User = require('../models/UserSQLite');
const Course = require('../models/CourseSQLite');
const Room = require('../models/RoomSQLite');
const Attendance = require('../models/AttendanceSQLite');
const logger = require('./logger');

class DatabaseManager {
  constructor() {
    this.connectionStatus = 'connected'; // SQLite is always connected
  }

  // Easy database connection management
  async connect() {
    try {
      // SQLite doesn't need explicit connection management
      this.connectionStatus = 'connected';
      logger.info('SQLite database connected');
      return true;
    } catch (error) {
      this.connectionStatus = 'error';
      logger.error('Database connection failed', error);
      return false;
    }
  }

  // Easy database disconnection
  async disconnect() {
    try {
      // SQLite doesn't need explicit disconnection
      this.connectionStatus = 'disconnected';
      logger.info('SQLite database disconnected');
      return true;
    } catch (error) {
      logger.error('Database disconnection failed', error);
      return false;
    }
  }

  // Get connection status
  getStatus() {
    return {
      status: this.connectionStatus,
      database: 'SQLite',
      connected: this.connectionStatus === 'connected'
    };
  }

  // Database backup utility
  async backup() {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupData = {
        timestamp,
        users: await User.findAll(),
        courses: await Course.findAll(),
        rooms: await Room.findAll(),
        attendance: await Attendance.findAll()
      };

      const fs = require('fs');
      const path = require('path');
      const backupDir = path.join(__dirname, '../backups');

      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }

      const backupFile = path.join(backupDir, `backup-${timestamp}.json`);
      fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2));

      logger.info(`Database backup created: ${backupFile}`);
      return { success: true, file: backupFile };
    } catch (error) {
      logger.error('Database backup failed', error);
      return { success: false, error: error.message };
    }
  }

  // Database restore utility
  async restore(backupFile) {
    try {
      const fs = require('fs');
      const backupData = JSON.parse(fs.readFileSync(backupFile, 'utf8'));

      // Restore data (simplified for SQLite)
      if (backupData.users && backupData.users.length > 0) {
        for (const user of backupData.users) {
          await User.create(user);
        }
      }
      if (backupData.courses && backupData.courses.length > 0) {
        for (const course of backupData.courses) {
          await Course.create(course);
        }
      }
      if (backupData.rooms && backupData.rooms.length > 0) {
        for (const room of backupData.rooms) {
          await Room.create(room);
        }
      }
      if (backupData.attendance && backupData.attendance.length > 0) {
        for (const attendance of backupData.attendance) {
          await Attendance.create(attendance);
        }
      }

      logger.info(`Database restored from: ${backupFile}`);
      return { success: true };
    } catch (error) {
      logger.error('Database restore failed', error);
      return { success: false, error: error.message };
    }
  }

  // Get database statistics
  async getStats() {
    try {
      const { getAllQuery } = require('../config/sqlite');

      // Count rows in every table
      const tables = [
        'users', 'courses', 'rooms', 'attendance',
        'notifications', 'timetable', 'parent_student', 'audit_log'
      ];

      const counts = {};
      for (const t of tables) {
        try {
          const row = await getAllQuery(`SELECT COUNT(*) as c FROM ${t}`);
          counts[t] = row[0]?.c ?? 0;
        } catch {
          counts[t] = 0;
        }
      }

      // Role breakdown for users
      const allUsers = await getAllQuery(
        "SELECT role, COUNT(*) as c FROM users GROUP BY role"
      ).catch(() => []);
      const byRole = {};
      allUsers.forEach(r => { byRole[r.role] = r.c; });

      // Attendance breakdown
      const attBreak = await getAllQuery(
        "SELECT status, COUNT(*) as c FROM attendance GROUP BY status"
      ).catch(() => []);
      const byStatus = {};
      attBreak.forEach(r => { byStatus[r.status] = r.c; });

      const stats = {
        users: {
          total: counts.users,
          admins: byRole.admin || 0,
          faculty: byRole.faculty || 0,
          students: byRole.student || 0,
          parents: byRole.parent || 0,
        },
        courses: { total: counts.courses },
        rooms: { total: counts.rooms },
        attendance: {
          total: counts.attendance,
          present: byStatus.present || 0,
          absent: byStatus.absent || 0,
          late: byStatus.late || 0,
        },
        notifications: { total: counts.notifications },
        timetable: { total: counts.timetable },
        parent_student: { total: counts.parent_student },
        audit_log: { total: counts.audit_log },
      };

      return { success: true, data: stats };
    } catch (error) {
      logger.error('Failed to get database stats', error);
      return { success: false, error: error.message };
    }
  }

  // Clear all collections (with confirmation)
  async clearAll() {
    try {
      // SQLite doesn't have deleteMany, so this is a simplified version
      logger.warn('Clear all collections not implemented for SQLite');
      return { success: false, error: 'Not implemented for SQLite' };
    } catch (error) {
      logger.error('Failed to clear database', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new DatabaseManager();
