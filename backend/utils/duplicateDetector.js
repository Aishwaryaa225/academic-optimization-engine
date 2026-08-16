const User = require('../models/UserSQLite');
const Course = require('../models/CourseSQLite');
const Room = require('../models/RoomSQLite');
const Attendance = require('../models/AttendanceSQLite');
const logger = require('./logger');

class DuplicateDetector {
  constructor() {
    this.duplicates = {
      users: [],
      courses: [],
      rooms: [],
      attendance: []
    };
  }

  // Find duplicate users
  async findDuplicateUsers() {
    try {
      const allUsers = await User.findAll();
      const emailGroups = {};
      
      // Group users by email
      allUsers.forEach(user => {
        if (!emailGroups[user.email]) {
          emailGroups[user.email] = [];
        }
        emailGroups[user.email].push(user);
      });
      
      // Find duplicates (groups with more than 1 user)
      const duplicates = Object.entries(emailGroups)
        .filter(([email, users]) => users.length > 1)
        .map(([email, users]) => ({
          _id: { email },
          count: users.length,
          docs: users
        }));

      this.duplicates.users = duplicates;
      logger.info(`Found ${duplicates.length} duplicate user groups`);
      
      return { success: true, duplicates: duplicates };
    } catch (error) {
      logger.error('Error finding duplicate users', error);
      return { success: false, error: error.message };
    }
  }

  // Find duplicate courses
  async findDuplicateCourses() {
    try {
      const allCourses = await Course.findAll();
      const codeGroups = {};
      
      // Group courses by code
      allCourses.forEach(course => {
        if (!codeGroups[course.code]) {
          codeGroups[course.code] = [];
        }
        codeGroups[course.code].push(course);
      });
      
      // Find duplicates (groups with more than 1 course)
      const duplicates = Object.entries(codeGroups)
        .filter(([code, courses]) => courses.length > 1)
        .map(([code, courses]) => ({
          _id: { code },
          count: courses.length,
          docs: courses
        }));

      this.duplicates.courses = duplicates;
      logger.info(`Found ${duplicates.length} duplicate course groups`);
      
      return { success: true, duplicates: duplicates };
    } catch (error) {
      logger.error('Error finding duplicate courses', error);
      return { success: false, error: error.message };
    }
  }

  // Find duplicate rooms
  async findDuplicateRooms() {
    try {
      const allRooms = await Room.findAll();
      const nameGroups = {};
      
      // Group rooms by name
      allRooms.forEach(room => {
        if (!nameGroups[room.name]) {
          nameGroups[room.name] = [];
        }
        nameGroups[room.name].push(room);
      });
      
      // Find duplicates (groups with more than 1 room)
      const duplicates = Object.entries(nameGroups)
        .filter(([name, rooms]) => rooms.length > 1)
        .map(([name, rooms]) => ({
          _id: { name },
          count: rooms.length,
          docs: rooms
        }));

      this.duplicates.rooms = duplicates;
      logger.info(`Found ${duplicates.length} duplicate room groups`);
      
      return { success: true, duplicates: duplicates };
    } catch (error) {
      logger.error('Error finding duplicate rooms', error);
      return { success: false, error: error.message };
    }
  }

  // Find duplicate attendance records
  async findDuplicateAttendance() {
    try {
      const allAttendance = await Attendance.findAll();
      const attendanceGroups = {};
      
      // Group attendance by student, course, and date
      allAttendance.forEach(record => {
        const key = `${record.student_id}-${record.course_id}-${record.date}`;
        if (!attendanceGroups[key]) {
          attendanceGroups[key] = [];
        }
        attendanceGroups[key].push(record);
      });
      
      // Find duplicates (groups with more than 1 record)
      const duplicates = Object.entries(attendanceGroups)
        .filter(([key, records]) => records.length > 1)
        .map(([key, records]) => {
          const [student_id, course_id, date] = key.split('-');
          return {
            _id: { student: student_id, course: course_id, date },
            count: records.length,
            docs: records
          };
        });

      this.duplicates.attendance = duplicates;
      logger.info(`Found ${duplicates.length} duplicate attendance groups`);
      
      return { success: true, duplicates: duplicates };
    } catch (error) {
      logger.error('Error finding duplicate attendance', error);
      return { success: false, error: error.message };
    }
  }

