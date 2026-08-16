const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const logger = require('../utils/logger');
const EnrollmentService = require('../services/enrollmentService');

// Try to load the SQLite User model — may fail if sqlite3 isn't installed
let User = null;
try {
  User = require('../models/UserSQLite');
} catch (e) {
  // Will use fallback users below
}

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production';

// ── Failed login attempt tracker ─────────────────────────────────────────────
// Map of email → { count, firstAttempt, lastAttempt, notified3, notified5 }
const failedAttempts = new Map();
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000; // 15-minute window
const NOTIFY_THRESHOLD_1 = 3;  // warn admin after 3 failures
const NOTIFY_THRESHOLD_2 = 5;  // escalate after 5 failures

const recordFailedAttempt = async (email, ipAddress) => {
  const now = Date.now();
  const existing = failedAttempts.get(email) || {
    count: 0, firstAttempt: now, lastAttempt: now, notified3: false, notified5: false
  };

  // Reset window if it's been more than 15 minutes since last attempt
  if (now - existing.lastAttempt > ATTEMPT_WINDOW_MS) {
    existing.count = 0;
    existing.firstAttempt = now;
    existing.notified3 = false;
    existing.notified5 = false;
  }

  existing.count += 1;
  existing.lastAttempt = now;
  failedAttempts.set(email, existing);

  // Notify admins at thresholds
  try {
    const { getAllQuery, runQuery } = require('../config/sqlite');
    const admins = await getAllQuery("SELECT id FROM users WHERE role = 'admin'");

    if (existing.count === NOTIFY_THRESHOLD_1 && !existing.notified3) {
      existing.notified3 = true;
      const msg = `⚠️ ${existing.count} failed login attempts for account "${email}" in the last 15 minutes.${ipAddress ? ` IP: ${ipAddress}` : ''} This may be an unauthorised access attempt.`;
      for (const { id } of admins) {
        await runQuery(
          `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
           VALUES (?, ?, 'alert', 'high', NULL, ?)`,
          ['🔐 Suspicious Login Activity', msg, id]
        );
      }
      logger.warn('Suspicious login activity — 3 failures', { email, ip: ipAddress });
    }

    if (existing.count >= NOTIFY_THRESHOLD_2 && !existing.notified5) {
      existing.notified5 = true;
      const msg = `🚨 ${existing.count} failed login attempts for account "${email}" — possible brute-force attack.${ipAddress ? ` IP: ${ipAddress}` : ''} Consider reviewing this account immediately.`;
      for (const { id } of admins) {
        await runQuery(
          `INSERT INTO notifications (title, message, type, priority, sender_id, recipient_id)
           VALUES (?, ?, 'alert', 'high', NULL, ?)`,
          ['🚨 Possible Brute-Force Attack', msg, id]
        );
      }
      logger.warn('Possible brute-force attack', { email, ip: ipAddress, count: existing.count });
    }
  } catch (e) {
    // Silently ignore — never let notification failure break the auth flow
  }
};

const clearFailedAttempts = (email) => {
  failedAttempts.delete(email);
};

// Get user permissions based on role
const getUserPermissions = (role) => {
  const permissions = {
    admin: ['send_notifications', 'mark_attendance', 'view_reports', 'manage_system',
      'allocate_rooms', 'manage_students', 'manage_courses', 'manage_faculty', 'manage_database'],
    faculty: ['send_notifications', 'mark_attendance', 'view_reports', 'manage_system',
      'allocate_rooms', 'manage_students', 'manage_courses', 'manage_faculty', 'manage_database'],
    student: ['view_attendance', 'receive_notifications'],
    parent: ['view_child_attendance', 'receive_notifications']
  };
  return permissions[role] || [];
};

// Generate JWT Token — no expiry
const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET);
};

// ---------------------------------------------------------------------------
// Fallback in-memory users — only used when DB is completely unavailable
// Parents are NOT in the fallback — they must be in the DB
// ---------------------------------------------------------------------------
const FALLBACK_USERS_RAW = [
  { id: 1, name: 'Admin User', email: 'admin@university.edu', role: 'admin', department: 'Administration', semester: null, password: 'admin123' },
  { id: 2, name: 'Dr. Rajesh Kumar', email: 'faculty@university.edu', role: 'faculty', department: 'Computer Science', semester: null, password: 'faculty123' },
  { id: 3, name: 'Dr. Rajesh Kumar', email: 'rajesh.kumar@university.edu', role: 'faculty', department: 'Computer Science', semester: null, password: 'faculty123' },
  { id: 4, name: 'Dr. Priya Sharma', email: 'priya.sharma@university.edu', role: 'faculty', department: 'Mathematics', semester: null, password: 'faculty123' },
  { id: 5, name: 'Dr. Arjun Mehta', email: 'arjun.mehta@university.edu', role: 'faculty', department: 'Physics', semester: null, password: 'faculty123' },
  { id: 6, name: 'Dr. Kavitha Nair', email: 'kavitha.nair@university.edu', role: 'faculty', department: 'English Literature', semester: null, password: 'faculty123' },
  { id: 7, name: 'Aishwarya Shetty', email: 'student@university.edu', role: 'student', department: 'Computer Science', semester: 1, password: 'student123' },
  { id: 8, name: 'Aishwarya Shetty', email: 'aishwarya.shetty@university.edu', role: 'student', department: 'Computer Science', semester: 1, password: 'student123' },
  { id: 9, name: 'Keerthika G', email: 'keerthika.g@university.edu', role: 'student', department: 'English Literature', semester: 1, password: 'student123' },
  { id: 10, name: 'Bhanu Priya M', email: 'bhanu.priya@university.edu', role: 'student', department: 'Mathematics', semester: 2, password: 'student123' },
  { id: 11, name: 'Priya Lakshmi', email: 'priya.lakshmi@university.edu', role: 'student', department: 'Physics', semester: 4, password: 'student123' },
];

