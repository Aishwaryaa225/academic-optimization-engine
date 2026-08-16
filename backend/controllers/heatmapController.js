const { getAllQuery, getQuery } = require('../config/sqlite');

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const SLOTS = ['08:00', '09:45', '11:30', '14:00', '15:45'];
const SLOT_LABELS = {
    '08:00': '08:00–09:30',
    '09:45': '09:45–11:15',
    '11:30': '11:30–13:00',
    '14:00': '14:00–15:30',
    '15:45': '15:45–17:15',
};

// @desc   Get room utilisation heatmap data
// @route  GET /api/heatmap
exports.getHeatmap = async (req, res) => {
    try {
        const rooms = await getAllQuery('SELECT id, name, building, capacity, type FROM rooms ORDER BY building, name');

        if (!rooms.length) {
            return res.json({ success: true, data: { rooms: [], grid: {}, summary: {} } });
        }

        // Pull timetable entries (room_id, day, start_time)
        let timetableRows = [];
        try {
            timetableRows = await getAllQuery(`
        SELECT t.room_id, t.day, t.start_time,
               c.code AS course_code, c.name AS course_name,
               u.name AS faculty_name
        FROM timetable t
        JOIN courses c ON t.course_id = c.id
        LEFT JOIN users u ON t.faculty_id = u.id
      `);
        } catch {
            // timetable table may not exist yet
        }

        // Build grid: grid[room_id][day][slot] = { occupied, course_code, faculty_name }
        const grid = {};
        for (const room of rooms) {
            grid[room.id] = {};
            for (const day of DAYS) {
                grid[room.id][day] = {};
                for (const slot of SLOTS) {
                    grid[room.id][day][slot] = { occupied: false, course_code: null, faculty_name: null };
                }
            }
        }

        for (const row of timetableRows) {
            if (grid[row.room_id]?.[row.day]?.[row.start_time] !== undefined) {
                grid[row.room_id][row.day][row.start_time] = {
                    occupied: true,
                    course_code: row.course_code,
                    course_name: row.course_name,
                    faculty_name: row.faculty_name,
                };
            }
        }

        // Per-room utilisation %
        const totalSlots = DAYS.length * SLOTS.length;
        const summary = rooms.map(room => {
            let used = 0;
            for (const day of DAYS) {
                for (const slot of SLOTS) {
                    if (grid[room.id][day][slot].occupied) used++;
                }
            }
            return {
                room_id: room.id,
                room_name: room.name,
                building: room.building,
                capacity: room.capacity,
                type: room.type,
                used_slots: used,
                total_slots: totalSlots,
                utilisation_pct: Math.round((used / totalSlots) * 100),
            };
        });

        // Overall stats
        const totalUsed = summary.reduce((a, r) => a + r.used_slots, 0);
        const totalAvail = summary.reduce((a, r) => a + r.total_slots, 0);

        res.json({
            success: true,
            data: {
                rooms,
                grid,
                summary,
                slot_labels: SLOT_LABELS,
                days: DAYS,
                slots: SLOTS,
                overall_utilisation: totalAvail > 0 ? Math.round((totalUsed / totalAvail) * 100) : 0,
                total_rooms: rooms.length,
                total_slots_available: totalAvail,
                total_slots_used: totalUsed,
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
