// Timetable Generator Service
// Generates conflict-free schedules for courses, faculty, and rooms.
const { getAllQuery, runQuery, getQuery } = require('../config/sqlite');
const NotificationService = require('./notificationService');

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const SLOTS = [
    { label: '08:00 - 09:30', start: '08:00', end: '09:30' },
    { label: '09:45 - 11:15', start: '09:45', end: '11:15' },
    { label: '11:30 - 13:00', start: '11:30', end: '13:00' },
    { label: '14:00 - 15:30', start: '14:00', end: '15:30' },
    { label: '15:45 - 17:15', start: '15:45', end: '17:15' },
];

class TimetableGenerator {

    // ── Generate a timetable for all courses ───────────────────────────────
    // Returns an array of schedule entries, each with:
    //   course_id, course_code, course_name, faculty_id, faculty_name,
    //   room_id, room_name, day, slot, start_time, end_time
    static async generate(options = {}) {
        const { preferredDays, slotsPerCourse = 2 } = options;
        const activeDays = preferredDays || DAYS;

        const courses = await getAllQuery(`
      SELECT c.id, c.code, c.name, c.credits, c.faculty_id,
             u.name AS faculty_name
      FROM courses c
      LEFT JOIN users u ON c.faculty_id = u.id
    `);

        const rooms = await getAllQuery(`SELECT id, name, building, capacity FROM rooms`);

        if (!courses.length) return { success: false, message: 'No courses found. Add courses first.' };
        if (!rooms.length) return { success: false, message: 'No rooms found. Add rooms first.' };

        // Track occupied slots: key = "day|slot|faculty_id" or "day|slot|room_id"
        const facultyBusy = new Set();
        const roomBusy = new Set();
        const schedule = [];
        const conflicts = [];

        for (const course of courses) {
            let assigned = 0;
            let attempts = 0;

            for (const day of activeDays) {
                if (assigned >= slotsPerCourse) break;

                for (const slot of SLOTS) {
                    if (assigned >= slotsPerCourse) break;
                    attempts++;

                    const facultyKey = `${day}|${slot.start}|${course.faculty_id}`;
                    const isFacultyFree = !course.faculty_id || !facultyBusy.has(facultyKey);

                    // Find a free room
                    const freeRoom = rooms.find(r => !roomBusy.has(`${day}|${slot.start}|${r.id}`));

                    if (isFacultyFree && freeRoom) {
                        schedule.push({
                            course_id: course.id,
                            course_code: course.code,
                            course_name: course.name,
                            faculty_id: course.faculty_id,
                            faculty_name: course.faculty_name || 'TBD',
                            room_id: freeRoom.id,
                            room_name: freeRoom.name,
                            building: freeRoom.building,
                            day,
                            slot: slot.label,
                            start_time: slot.start,
                            end_time: slot.end,
                        });

                        if (course.faculty_id) facultyBusy.add(facultyKey);
                        roomBusy.add(`${day}|${slot.start}|${freeRoom.id}`);
                        assigned++;
                    }
                }
            }

            if (assigned < slotsPerCourse) {
                conflicts.push({
                    course_code: course.code,
                    course_name: course.name,
                    assigned,
                    requested: slotsPerCourse,
                    reason: assigned === 0
                        ? 'No available slots — all rooms/faculty busy'
                        : `Only ${assigned}/${slotsPerCourse} slots could be assigned`
                });
            }
        }

        return {
            success: true,
            total_courses: courses.length,
            scheduled_entries: schedule.length,
            conflicts_count: conflicts.length,
            schedule,
            conflicts
        };
    }