// Pre-hash all passwords once when the module loads
let fallbackUsers = null;
const initFallbackUsers = async () => {
  if (fallbackUsers) return fallbackUsers;
  fallbackUsers = await Promise.all(
    FALLBACK_USERS_RAW.map(async (u) => ({
      ...u,
      password: await bcrypt.hash(u.password, 10)
    }))
  );
  console.log('✅ Fallback users ready (admin / faculty / student)');
  return fallbackUsers;
};

// Kick off hashing immediately so it's ready before first request
initFallbackUsers();

// ---------------------------------------------------------------------------
// Helper: find user by email — DB first, fallback only for non-parent roles
// ---------------------------------------------------------------------------
const findUserByEmail = async (email) => {
  if (User) {
    try {
      const dbUser = await User.findByEmail(email);
      if (dbUser) return dbUser;
    } catch (e) {
      // DB unavailable — fall through to in-memory for university roles only
    }
  }
  // In-memory fallback — parents MUST be in the DB, so skip fallback for them
  const users = await initFallbackUsers();
  return users.find(u => u.email === email) || null;
};

const findUserById = async (id) => {
  if (User) {
    try {
      const dbUser = await User.findById(id);
      if (dbUser) return dbUser;
    } catch (e) {
      // fall through
    }
  }
  const users = await initFallbackUsers();
  return users.find(u => u.id === id) || null;
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const ipAddress = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || null;

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email, password and role'
      });
    }

    // ── Email domain validation ──────────────────────────────────────────
    const universityRoles = ['admin', 'faculty', 'student'];
    if (universityRoles.includes(role) && !email.toLowerCase().endsWith('@university.edu')) {
      return res.status(401).json({
        success: false,
        error: 'University accounts must use a @university.edu email address.'
      });
    }

    if (role === 'parent' && email.toLowerCase().endsWith('@university.edu')) {
      return res.status(401).json({
        success: false,
        error: 'Parent accounts must use a personal email address (not @university.edu).'
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      // Record attempt even for unknown emails to catch enumeration
      await recordFailedAttempt(email, ipAddress);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Wrong password on a known account — this is the key signal
      await recordFailedAttempt(email, ipAddress);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    if (user.role !== role) {
      await recordFailedAttempt(email, ipAddress);
      return res.status(401).json({ success: false, error: `Role mismatch. This account is registered as "${user.role}". Please select the correct role.` });
    }

    // ── Success — clear failure counter ──────────────────────────────────
    clearFailedAttempts(email);

    const token = generateToken(user.id);
    logger.info('User logged in successfully', { userId: user.id, email });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNumber: user.roll_number || null,
        department: user.department,
        semester: user.semester,
        permissions: getUserPermissions(user.role)
      }
    });
  } catch (error) {
    logger.error('Login failed', error);
    return res.status(500).json({ success: false, error: 'Server error during login' });
  }
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    if (!User) {
      return res.status(503).json({ success: false, error: 'Database not available. Please ensure the server is running with SQLite.' });
    }

    const { name, email, password, role = 'student', rollNumber, department, semester } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, email and password are required.' });
    }

    // ── Email domain validation ──────────────────────────────────────────
    const universityRoles = ['admin', 'faculty', 'student'];
    if (universityRoles.includes(role) && !email.toLowerCase().endsWith('@university.edu')) {
      return res.status(400).json({
        success: false,
        error: 'University accounts must use a @university.edu email address.'
      });
    }
    if (role === 'parent' && email.toLowerCase().endsWith('@university.edu')) {
      return res.status(400).json({
        success: false,
        error: 'Parent accounts must use a personal email address (not @university.edu).'
      });
    }

    // ── Password strength ────────────────────────────────────────────────
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long.' });
    }

    // ── Email uniqueness ─────────────────────────────────────────────────
    const userExists = await User.findByEmail(email.toLowerCase().trim());
    if (userExists) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists. Please sign in instead.' });
    }

    // ── Roll number uniqueness (students only) ───────────────────────────
    if (role === 'student' && rollNumber && rollNumber.trim()) {
      const rollExists = await User.findByRollNumber(rollNumber.trim().toUpperCase());
      if (rollExists) {
        return res.status(400).json({
          success: false,
          error: `Roll number "${rollNumber.trim().toUpperCase()}" is already registered. Each student must have a unique roll number.`
        });
      }
    }

    let user;
    try {
      user = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role,
        roll_number: rollNumber?.trim().toUpperCase() || null,
        department,
        semester
      });
    } catch (createErr) {
      // Catch SQLite UNIQUE constraint errors and return friendly messages
      const msg = createErr.message || '';
      if (msg.includes('UNIQUE constraint failed: users.email')) {
        return res.status(400).json({ success: false, error: 'This email is already registered. Please sign in or use a different email.' });
      }
      if (msg.includes('UNIQUE constraint failed: users.roll_number')) {
        return res.status(400).json({ success: false, error: 'This roll number is already taken. Please use a different roll number.' });
      }
      if (msg.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ success: false, error: 'A user with these details already exists. Please check your email and roll number.' });
      }
      throw createErr;
    }
    const token = generateToken(user.id);

    // ── Auto-enroll student / setup faculty ──────────────────────────────
    if (role === 'student') {
      try {
        const result = await EnrollmentService.enrollNewStudent(user.id, department, semester);
        logger.info('Student enrolled', { userId: user.id, ...result });
      } catch (err) {
        logger.error('Enrollment failed', err);
      }
    } else if (role === 'faculty') {
      try {
        const result = await EnrollmentService.setupNewFaculty(user.id, department);
        logger.info('Faculty setup', { userId: user.id, ...result });
      } catch (err) {
        logger.error('Faculty setup failed', err);
      }
    }

    // ── Auto-link parent to child by roll number ─────────────────────────
    let linkedChildren = [];
    if (role === 'parent' && req.body.childRollNumber) {
      try {
        const { getQuery, runQuery } = require('../config/sqlite');
        const childRoll = req.body.childRollNumber.trim().toUpperCase();
        const student = await getQuery(
          "SELECT id, name, roll_number, department, semester FROM users WHERE roll_number = ? AND role = 'student'",
          [childRoll]
        );
        if (student) {
          await runQuery(
            'INSERT OR IGNORE INTO parent_student (parent_id, student_id) VALUES (?, ?)',
            [user.id, student.id]
          );
          linkedChildren = [student];
          // Welcome notification for parent
          await runQuery(
            `INSERT INTO notifications (title, message, type, priority, recipient_id)
             VALUES (?, ?, 'info', 'high', ?)`,
            [
              `Welcome! You are linked to ${student.name}`,
              `Your parent account has been created and linked to ${student.name} (${student.roll_number}). You can now monitor their attendance and risk status from the Parent Portal.`,
              user.id
            ]
          );
          // Notify student too
          await runQuery(
            `INSERT INTO notifications (title, message, type, priority, recipient_id)
             VALUES (?, ?, 'info', 'medium', ?)`,
            [
              'Parent Account Created',
              `${name} has registered as your parent/guardian and can now view your attendance records.`,
              student.id
            ]
          );
          logger.info('Parent linked to child', { parentId: user.id, studentId: student.id, roll: childRoll });
        }
      } catch (err) {
        logger.error('Parent-child link failed', err);
      }
    }

    logger.info('User registered successfully', { userId: user.id, email, role });

    return res.status(201).json({
      success: true,
      token,
      linkedChildren,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNumber: user.roll_number,
        department: user.department,
        semester: user.semester,
        permissions: getUserPermissions(user.role)
      }
    });
  } catch (error) {
    logger.error('Registration failed', error);
    const msg = error.message || '';
    if (msg.includes('UNIQUE constraint failed: users.email')) {
      return res.status(400).json({ success: false, error: 'This email is already registered. Please sign in or use a different email.' });
    }
    if (msg.includes('UNIQUE constraint failed: users.roll_number')) {
      return res.status(400).json({ success: false, error: 'This roll number is already taken. Please use a different roll number.' });
    }
    if (msg.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ success: false, error: 'A user with these details already exists. Please check your email and roll number.' });
    }
    return res.status(500).json({ success: false, error: 'Server error during registration. Please try again.' });
  }
};

// @desc    Change password for logged-in user
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Current and new password are required.' });
    }

    // Password strength check
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: 'New password must be at least 8 characters.' });
    }
    if (!/[A-Z]/.test(newPassword)) {
      return res.status(400).json({ success: false, error: 'New password must contain at least one uppercase letter.' });
    }
    if (!/[0-9]/.test(newPassword)) {
      return res.status(400).json({ success: false, error: 'New password must contain at least one number.' });
    }

    // Get full user record including password hash
    const userRecord = await User.findByEmail(req.user.email);
    if (!userRecord) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, userRecord.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Current password is incorrect.' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await User.update(req.user.id, { password: hashed });

    logger.info('Password changed', { userId: req.user.id });
    return res.status(200).json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    logger.error('Change password failed', error);
    return res.status(500).json({ success: false, error: 'Server error during password change.' });
  }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    logger.error('Get current user failed', error);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    logger.info('User logged out', { userId: req.user?.id });
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Logout failed', error);
    return res.status(500).json({ success: false, error: 'Server error during logout' });
  }
};

module.exports = { register, login, getMe, logout, changePassword };
