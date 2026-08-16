// Audit Log Middleware
// Intercepts every mutating request (POST/PUT/PATCH/DELETE) and writes
// a record to the audit_log table after the response is sent.

const { runQuery } = require('../config/sqlite');

// Map route prefixes to human-readable entity names
const ENTITY_MAP = {
    '/api/students': 'Student',
    '/api/courses': 'Course',
    '/api/faculty': 'Faculty',
    '/api/attendance': 'Attendance',
    '/api/rooms': 'Room',
    '/api/notifications': 'Notification',
    '/api/timetable': 'Timetable',
    '/api/substitutes': 'Substitute',
    '/api/risk': 'RiskReport',
    '/api/auth': 'Auth',
    '/api/database': 'Database',
};

// Map HTTP method + path pattern to a short action verb
const resolveAction = (method, path) => {
    if (method === 'POST' && path.includes('/mark')) return 'MARK_ATTENDANCE';
    if (method === 'POST' && path.includes('/generate')) return 'GENERATE_TIMETABLE';
    if (method === 'POST' && path.includes('/save')) return 'SAVE_TIMETABLE';
    if (method === 'POST' && path.includes('/find')) return 'FIND_SUBSTITUTE';
    if (method === 'POST' && path.includes('/login')) return 'LOGIN';
    if (method === 'POST' && path.includes('/register')) return 'REGISTER';
    if (method === 'POST') return 'CREATE';
    if (method === 'PUT') return 'UPDATE';
    if (method === 'PATCH') return 'UPDATE';
    if (method === 'DELETE') return 'DELETE';
    return method;
};

const resolveEntity = (path) => {
    for (const [prefix, name] of Object.entries(ENTITY_MAP)) {
        if (path.startsWith(prefix)) return name;
    }
    return 'Unknown';
};

// Extract entity ID from path like /api/students/42
const resolveEntityId = (path) => {
    const parts = path.split('/').filter(Boolean);
    // Last segment is numeric → it's an ID
    const last = parts[parts.length - 1];
    return /^\d+$/.test(last) ? last : null;
};

// Sanitise payload — strip passwords before logging
const sanitisePayload = (body) => {
    if (!body || typeof body !== 'object') return null;
    const safe = { ...body };
    delete safe.password;
    delete safe.currentPassword;
    delete safe.newPassword;
    try {
        const str = JSON.stringify(safe);
        // Truncate very large payloads (e.g. bulk attendance)
        return str.length > 2000 ? str.slice(0, 2000) + '…' : str;
    } catch {
        return null;
    }
};

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const auditLog = (req, res, next) => {
    // Only log mutating requests
    if (!MUTATING_METHODS.has(req.method)) return next();

    // Capture the original json() to intercept status code
    const originalJson = res.json.bind(res);
    res.json = function (data) {
        // Write audit record asynchronously — don't block the response
        setImmediate(async () => {
            try {
                const user = req.user || null;
                await runQuery(
                    `INSERT INTO audit_log
             (user_id, user_name, user_role, action, entity, entity_id,
              method, path, payload, ip_address, status_code)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        user?.id || null,
                        user?.name || 'Anonymous',
                        user?.role || 'unknown',
                        resolveAction(req.method, req.path),
                        resolveEntity(req.path),
                        resolveEntityId(req.path),
                        req.method,
                        req.path,
                        sanitisePayload(req.body),
                        req.ip || req.socket?.remoteAddress || null,
                        res.statusCode,
                    ]
                );
            } catch {
                // Never crash the app because of audit logging
            }
        });

        return originalJson(data);
    };

    next();
};

module.exports = auditLog;
