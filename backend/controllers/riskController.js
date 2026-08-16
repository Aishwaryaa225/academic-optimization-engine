const AttendanceAI = require('../services/attendanceAI');

// @desc   Get full risk prediction report
// @route  GET /api/risk
exports.getRiskReport = async (req, res) => {
    try {
        const summary = await AttendanceAI.getRiskSummary();
        res.json({ success: true, data: summary });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Get risk for a specific student
// @route  GET /api/risk/student/:studentId
exports.getStudentRisk = async (req, res) => {
    try {
        const isStudentRole = req.user.role === 'student';

        // For students: always use their own DB id from the verified token,
        // ignoring whatever id was passed in the URL. This prevents stale
        // localStorage ids (after a re-seed) from causing 403 or empty results.
        const studentId = isStudentRole
            ? req.user.id
            : parseInt(req.params.studentId, 10);

        const records = await AttendanceAI.getStudentRisk(studentId);
        res.json({ success: true, count: records.length, data: records });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Get risk for a specific course
// @route  GET /api/risk/course/:courseId
exports.getCourseRisk = async (req, res) => {
    try {
        const records = await AttendanceAI.getCourseRisk(req.params.courseId);
        res.json({ success: true, count: records.length, data: records });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