  // Find all duplicates
  async findAllDuplicates() {
    try {
      await Promise.all([
        this.findDuplicateUsers(),
        this.findDuplicateCourses(),
        this.findDuplicateRooms(),
        this.findDuplicateAttendance()
      ]);

      return { success: true, duplicates: this.duplicates };
    } catch (error) {
      logger.error('Error finding all duplicates', error);
      return { success: false, error: error.message };
    }
  }

  // Remove duplicates (keep the first occurrence)
  async removeDuplicates(type = 'all') {
    try {
      let removedCount = 0;

      if (type === 'all' || type === 'users') {
        const userDuplicates = await this.findDuplicateUsers();
        if (userDuplicates.success) {
          for (const duplicate of userDuplicates.duplicates) {
            // Keep the first document, remove the rest
            const toRemove = duplicate.docs.slice(1);
            
            for (const user of toRemove) {
              await User.delete(user.id);
              removedCount++;
            }
          }
        }
      }

      if (type === 'all' || type === 'courses') {
        const courseDuplicates = await this.findDuplicateCourses();
        if (courseDuplicates.success) {
          for (const duplicate of courseDuplicates.duplicates) {
            const toRemove = duplicate.docs.slice(1);
            
            for (const course of toRemove) {
              await Course.delete(course.id);
              removedCount++;
            }
          }
        }
      }

      if (type === 'all' || type === 'rooms') {
        const roomDuplicates = await this.findDuplicateRooms();
        if (roomDuplicates.success) {
          for (const duplicate of roomDuplicates.duplicates) {
            const toRemove = duplicate.docs.slice(1);
            
            for (const room of toRemove) {
              await Room.delete(room.id);
              removedCount++;
            }
          }
        }
      }

      if (type === 'all' || type === 'attendance') {
        const attendanceDuplicates = await this.findDuplicateAttendance();
        if (attendanceDuplicates.success) {
          for (const duplicate of attendanceDuplicates.duplicates) {
            const toRemove = duplicate.docs.slice(1);
            
            for (const attendance of toRemove) {
              await Attendance.delete(attendance.id);
              removedCount++;
            }
          }
        }
      }

      logger.info(`Removed ${removedCount} duplicate records from ${type}`);
      return { success: true, removedCount };
    } catch (error) {
      logger.error('Error removing duplicates', error);
      return { success: false, error: error.message };
    }
  }

  // Get duplicate summary
  getDuplicateSummary() {
    const summary = {
      totalGroups: 0,
      totalDuplicates: 0,
      byType: {}
    };

    Object.keys(this.duplicates).forEach(type => {
      const duplicates = this.duplicates[type];
      if (duplicates && duplicates.length > 0) {
        summary.byType[type] = {
          groups: duplicates.length,
          duplicates: duplicates.reduce((sum, group) => sum + group.count - 1, 0)
        };
        summary.totalGroups += duplicates.length;
        summary.totalDuplicates += summary.byType[type].duplicates;
      }
    });

    return summary;
  }

  // Export duplicates to file
  async exportDuplicates() {
    try {
      const fs = require('fs');
      const path = require('path');
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      
      const exportDir = path.join(__dirname, '../exports');
      if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
      }

      const exportFile = path.join(exportDir, `duplicates-${timestamp}.json`);
      const exportData = {
        timestamp: new Date().toISOString(),
        summary: this.getDuplicateSummary(),
        duplicates: this.duplicates
      };

      fs.writeFileSync(exportFile, JSON.stringify(exportData, null, 2));
      logger.info(`Duplicates exported to: ${exportFile}`);
      
      return { success: true, file: exportFile };
    } catch (error) {
      logger.error('Error exporting duplicates', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new DuplicateDetector();
