const databaseManager = require('../utils/databaseManager');
const duplicateDetector = require('../utils/duplicateDetector');
const logger = require('../utils/logger');

const databaseController = {
  // Get database status
  getStatus: async (req, res) => {
    try {
      const status = databaseManager.getStatus();
      res.json({
        success: true,
        data: status
      });
    } catch (error) {
      logger.error('Error getting database status', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving database status'
      });
    }
  },

  // Get database statistics
  getStats: async (req, res) => {
    try {
      const stats = await databaseManager.getStats();
      res.json(stats);
    } catch (error) {
      logger.error('Error getting database stats', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving database statistics'
      });
    }
  },

  // Backup database
  backup: async (req, res) => {
    try {
      const backup = await databaseManager.backup();
      if (backup.success) {
        res.json({
          success: true,
          message: 'Database backup created successfully',
          file: backup.file
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Backup failed',
          error: backup.error
        });
      }
    } catch (error) {
      logger.error('Error backing up database', error);
      res.status(500).json({
        success: false,
        message: 'Error creating database backup'
      });
    }
  },

  // Restore database
  restore: async (req, res) => {
    try {
      const { backupFile } = req.body;
      if (!backupFile) {
        return res.status(400).json({
          success: false,
          message: 'Backup file path is required'
        });
      }

      const restore = await databaseManager.restore(backupFile);
      if (restore.success) {
        res.json({
          success: true,
          message: 'Database restored successfully'
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Restore failed',
          error: restore.error
        });
      }
    } catch (error) {
      logger.error('Error restoring database', error);
      res.status(500).json({
        success: false,
        message: 'Error restoring database'
      });
    }
  },

  // Clear all data
  clearAll: async (req, res) => {
    try {
      const result = await databaseManager.clearAll();
      if (result.success) {
        res.json({
          success: true,
          message: 'All database data cleared successfully'
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to clear database',
          error: result.error
        });
      }
    } catch (error) {
      logger.error('Error clearing database', error);
      res.status(500).json({
        success: false,
        message: 'Error clearing database'
      });
    }
  },

  // Find duplicates
  findDuplicates: async (req, res) => {
    try {
      const { type } = req.query; // users, courses, rooms, attendance, or all
      let result;

      switch (type) {
        case 'users':
          result = await duplicateDetector.findDuplicateUsers();
          break;
        case 'courses':
          result = await duplicateDetector.findDuplicateCourses();
          break;
        case 'rooms':
          result = await duplicateDetector.findDuplicateRooms();
          break;
        case 'attendance':
          result = await duplicateDetector.findDuplicateAttendance();
          break;
        default:
          result = await duplicateDetector.findAllDuplicates();
      }

      res.json(result);
    } catch (error) {
      logger.error('Error finding duplicates', error);
      res.status(500).json({
        success: false,
        message: 'Error finding duplicates'
      });
    }
  },

  // Remove duplicates
  removeDuplicates: async (req, res) => {
    try {
      const { type } = req.body; // users, courses, rooms, attendance, or all
      const result = await duplicateDetector.removeDuplicates(type);

      if (result.success) {
        res.json({
          success: true,
          message: `Successfully removed ${result.removedCount} duplicate records`,
          removedCount: result.removedCount
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to remove duplicates',
          error: result.error
        });
      }
    } catch (error) {
      logger.error('Error removing duplicates', error);
      res.status(500).json({
        success: false,
        message: 'Error removing duplicates'
      });
    }
  },

  // Export duplicates
  exportDuplicates: async (req, res) => {
    try {
      const result = await duplicateDetector.exportDuplicates();

      if (result.success) {
        res.json({
          success: true,
          message: 'Duplicates exported successfully',
          file: result.file
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to export duplicates',
          error: result.error
        });
      }
    } catch (error) {
      logger.error('Error exporting duplicates', error);
      res.status(500).json({
        success: false,
        message: 'Error exporting duplicates'
      });
    }
  },

  // Get duplicate summary
  getDuplicateSummary: async (req, res) => {
    try {
      await duplicateDetector.findAllDuplicates();
      const summary = duplicateDetector.getDuplicateSummary();

      res.json({
        success: true,
        data: summary
      });
    } catch (error) {
      logger.error('Error getting duplicate summary', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving duplicate summary'
      });
    }
  },

  // Browse any table — returns rows with column names
  // GET /api/database/browse/:table?limit=50&offset=0
  browseTable: async (req, res) => {
    const ALLOWED = [
      'users', 'courses', 'rooms', 'attendance',
      'notifications', 'timetable', 'parent_student', 'audit_log'
    ];
    const table = req.params.table;
    if (!ALLOWED.includes(table)) {
      return res.status(400).json({ success: false, message: 'Table not allowed' });
    }
    try {
      const { getAllQuery, getQuery } = require('../config/sqlite');
      const limit = Math.min(parseInt(req.query.limit || '100', 10), 500);
      const offset = parseInt(req.query.offset || '0', 10);

      // Hide password column from users table
      const select = table === 'users'
        ? 'id, name, email, role, roll_number, department, semester, created_at'
        : '*';

      const rows = await getAllQuery(`SELECT ${select} FROM ${table} ORDER BY id DESC LIMIT ? OFFSET ?`, [limit, offset]);
      const total = (await getQuery(`SELECT COUNT(*) as c FROM ${table}`))?.c || 0;

      res.json({ success: true, table, total, limit, offset, data: rows });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
};

module.exports = databaseController;
