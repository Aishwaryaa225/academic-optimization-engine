const { getAllQuery, getQuery, runQuery } = require('../config/sqlite');

// @desc   Get notifications for the logged-in user
// @route  GET /api/notifications
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    // Students/parents see notifications addressed to them or broadcast (recipient_id IS NULL)
    // Admin/faculty see all notifications
    let rows;
    if (role === 'student' || role === 'parent') {
      rows = await getAllQuery(`
        SELECT n.*, u.name AS sender_name
        FROM notifications n
        LEFT JOIN users u ON n.sender_id = u.id
        WHERE n.recipient_id = ? OR n.recipient_id IS NULL
        ORDER BY n.created_at DESC
        LIMIT 100
      `, [userId]);
    } else {
      rows = await getAllQuery(`
        SELECT n.*, u.name AS sender_name
        FROM notifications n
        LEFT JOIN users u ON n.sender_id = u.id
        ORDER BY n.created_at DESC
        LIMIT 200
      `);
    }

    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Create / send a notification
// @route  POST /api/notifications
const createNotification = async (req, res) => {
  try {
    const { title, message, type, priority, recipient_id, target_semester } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required' });
    }

    // If target_semester is set, send to every student in that semester
    if (target_semester && target_semester !== 'all') {
      const students = await getAllQuery(
        "SELECT id FROM users WHERE role = 'student' AND semester = ?",
        [target_semester]
      );
      for (const s of students) {
        await runQuery(
          `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [title, message, type || 'info', priority || 'medium', req.user.id, s.id]
        );
      }
      return res.status(201).json({
        success: true,
        message: `Notification sent to ${students.length} student(s) in semester ${target_semester}`
      });
    }

    // Broadcast (no specific recipient) or single recipient
    const result = await runQuery(
      `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, message, type || 'info', priority || 'medium', req.user.id, recipient_id || null]
    );

    const created = await getQuery('SELECT * FROM notifications WHERE id = ?', [result.id]);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Mark notification as read
// @route  PUT /api/notifications/:id/read
const markAsRead = async (req, res) => {
  try {
    await runQuery('UPDATE notifications SET read = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Mark all notifications as read for the logged-in user
// @route  PUT /api/notifications/read-all
const markAllAsRead = async (req, res) => {
  try {
    await runQuery(
      'UPDATE notifications SET read = 1 WHERE recipient_id = ? OR recipient_id IS NULL',
      [req.user.id]
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Delete notification
// @route  DELETE /api/notifications/:id
const deleteNotification = async (req, res) => {
  try {
    await runQuery('DELETE FROM notifications WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get unread count for logged-in user
// @route  GET /api/notifications/unread/count
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    let row;
    if (role === 'student' || role === 'parent') {
      row = await getQuery(
        'SELECT COUNT(*) as c FROM notifications WHERE read = 0 AND (recipient_id = ? OR recipient_id IS NULL)',
        [userId]
      );
    } else {
      row = await getQuery('SELECT COUNT(*) as c FROM notifications WHERE read = 0');
    }
    res.json({ success: true, data: { count: row?.c || 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount
};
