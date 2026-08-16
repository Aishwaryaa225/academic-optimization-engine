// Substitute Faculty Finder Service
// Finds available faculty who can cover a cancelled class.
const { getAllQuery, getQuery } = require('../config/sqlite');

class SubstituteFinder {

    // ── Find substitutes for a given slot ──────────────────────────────────
    // Returns ranked list of available faculty with match scores.
    static async findSubstitutes({ courseId, day, startTime, endTime, date }) {
        // Get the course details
        const course = await getQuery(`
      SELECT c.*, u.name AS faculty_name, u.department AS faculty_dept
      FROM courses c
      LEFT JOIN users u ON c.faculty_id = u.id
      WHERE c.id = ?
    `, [courseId]);

        if (!course) return { success: false, message: 'Course not found' };

        // Get all faculty
        const allFaculty = await getAllQuery(`
      SELECT id, name, email, department FROM users WHERE role = 'faculty'
    `);

        // Get timetable conflicts for the requested slot
        let busyFacultyIds = new Set();
        try {
            const busyRows = await getAllQuery(`
        SELECT DISTINCT faculty_id FROM timetable
        WHERE day = ? AND start_time < ? AND end_time > ?
          AND faculty_id IS NOT NULL
      `, [day, endTime, startTime]);
            busyFacultyIds = new Set(busyRows.map(r => r.faculty_id));
        } catch {
            // timetable table may not exist yet — treat all as free
        }

        // Also check attendance-marked sessions on the specific date
        if (date) {
            try {
                const markedRows = await getAllQuery(`
          SELECT DISTINCT marked_by FROM attendance
          WHERE date = ? AND marked_by IS NOT NULL
        `, [date]);
                markedRows.forEach(r => busyFacultyIds.add(r.marked_by));
            } catch { /* ignore */ }
        }

        // Score and rank available faculty
        const results = allFaculty
            .filter(f => f.id !== course.faculty_id) // exclude original faculty
            .map(f => {
                const isBusy = busyFacultyIds.has(f.id);
                const sameDept = f.department === course.faculty_dept;

                // Score: same department = +50, free slot = +40, else penalise
                let score = 0;
                if (!isBusy) score += 40;
                if (sameDept) score += 50;

                return {
                    faculty_id: f.id,
                    faculty_name: f.name,
                    email: f.email,
                    department: f.department,
                    is_available: !isBusy,
                    same_department: sameDept,
                    score,
                    status: isBusy ? 'busy' : 'available',
                    match_reason: SubstituteFinder._matchReason(isBusy, sameDept)
                };
            })
            .sort((a, b) => b.score - a.score);

        const available = results.filter(r => r.is_available);
        const busy = results.filter(r => !r.is_available);

        return {
            success: true,
            course: {
                id: course.id,
                code: course.code,
                name: course.name,
                original_faculty: course.faculty_name,
                department: course.faculty_dept
            },
            slot: { day, start_time: startTime, end_time: endTime, date },
            available_count: available.length,
            substitutes: available,
            busy_faculty: busy
        };
    }

    // ── Get faculty workload (classes per week) ─────────────────────────────
    static async getFacultyWorkload() {
        try {
            const rows = await getAllQuery(`
        SELECT u.id, u.name, u.department,
               COUNT(t.id) AS weekly_classes
        FROM users u
        LEFT JOIN timetable t ON t.faculty_id = u.id
        WHERE u.role = 'faculty'
        GROUP BY u.id
        ORDER BY weekly_classes ASC
      `);
            return rows;
        } catch {
            // timetable may not exist
            return await getAllQuery(
                `SELECT id, name, department, 0 AS weekly_classes FROM users WHERE role = 'faculty' ORDER BY name`
            );
        }
    }

    static _matchReason(isBusy, sameDept) {
        if (isBusy && sameDept) return 'Same department but busy at this time';
        if (isBusy && !sameDept) return 'Different department and busy at this time';
        if (!isBusy && sameDept) return 'Best match — same department and free';
        return 'Available but different department';
    }
}

module.exports = SubstituteFinder;
