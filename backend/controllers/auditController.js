const { getAllQuery, getQuery, runQuery } = require('../config/sqlite');

// @desc   Get audit log with filters + pagination
// @route  GET /api/audit
exports.getAuditLog = async (req, res) => {
    try {
        const {
            entity, action, user_id, from, to,
            page = 1, limit = 50, search
        } = req.query;

        let sql = `
      SELECT a.*, u.email as user_email
      FROM audit_log a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE 1=1
    `;
        const params = [];

        if (entity) { sql += ' AND a.entity = ?'; params.push(entity); }
        if (action) { sql += ' AND a.action = ?'; params.push(action); }
        if (user_id) { sql += ' AND a.user_id = ?'; params.push(user_id); }
        if (from) { sql += ' AND a.created_at >= ?'; params.push(from); }
        if (to) { sql += ' AND a.created_at <= ?'; params.push(to + ' 23:59:59'); }
        if (search) {
            sql += ' AND (a.user_name LIKE ? OR a.path LIKE ? OR a.entity LIKE ?)';
            const like = `%${search}%`;
            params.push(like, like, like);
        }

        // Count total for pagination
        const countSql = sql.replace(
            'SELECT a.*, u.email as user_email',
            'SELECT COUNT(*) as total'
        );
        const countRow = await getQuery(countSql, params);
        const total = countRow?.total || 0;

        // Add ordering + pagination
        const offset = (parseInt(page) - 1) * parseInt(limit);
        sql += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const rows = await getAllQuery(sql, params);

        res.json({
            success: true,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            count: rows.length,
            data: rows
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Get audit summary stats
// @route  GET /api/audit/stats
exports.getAuditStats = async (req, res) => {
    try {
        const [byEntity, byAction, byUser, recent] = await Promise.all([
            getAllQuery(`
        SELECT entity, COUNT(*) as count
        FROM audit_log GROUP BY entity ORDER BY count DESC
      `),
            getAllQuery(`
        SELECT action, COUNT(*) as count
        FROM audit_log GROUP BY action ORDER BY count DESC
      `),
            getAllQuery(`
        SELECT user_name, user_role, COUNT(*) as count
        FROM audit_log WHERE user_name != 'Anonymous'
        GROUP BY user_id ORDER BY count DESC LIMIT 10
      `),
            getAllQuery(`
        SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 10
      `)
        ]);

        const total = await getQuery('SELECT COUNT(*) as total FROM audit_log');

        res.json({
            success: true,
            data: {
                total: total?.total || 0,
                by_entity: byEntity,
                by_action: byAction,
                top_users: byUser,
                recent
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc   Clear audit log (admin only)
// @route  DELETE /api/audit
exports.clearAuditLog = async (req, res) => {
    try {
        await runQuery('DELETE FROM audit_log');
        res.json({ success: true, message: 'Audit log cleared' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
