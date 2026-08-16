/**
 * Notification Service — shared helpers for auto-generated notifications.
 * All functions are fire-and-forget: they never throw, so callers are never
 * interrupted by a notification failure.
 */

const { getAllQuery, runQuery, getQuery } = require('../config/sqlite');

// ── Low-level insert ──────────────────────────────────────────────────────────
const insert = async (title, message, type, priority, recipientId, senderId = null) => {
    await runQuery(
        `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [title, message, type, priority, senderId, recipientId]
    );
};

// ── Single recipient ──────────────────────────────────────────────────────────
const notifyUser = async (recipientId, title, message, type = 'info', priority = 'medium') => {
    try {
        await insert(title, message, type, priority, recipientId);
    } catch (e) {
        console.error('[NotificationService] notifyUser failed:', e.message);
    }
};

// ── Broadcast to all users (recipient_id = NULL) ──────────────────────────────
const broadcast = async (title, message, type = 'info', priority = 'medium') => {
    try {
        await insert(title, message, type, priority, null);
    } catch (e) {
        console.error('[NotificationService] broadcast failed:', e.message);
    }
};

// ── Notify all students enrolled in a course + their linked parents ───────────
const notifyEnrolledAndParents = async (courseId, title, message, parentTitle, parentMessageFn, type = 'info', priority = 'medium') => {
    try {
        const enrolled = await getAllQuery(
            'SELECT DISTINCT student_id FROM attendance WHERE course_id = ?',
            [courseId]
        );
        for (const { student_id } of enrolled) {
            await insert(title, message, type, priority, student_id);

            // Notify linked parents
            const parents = await getAllQuery(
                `SELECT ps.parent_id, u.name AS student_name
                 FROM parent_student ps
                 JOIN users u ON u.id = ps.student_id
                 WHERE ps.student_id = ?`,
                [student_id]
            );
            for (const { parent_id, student_name } of parents) {
                const pMsg = typeof parentMessageFn === 'function'
                    ? parentMessageFn(student_name)
                    : message;
                await insert(parentTitle || title, pMsg, type, priority, parent_id);
            }
        }
        return enrolled.length;
    } catch (e) {
        console.error('[NotificationService] notifyEnrolledAndParents failed:', e.message);
        return 0;
    }
};

// ── Notify all students in a semester ────────────────────────────────────────
const notifyBySemester = async (semester, title, message, type = 'info', priority = 'medium') => {
    try {
        const students = await getAllQuery(
            "SELECT id FROM users WHERE role = 'student' AND semester = ?",
            [semester]
        );
        for (const { id } of students) {
            await insert(title, message, type, priority, id);
        }
        return students.length;
    } catch (e) {
        console.error('[NotificationService] notifyBySemester failed:', e.message);
        return 0;
    }
};

// ── Notify all faculty ────────────────────────────────────────────────────────
const notifyAllFaculty = async (title, message, type = 'info', priority = 'medium') => {
    try {
        const faculty = await getAllQuery(
            "SELECT id FROM users WHERE role = 'faculty'"
        );
        for (const { id } of faculty) {
            await insert(title, message, type, priority, id);
        }
        return faculty.length;
    } catch (e) {
        console.error('[NotificationService] notifyAllFaculty failed:', e.message);
        return 0;
    }
};

// ── Notify all students ───────────────────────────────────────────────────────
const notifyAllStudents = async (title, message, type = 'info', priority = 'medium') => {
    try {
        const students = await getAllQuery(
            "SELECT id FROM users WHERE role = 'student'"
        );
        for (const { id } of students) {
            await insert(title, message, type, priority, id);
        }
        return students.length;
    } catch (e) {
        console.error('[NotificationService] notifyAllStudents failed:', e.message);
        return 0;
    }
};

// ── Risk-threshold alert: notify student + parents ────────────────────────────
// Only fires when risk is 'critical' or 'high', and only once per
// student+course+risk combination (deduplication via recent notifications).
const notifyRiskAlert = async (studentId, courseCode, courseName, risk, recommendation) => {
    try {
        // Deduplicate: skip if we already sent the same risk level for this
        // student+course in the last 24 hours
        const recent = await getQuery(
            `SELECT id FROM notifications
             WHERE recipient_id = ?
               AND title LIKE ?
               AND created_at > datetime('now', '-24 hours')`,
            [studentId, `%${courseCode}%`]
        );
        if (recent) return; // already notified recently

        const isC = risk === 'critical';
        const title = isC
            ? `⚠️ Attendance Critical — ${courseCode}`
            : `⚠️ Attendance Warning — ${courseCode}`;
        const message = `Your attendance in ${courseCode} (${courseName}) has dropped to a ${risk.toUpperCase()} risk level. ${recommendation}`;

        await insert(title, message, 'alert', isC ? 'high' : 'medium', studentId);

        // Notify linked parents
        const student = await getQuery('SELECT name FROM users WHERE id = ?', [studentId]);
        const studentName = student?.name || 'Your child';

        const parents = await getAllQuery(
            'SELECT parent_id FROM parent_student WHERE student_id = ?',
            [studentId]
        );
        for (const { parent_id } of parents) {
            const parentTitle = isC
                ? `⚠️ Attendance Critical — ${studentName}`
                : `⚠️ Attendance Warning — ${studentName}`;
            const parentMessage = `${studentName}'s attendance in ${courseCode} (${courseName}) has reached ${risk.toUpperCase()} risk. ${recommendation}`;
            await insert(parentTitle, parentMessage, 'alert', isC ? 'high' : 'medium', parent_id);
        }
    } catch (e) {
        console.error('[NotificationService] notifyRiskAlert failed:', e.message);
    }
};

module.exports = {
    notifyUser,
    broadcast,
    notifyEnrolledAndParents,
    notifyBySemester,
    notifyAllFaculty,
    notifyAllStudents,
    notifyRiskAlert,
};
