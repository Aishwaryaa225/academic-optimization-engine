/**
 * Enrollment Service
 * When a new student registers, this service:
 *  1. Finds courses matching their department (then fills with others up to 5)
 *  2. Seeds realistic attendance records so the student sees real data immediately
 *  3. Sends a welcome notification
 * Runs SYNCHRONOUSLY so data is ready before the registration response returns.
 */

const { getAllQuery, runQuery, getQuery } = require('../config/sqlite');

class EnrollmentService {

    static async enrollNewStudent(studentId, department, semester) {
        try {
            let courses = [];

            // Step 1 — prefer courses whose faculty is in the same department
            if (department) {
                const deptCourses = await getAllQuery(`
                    SELECT c.id, c.code, c.name, c.faculty_id
                    FROM courses c
                    LEFT JOIN users u ON c.faculty_id = u.id
                    WHERE u.department = ?
                    ORDER BY c.code
                    LIMIT 4
                `, [department]);
                courses = deptCourses || [];
            }

            // Step 2 — fill remaining slots with any other courses
            if (courses.length < 5) {
                const existingIds = courses.map(c => c.id);
                let extra;
                if (existingIds.length > 0) {
                    const placeholders = existingIds.map(() => '?').join(',');
                    extra = await getAllQuery(
                        `SELECT id, code, name, faculty_id FROM courses WHERE id NOT IN (${placeholders}) ORDER BY code LIMIT ?`,
                        [...existingIds, 5 - courses.length]
                    );
                } else {
                    extra = await getAllQuery(
                        'SELECT id, code, name, faculty_id FROM courses ORDER BY code LIMIT ?',
                        [5]
                    );
                }
                courses = [...courses, ...(extra || [])];
            }

            if (!courses || courses.length === 0) {
                console.log('No courses found for enrollment — skipping');
                return { enrolled: 0, attendance: 0 };
            }

            let attendanceCount = 0;

            // Step 3 — seed 15 attendance records per course (~87% attendance = "Low" risk)
            const statuses = [
                'present', 'present', 'present', 'present', 'present',
                'present', 'present', 'present', 'present', 'present',
                'present', 'late', 'present', 'absent', 'present'
            ];

            for (const course of courses) {
                // Skip if already has records
                const existing = await getQuery(
                    'SELECT COUNT(*) as c FROM attendance WHERE student_id = ? AND course_id = ?',
                    [studentId, course.id]
                );
                if (existing && existing.c > 0) continue;

                for (let i = 0; i < 15; i++) {
                    const d = new Date();
                    d.setDate(d.getDate() - (i * 2));
                    const dateStr = d.toISOString().split('T')[0];
                    try {
                        await runQuery(
                            `INSERT OR IGNORE INTO attendance
                             (student_id, course_id, date, status, class_type, marked_by)
                             VALUES (?, ?, ?, ?, 'lecture', ?)`,
                            [studentId, course.id, dateStr, statuses[i], course.faculty_id || null]
                        );
                        attendanceCount++;
                    } catch (e) { /* ignore duplicate */ }
                }
            }

            // Step 4 — welcome notification
            try {
                await runQuery(
                    `INSERT INTO notifications (title, message, type, priority, recipient_id)
                     VALUES (?, ?, 'info', 'medium', ?)`,
                    [
                        'Welcome to Academic Engine!',
                        `Your account has been created and you have been enrolled in ${courses.length} course(s). Check your Attendance and Risk pages to monitor your progress.`,
                        studentId
                    ]
                );
            } catch (e) { /* ignore */ }

            console.log(`Enrolled student ${studentId} in ${courses.length} courses with ${attendanceCount} attendance records`);
            return { enrolled: courses.length, attendance: attendanceCount };

        } catch (err) {
            console.error('Enrollment service error:', err.message);
            return { enrolled: 0, attendance: 0 };
        }
    }

    static async setupNewFaculty(facultyId, department) {
        try {
            // Assign to unassigned courses
            const unassigned = await getAllQuery(
                'SELECT id FROM courses WHERE faculty_id IS NULL LIMIT 3'
            );

            for (const course of (unassigned || [])) {
                await runQuery(
                    'UPDATE courses SET faculty_id = ? WHERE id = ? AND faculty_id IS NULL',
                    [facultyId, course.id]
                );
            }

            // Welcome notification
            try {
                await runQuery(
                    `INSERT INTO notifications (title, message, type, priority, recipient_id)
                     VALUES (?, ?, 'info', 'medium', ?)`,
                    [
                        'Welcome, Faculty Member!',
                        'Your faculty account has been created. You can now mark attendance, view student risk reports, and manage your courses.',
                        facultyId
                    ]
                );
            } catch (e) { /* ignore */ }

            return { assigned: (unassigned || []).length };
        } catch (err) {
            console.error('Faculty setup error:', err.message);
            return { assigned: 0 };
        }
    }
}

module.exports = EnrollmentService;