    // ── Save generated timetable to DB ─────────────────────────────────────
    static async saveToDatabase(scheduleEntries) {
        // Ensure timetable table exists
        await runQuery(`
      CREATE TABLE IF NOT EXISTS timetable (
        id                INTEGER PRIMARY KEY AUTOINCREMENT,
        course_id         INTEGER NOT NULL,
        faculty_id        INTEGER,
        room_id           INTEGER,
        day               TEXT NOT NULL,
        start_time        TEXT NOT NULL,
        end_time          TEXT NOT NULL,
        slot_label        TEXT,
        is_cancelled      INTEGER DEFAULT 0,
        cancelled_reason  TEXT,
        created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id)  REFERENCES courses(id) ON DELETE CASCADE,
        FOREIGN KEY (faculty_id) REFERENCES users(id),
        FOREIGN KEY (room_id)    REFERENCES rooms(id)
      )
    `);

        // Add columns to existing tables that were created without them
        try { await runQuery(`ALTER TABLE timetable ADD COLUMN is_cancelled INTEGER DEFAULT 0`); } catch { }
        try { await runQuery(`ALTER TABLE timetable ADD COLUMN cancelled_reason TEXT`); } catch { }

        // Clear existing timetable
        await runQuery('DELETE FROM timetable');

        for (const entry of scheduleEntries) {
            await runQuery(
                `INSERT INTO timetable (course_id, faculty_id, room_id, day, start_time, end_time, slot_label)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [entry.course_id, entry.faculty_id, entry.room_id, entry.day,
                entry.start_time, entry.end_time, entry.slot]
            );
        }

        // ── Auto-notify all students and faculty that a new timetable is live ──
        try {
            const courseCount = new Set(scheduleEntries.map(e => e.course_id)).size;
            const title = '📅 New Timetable Published';
            const studentMsg = `A new timetable has been published covering ${courseCount} course(s) across ${scheduleEntries.length} slot(s). Check the Timetable page for your updated schedule.`;
            const facultyMsg = `A new timetable has been published. Please review your assigned slots on the Timetable page.`;

            await NotificationService.notifyAllStudents(title, studentMsg, 'info', 'high');
            await NotificationService.notifyAllFaculty(title, facultyMsg, 'info', 'high');
        } catch (notifErr) {
            console.error('Timetable publish notification error:', notifErr.message);
        }

        return { saved: scheduleEntries.length };
    }

    // ── Load saved timetable from DB ───────────────────────────────────────
    static async loadFromDatabase() {
        try {
            const rows = await getAllQuery(`
        SELECT t.*,
               c.code AS course_code, c.name AS course_name,
               u.name AS faculty_name,
               r.name AS room_name, r.building
        FROM timetable t
        JOIN courses c ON t.course_id = c.id
        LEFT JOIN users u ON t.faculty_id = u.id
        LEFT JOIN rooms r ON t.room_id = r.id
        ORDER BY
          CASE t.day
            WHEN 'Monday'    THEN 1
            WHEN 'Tuesday'   THEN 2
            WHEN 'Wednesday' THEN 3
            WHEN 'Thursday'  THEN 4
            WHEN 'Friday'    THEN 5
            ELSE 6
          END,
          t.start_time
      `);
            return rows;
        } catch {
            return [];
        }
    }

    // ── Cancel or restore a timetable entry ───────────────────────────────
    static async setCancelled(id, isCancelled, reason = '') {
        await runQuery(
            `UPDATE timetable SET is_cancelled = ?, cancelled_reason = ? WHERE id = ?`,
            [isCancelled ? 1 : 0, isCancelled ? reason : null, id]
        );

        // Fetch the updated entry with course/faculty/room details
        const entry = await getQuery(`
            SELECT t.*, c.code AS course_code, c.name AS course_name,
                   u.name AS faculty_name, r.name AS room_name, r.building
            FROM timetable t
            JOIN courses c ON t.course_id = c.id
            LEFT JOIN users u ON t.faculty_id = u.id
            LEFT JOIN rooms r ON t.room_id = r.id
            WHERE t.id = ?
        `, [id]);

        if (!entry) return null;

        // Auto-notify enrolled students AND their parents when a class is cancelled
        if (isCancelled) {
            try {
                // Find all students enrolled in this course (via attendance records)
                const enrolled = await getAllQuery(
                    `SELECT DISTINCT student_id FROM attendance WHERE course_id = ?`,
                    [entry.course_id]
                );

                const slot = entry.slot_label || `${entry.start_time}–${entry.end_time}`;
                const title = `Class Cancelled: ${entry.course_code}`;
                const studentMessage = reason
                    ? `Your ${entry.course_code} (${entry.course_name}) class on ${entry.day} at ${slot} has been cancelled. Reason: ${reason}`
                    : `Your ${entry.course_code} (${entry.course_name}) class on ${entry.day} at ${slot} has been cancelled.`;

                const parentTitle = `Class Cancelled — ${entry.course_code}`;

                for (const { student_id } of enrolled) {
                    // Notify the student
                    await runQuery(
                        `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
                         VALUES (?, ?, 'warning', 'high', NULL, ?)`,
                        [title, studentMessage, student_id]
                    );

                    // Find this student's linked parents and notify them too
                    const parents = await getAllQuery(
                        `SELECT ps.parent_id, u.name AS student_name
                         FROM parent_student ps
                         JOIN users u ON u.id = ?
                         WHERE ps.student_id = ?`,
                        [student_id, student_id]
                    );

                    for (const { parent_id, student_name } of parents) {
                        const parentMessage = reason
                            ? `${student_name}'s ${entry.course_code} (${entry.course_name}) class on ${entry.day} at ${slot} has been cancelled. Reason: ${reason}`
                            : `${student_name}'s ${entry.course_code} (${entry.course_name}) class on ${entry.day} at ${slot} has been cancelled.`;

                        await runQuery(
                            `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
                             VALUES (?, ?, 'warning', 'high', NULL, ?)`,
                            [parentTitle, parentMessage, parent_id]
                        );
                    }
                }

                console.log(`Cancellation notifications sent to ${enrolled.length} student(s) and their parents for ${entry.course_code}`);
            } catch (notifErr) {
                console.error('Failed to send cancellation notifications:', notifErr.message);
            }
        }

        return entry;
    }

    // ── Check conflicts for a proposed slot ────────────────────────────────
    static async checkConflict({ courseId, facultyId, roomId, day, startTime, endTime }) {
        const issues = [];

        if (facultyId) {
            const facultyConflict = await getQuery(`
        SELECT t.*, c.code FROM timetable t
        JOIN courses c ON t.course_id = c.id
        WHERE t.faculty_id = ? AND t.day = ?
          AND t.start_time < ? AND t.end_time > ?
          AND t.course_id != ?
      `, [facultyId, day, endTime, startTime, courseId || 0]);
            if (facultyConflict) issues.push(`Faculty already has ${facultyConflict.code} at this time`);
        }

        if (roomId) {
            const roomConflict = await getQuery(`
        SELECT t.*, c.code FROM timetable t
        JOIN courses c ON t.course_id = c.id
        WHERE t.room_id = ? AND t.day = ?
          AND t.start_time < ? AND t.end_time > ?
          AND t.course_id != ?
      `, [roomId, day, endTime, startTime, courseId || 0]);
            if (roomConflict) issues.push(`Room already has ${roomConflict.code} at this time`);
        }

        return { hasConflict: issues.length > 0, issues };
    }
}

module.exports = TimetableGenerator;
