const { getQuery, getAllQuery, runQuery } = require('../config/sqlite');
const AttendanceAI = require('../services/attendanceAI');

// @desc   [Admin] Get all parent-student links
// @route  GET /api/parent/all-links
exports.getAllLinks = async (req, res) => {
    try {
        const rows = await getAllQuery(`
            SELECT ps.id, ps.created_at,
                   p.id AS parent_id, p.name AS parent_name, p.email AS parent_email,
                   s.id AS student_id, s.name AS student_name, s.email AS student_email,
                   s.roll_number, s.department, s.semester
            FROM parent_student ps
            JOIN users p ON ps.parent_id = p.id
            JOIN users s ON ps.student_id = s.id
            ORDER BY p.name, s.name
        `);
        res.json({ success: true, count: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   [Admin] Get all parents
// @route  GET /api/parent/all-parents
exports.getAllParents = async (req, res) => {
    try {
        const rows = await getAllQuery(
            "SELECT id, name, email, created_at FROM users WHERE role = 'parent' ORDER BY name"
        );
        res.json({ success: true, count: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   [Admin] Link any parent to any student
// @route  POST /api/parent/admin-link
exports.adminLinkChild = async (req, res) => {
    try {
        const { parent_id, student_id } = req.body;
        if (!parent_id || !student_id)
            return res.status(400).json({ success: false, message: 'parent_id and student_id are required' });

        const parent = await getQuery("SELECT id, name FROM users WHERE id = ? AND role = 'parent'", [parent_id]);
        if (!parent) return res.status(404).json({ success: false, message: 'Parent not found' });

        const student = await getQuery("SELECT id, name FROM users WHERE id = ? AND role = 'student'", [student_id]);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        const existing = await getQuery(
            'SELECT id FROM parent_student WHERE parent_id = ? AND student_id = ?',
            [parent_id, student_id]
        );
        if (existing) return res.status(400).json({ success: false, message: 'Already linked' });

        await runQuery('INSERT INTO parent_student (parent_id, student_id) VALUES (?, ?)', [parent_id, student_id]);

        // Notify parent
        try {
            await runQuery(
                `INSERT INTO notifications (title, message, type, priority, recipient_id)
                 VALUES (?, ?, 'info', 'medium', ?)`,
                [`Child Linked: ${student.name}`, `${student.name} has been linked to your parent account. You can now monitor their attendance.`, parent_id]
            );
        } catch { }

        res.status(201).json({ success: true, message: `Linked ${parent.name} → ${student.name}` });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   [Admin/Faculty] Update a link — change which student a parent is linked to
// @route  PUT /api/parent/admin-link/:linkId
exports.adminUpdateLink = async (req, res) => {
    try {
        const { new_student_id } = req.body;
        if (!new_student_id)
            return res.status(400).json({ success: false, message: 'new_student_id is required' });

        // Get the existing link
        const link = await getQuery('SELECT * FROM parent_student WHERE id = ?', [req.params.linkId]);
        if (!link) return res.status(404).json({ success: false, message: 'Link not found' });

        const student = await getQuery("SELECT id, name FROM users WHERE id = ? AND role = 'student'", [new_student_id]);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        // Check not already linked to this student
        const dup = await getQuery(
            'SELECT id FROM parent_student WHERE parent_id = ? AND student_id = ? AND id != ?',
            [link.parent_id, new_student_id, req.params.linkId]
        );
        if (dup) return res.status(400).json({ success: false, message: 'Parent is already linked to this student' });

        await runQuery('UPDATE parent_student SET student_id = ? WHERE id = ?', [new_student_id, req.params.linkId]);

        // Notify parent about the change
        try {
            await runQuery(
                `INSERT INTO notifications (title, message, type, priority, recipient_id)
                 VALUES (?, ?, 'info', 'medium', ?)`,
                [`Child Link Updated`, `Your linked child has been updated to ${student.name} by an administrator.`, link.parent_id]
            );
        } catch { }

        res.json({ success: true, message: `Link updated to ${student.name}` });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   [Admin/Faculty] Unlink any parent-student pair by link id
// @route  DELETE /api/parent/admin-link/:linkId
exports.adminUnlinkChild = async (req, res) => {
    try {
        await runQuery('DELETE FROM parent_student WHERE id = ?', [req.params.linkId]);
        res.json({ success: true, message: 'Link removed' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};


// @route  GET /api/parent/children
exports.getChildren = async (req, res) => {
    try {
        const rows = await getAllQuery(`
            SELECT u.id, u.name, u.email, u.roll_number, u.department, u.semester
            FROM parent_student ps
            JOIN users u ON ps.student_id = u.id
            WHERE ps.parent_id = ?
            ORDER BY u.name
        `, [req.user.id]);
        res.json({ success: true, count: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Get attendance risk for all linked children
// @route  GET /api/parent/risk
exports.getChildrenRisk = async (req, res) => {
    try {
        // Get linked student ids
        const links = await getAllQuery(
            'SELECT student_id FROM parent_student WHERE parent_id = ?',
            [req.user.id]
        );
        if (!links.length) {
            return res.json({ success: true, data: [] });
        }

        const allRisk = await AttendanceAI.predictRisk();
        const studentIds = new Set(links.map(l => l.student_id));
        const filtered = allRisk.filter(r => studentIds.has(r.student_id));

        res.json({ success: true, count: filtered.length, data: filtered });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Get attendance records for a specific linked child
// @route  GET /api/parent/child/:studentId/attendance
exports.getChildAttendance = async (req, res) => {
    try {
        const studentId = parseInt(req.params.studentId, 10);

        // Verify this parent is linked to this student
        const link = await getQuery(
            'SELECT id FROM parent_student WHERE parent_id = ? AND student_id = ?',
            [req.user.id, studentId]
        );
        if (!link) {
            return res.status(403).json({ success: false, message: 'Not authorised to view this student.' });
        }

        const records = await getAllQuery(`
            SELECT a.*, c.name AS course_name, c.code AS course_code
            FROM attendance a
            JOIN courses c ON a.course_id = c.id
            WHERE a.student_id = ?
            ORDER BY a.date DESC
        `, [studentId]);

        res.json({ success: true, count: records.length, data: records });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Link a parent to a student by roll number OR name
// @route  POST /api/parent/link
exports.linkChild = async (req, res) => {
    try {
        const { roll_number, student_name } = req.body;
        if (!roll_number && !student_name) {
            return res.status(400).json({ success: false, message: 'roll_number or student_name is required' });
        }

        let student = null;

        // Try roll number first (exact match)
        if (roll_number) {
            student = await getQuery(
                "SELECT id, name, email, roll_number, department, semester FROM users WHERE UPPER(roll_number) = UPPER(?) AND role = 'student'",
                [roll_number.trim()]
            );
        }

        // Fall back to name search (case-insensitive partial match)
        if (!student && student_name) {
            student = await getQuery(
                "SELECT id, name, email, roll_number, department, semester FROM users WHERE LOWER(name) LIKE LOWER(?) AND role = 'student' LIMIT 1",
                [`%${student_name.trim()}%`]
            );
        }

        if (!student) {
            return res.status(404).json({ success: false, message: 'No student found. Check the roll number or name and try again.' });
        }

        // Check not already linked
        const existing = await getQuery(
            'SELECT id FROM parent_student WHERE parent_id = ? AND student_id = ?',
            [req.user.id, student.id]
        );
        if (existing) {
            return res.status(400).json({ success: false, message: `Already linked to ${student.name}.` });
        }

        await runQuery(
            'INSERT INTO parent_student (parent_id, student_id) VALUES (?, ?)',
            [req.user.id, student.id]
        );

        // Notify the student
        try {
            const parent = await getQuery('SELECT name FROM users WHERE id = ?', [req.user.id]);
            await runQuery(
                `INSERT INTO notifications (title, message, type, priority, recipient_id)
                 VALUES (?, ?, 'info', 'medium', ?)`,
                [
                    'Parent Account Linked',
                    `${parent?.name || 'A parent'} has linked to your account and can now view your attendance records.`,
                    student.id
                ]
            );
        } catch { }

        res.status(201).json({ success: true, message: `Linked to ${student.name}`, data: student });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Unlink a child
// @route  DELETE /api/parent/link/:studentId
exports.unlinkChild = async (req, res) => {
    try {
        await runQuery(
            'DELETE FROM parent_student WHERE parent_id = ? AND student_id = ?',
            [req.user.id, parseInt(req.params.studentId, 10)]
        );
        res.json({ success: true, message: 'Child unlinked.' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
