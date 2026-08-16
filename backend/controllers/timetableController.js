const TimetableGenerator = require('../services/timetableGenerator');

// @desc   Generate a new timetable
// @route  POST /api/timetable/generate
exports.generate = async (req, res) => {
    try {
        const { preferredDays, slotsPerCourse } = req.body;
        const result = await TimetableGenerator.generate({ preferredDays, slotsPerCourse });
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Save generated timetable to DB
// @route  POST /api/timetable/save
exports.save = async (req, res) => {
    try {
        const { schedule } = req.body;
        if (!schedule || !schedule.length)
            return res.status(400).json({ success: false, message: 'No schedule entries provided' });
        const result = await TimetableGenerator.saveToDatabase(schedule);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Load saved timetable
// @route  GET /api/timetable
exports.load = async (req, res) => {
    try {
        const rows = await TimetableGenerator.loadFromDatabase();
        res.json({ success: true, count: rows.length, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Cancel or restore a timetable entry
// @route  PATCH /api/timetable/:id/cancel
exports.setCancelled = async (req, res) => {
    try {
        const { is_cancelled, reason } = req.body;
        const updated = await TimetableGenerator.setCancelled(
            req.params.id,
            !!is_cancelled,
            reason || ''
        );
        if (!updated) return res.status(404).json({ success: false, message: 'Entry not found' });
        res.json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.checkConflict = async (req, res) => {
    try {
        const result = await TimetableGenerator.checkConflict(req.body);
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
