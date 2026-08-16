const SubstituteFinder = require('../services/substituteFinder');
const { getAllQuery, getQuery, runQuery } = require('../config/sqlite');
const NotificationService = require('../services/notificationService');

// @desc   Find substitutes for a cancelled class
// @route  POST /api/substitutes/find
exports.findSubstitutes = async (req, res) => {
    try {
        const { courseId, day, startTime, endTime, date } = req.body;
        if (!courseId || !day || !startTime || !endTime)
            return res.status(400).json({ success: false, message: 'courseId, day, startTime, endTime are required' });

        const result = await SubstituteFinder.findSubstitutes({ courseId, day, startTime, endTime, date });
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Assign a substitute faculty to cover a class
// @route  POST /api/substitutes/assign
exports.assignSubstitute = async (req, res) => {
    try {
        const { courseId, facultyId, day, startTime, endTime, date, timetableId } = req.body;
        if (!courseId || !facultyId || !day || !startTime || !endTime)
            return res.status(400).json({
                success: false,
                message: 'courseId, facultyId, day, startTime, endTime are required'
            });

        // Fetch course and substitute faculty details
        const course = await getQuery(
            'SELECT c.*, u.name AS original_faculty_name FROM courses c LEFT JOIN users u ON c.faculty_id = u.id WHERE c.id = ?',
            [courseId]
        );
        if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

        const substitute = await getQuery(
            "SELECT id, name, email, department FROM users WHERE id = ? AND role = 'faculty'",
            [facultyId]
        );
        if (!substitute) return res.status(404).json({ success: false, message: 'Faculty not found' });

        const slot = `${startTime}–${endTime}`;
        const dateLabel = date || day;

        // ── Notify the substitute faculty ─────────────────────────────────
        await NotificationService.notifyUser(
            facultyId,
            `📋 Substitute Assignment — ${course.code}`,
            `You have been assigned as a substitute for ${course.code} (${course.name}) on ${dateLabel} at ${slot}. Original faculty: ${course.original_faculty_name || 'N/A'}.`,
            'info',
            'high'
        );

        // ── Notify enrolled students and their parents ─────────────────────
        await NotificationService.notifyEnrolledAndParents(
            courseId,
            `👨‍🏫 Substitute Teacher — ${course.code}`,
            `Your ${course.code} (${course.name}) class on ${dateLabel} at ${slot} will be taken by ${substitute.name} as a substitute.`,
            `👨‍🏫 Substitute Teacher — ${course.code}`,
            (studentName) =>
                `${studentName}'s ${course.code} (${course.name}) class on ${dateLabel} at ${slot} will be taken by ${substitute.name} as a substitute.`,
            'info',
            'medium'
        );

        res.json({
            success: true,
            message: `${substitute.name} assigned as substitute for ${course.code} on ${dateLabel} at ${slot}`,
            data: {
                course: { id: course.id, code: course.code, name: course.name },
                substitute: { id: substitute.id, name: substitute.name, department: substitute.department },
                slot: { day, start_time: startTime, end_time: endTime, date }
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Get faculty workload summary
// @route  GET /api/substitutes/workload
exports.getWorkload = async (req, res) => {
    try {
        const rows = await SubstituteFinder.getFacultyWorkload();
        res.json({ success: true, count: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
