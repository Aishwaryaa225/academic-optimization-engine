/**
 * Full database seeder — users, courses, rooms, attendance, timetable
 * Run: node backend/utils/seedAll.js
 */

const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'academic_engine.db');
const db = new sqlite3.Database(dbPath, err => {
    if (err) { console.error('DB error:', err.message); process.exit(1); }
});

const run = (sql, p = []) =>
    new Promise((res, rej) => db.run(sql, p, function (err) { err ? rej(err) : res(this); }));
const get = (sql, p = []) =>
    new Promise((res, rej) => db.get(sql, p, (err, row) => { err ? rej(err) : res(row); }));

const seed = async () => {
    console.log('Seeding full database...\n');

    // ── Tables ──────────────────────────────────────────────────────────────
    await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
    role TEXT DEFAULT 'student', roll_number TEXT, department TEXT, semester INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    await run(`CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, code TEXT UNIQUE NOT NULL, description TEXT,
    credits INTEGER DEFAULT 3, faculty_id INTEGER, room TEXT, schedule TEXT,
    total_classes INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    await run(`CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, building TEXT, capacity INTEGER NOT NULL,
    type TEXT DEFAULT 'classroom', equipment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    await run(`CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL, course_id INTEGER NOT NULL,
    date TEXT NOT NULL, status TEXT NOT NULL, class_type TEXT DEFAULT 'lecture',
    marked_by INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, course_id, date)
  )`);

    await run(`CREATE TABLE IF NOT EXISTS timetable (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL, faculty_id INTEGER, room_id INTEGER,
    day TEXT NOT NULL, start_time TEXT NOT NULL, end_time TEXT NOT NULL,
    slot_label TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (faculty_id) REFERENCES users(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id)
  )`);

    await run(`CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, message TEXT NOT NULL, type TEXT NOT NULL,
    priority TEXT DEFAULT 'medium', sender_id INTEGER, recipient_id INTEGER,
    read BOOLEAN DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    await run(`CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER, user_name TEXT, user_role TEXT,
    action TEXT NOT NULL, entity TEXT NOT NULL, entity_id TEXT,
    method TEXT NOT NULL, path TEXT NOT NULL, payload TEXT,
    ip_address TEXT, status_code INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    // ── Clear existing data ──────────────────────────────────────────────────
    console.log('Clearing existing data...');
    await run('DELETE FROM timetable');
    await run('DELETE FROM attendance');
    await run('DELETE FROM notifications');
    try { await run('DELETE FROM parent_student'); } catch { }
    await run('DELETE FROM courses');
    await run('DELETE FROM rooms');
    await run('DELETE FROM users');
    console.log('Cleared\n');

    // ── Users ────────────────────────────────────────────────────────────────
    const USERS = [
        { name: 'Admin User', email: 'admin@university.edu', pw: 'admin123', role: 'admin', dept: 'Administration', sem: null, roll: null },
        // Computer Science — 2 faculty
        { name: 'Dr. Rajesh Kumar', email: 'rajesh.kumar@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Computer Science', sem: null, roll: null },
        { name: 'Dr. Meena Krishnan', email: 'meena.krishnan@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Computer Science', sem: null, roll: null },
        // Mathematics — 2 faculty
        { name: 'Dr. Priya Sharma', email: 'priya.sharma@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Mathematics', sem: null, roll: null },
        { name: 'Dr. Ramesh Iyer', email: 'ramesh.iyer@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Mathematics', sem: null, roll: null },
        // Physics — 2 faculty
        { name: 'Dr. Arjun Mehta', email: 'arjun.mehta@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Physics', sem: null, roll: null },
        { name: 'Dr. Sunita Rao', email: 'sunita.rao@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Physics', sem: null, roll: null },
        // English Literature — 2 faculty
        { name: 'Dr. Kavitha Nair', email: 'kavitha.nair@university.edu', pw: 'faculty123', role: 'faculty', dept: 'English Literature', sem: null, roll: null },
        { name: 'Dr. Pooja Menon', email: 'pooja.menon@university.edu', pw: 'faculty123', role: 'faculty', dept: 'English Literature', sem: null, roll: null },
        // Chemistry — 2 faculty
        { name: 'Dr. Suresh Reddy', email: 'suresh.reddy@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Chemistry', sem: null, roll: null },
        { name: 'Dr. Lakshmi Prasad', email: 'lakshmi.prasad@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Chemistry', sem: null, roll: null },
        // Biology — 2 faculty
        { name: 'Dr. Ananya Iyer', email: 'ananya.iyer@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Biology', sem: null, roll: null },
        { name: 'Dr. Kiran Bhat', email: 'kiran.bhat@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Biology', sem: null, roll: null },
        // Business Administration — 2 faculty
        { name: 'Dr. Vikram Patel', email: 'vikram.patel@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Business Administration', sem: null, roll: null },
        { name: 'Dr. Nisha Gupta', email: 'nisha.gupta@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Business Administration', sem: null, roll: null },
        // default login alias
        { name: 'Dr. Rajesh Kumar', email: 'faculty@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Computer Science', sem: null, roll: null },
        // Students
        { name: 'Aishwarya Shetty', email: 'student@university.edu', pw: 'student123', role: 'student', dept: 'Computer Science', sem: 1, roll: 'STU001' },
        { name: 'Bhanu Priya M', email: 'bhanu.priya@university.edu', pw: 'student123', role: 'student', dept: 'Mathematics', sem: 2, roll: 'STU002' },
        { name: 'Priya Lakshmi', email: 'priya.lakshmi@university.edu', pw: 'student123', role: 'student', dept: 'Physics', sem: 4, roll: 'STU003' },
        { name: 'Keerthika G', email: 'keerthika.g@university.edu', pw: 'student123', role: 'student', dept: 'English Literature', sem: 1, roll: 'STU004' },
        { name: 'Arjun Nair', email: 'arjun.nair@university.edu', pw: 'student123', role: 'student', dept: 'Computer Science', sem: 3, roll: 'STU005' },
        { name: 'Divya Menon', email: 'divya.menon@university.edu', pw: 'student123', role: 'student', dept: 'Biology', sem: 2, roll: 'STU006' },
        { name: 'Rohit Gupta', email: 'rohit.gupta@university.edu', pw: 'student123', role: 'student', dept: 'Chemistry', sem: 5, roll: 'STU007' },
        { name: 'Meera Nambiar', email: 'meera.nambiar@university.edu', pw: 'student123', role: 'student', dept: 'Mathematics', sem: 3, roll: 'STU008' },
        { name: 'Aishwarya Shetty', email: 'aishwarya.shetty@university.edu', pw: 'student123', role: 'student', dept: 'Computer Science', sem: 1, roll: 'STU009' },
    ];

    console.log('Seeding users...');
    const uid = {};
    for (const u of USERS) {
        const hashed = await bcrypt.hash(u.pw, 10);
        const r = await run(
            'INSERT INTO users (name,email,password,role,department,semester,roll_number) VALUES (?,?,?,?,?,?,?)',
            [u.name, u.email, hashed, u.role, u.dept, u.sem, u.roll]
        );
        uid[u.email] = r.lastID;
        console.log('  ' + u.role + ' ' + u.email);
    }

    // ── Parents ──────────────────────────────────────────────────────────────
    const PARENTS = [
        { name: 'Ramesh Shetty', email: 'parent.shetty@gmail.com', pw: 'parent123', children: ['student@university.edu', 'aishwarya.shetty@university.edu'] },
        { name: 'Suresh Menon', email: 'parent.menon@gmail.com', pw: 'parent123', children: ['divya.menon@university.edu'] },
        { name: 'Vijay Gupta', email: 'parent.gupta@gmail.com', pw: 'parent123', children: ['rohit.gupta@university.edu'] },
        { name: 'Krishnan Nambiar', email: 'parent.nambiar@gmail.com', pw: 'parent123', children: ['meera.nambiar@university.edu'] },
    ];

    // Ensure parent_student table exists
    await run(`CREATE TABLE IF NOT EXISTS parent_student (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        parent_id INTEGER NOT NULL,
        student_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(parent_id, student_id)
    )`);
    await run('DELETE FROM parent_student');

    console.log('\nSeeding parents...');
    for (const p of PARENTS) {
        const hashed = await bcrypt.hash(p.pw, 10);
        const r = await run(
            'INSERT INTO users (name,email,password,role,department,semester,roll_number) VALUES (?,?,?,?,?,?,?)',
            [p.name, p.email, hashed, 'parent', null, null, null]
        );
        const parentId = r.lastID;
        uid[p.email] = parentId;
        for (const childEmail of p.children) {
            const childId = uid[childEmail];
            if (childId) {
                await run('INSERT OR IGNORE INTO parent_student (parent_id, student_id) VALUES (?,?)', [parentId, childId]);
            }
        }
        console.log('  parent ' + p.email + ' -> ' + p.children.join(', '));
    }

    // ── Rooms ────────────────────────────────────────────────────────────────
    const ROOMS = [
        { name: 'Room A201', building: 'Building A', cap: 50, type: 'classroom', eq: '["Projector","Whiteboard","Computer"]' },
        { name: 'Lab B101', building: 'Building B', cap: 30, type: 'lab', eq: '["Computers","Projector","Smart Board"]' },
        { name: 'Room C102', building: 'Engineering Bldg', cap: 40, type: 'classroom', eq: '["Projector","Computer Lab","Audio System"]' },
        { name: 'Auditorium D201', building: 'Main Building', cap: 200, type: 'auditorium', eq: '["Large Screen","Sound System","Stage"]' },
        { name: 'Conference Room E301', building: 'Admin Building', cap: 20, type: 'conference', eq: '["Video Conference","Smart Board"]' },
        { name: 'Room F201', building: 'Building F', cap: 60, type: 'classroom', eq: '["Projector","Whiteboard"]' },
        { name: 'Lab G101', building: 'Science Building', cap: 25, type: 'lab', eq: '["Lab Equipment","Computers","Projector"]' },
        { name: 'Room H301', building: 'Humanities Bldg', cap: 45, type: 'classroom', eq: '["Projector","Whiteboard","Audio System"]' },
    ];

    console.log('\nSeeding rooms...');
    const rid = {};
    for (const r of ROOMS) {
        const res = await run(
            'INSERT INTO rooms (name,building,capacity,type,equipment) VALUES (?,?,?,?,?)',
            [r.name, r.building, r.cap, r.type, r.eq]
        );
        rid[r.name] = res.lastID;
        console.log('  ' + r.name);
    }

    // ── Courses ──────────────────────────────────────────────────────────────
    const COURSES = [
        { code: 'CS101', name: 'Computer Science Fundamentals', desc: 'Intro to CS and programming', cr: 3, fac: 'rajesh.kumar@university.edu', room: 'Room A201' },
        { code: 'CS201', name: 'Data Structures & Algorithms', desc: 'Advanced data structures', cr: 4, fac: 'rajesh.kumar@university.edu', room: 'Lab B101' },
        { code: 'CS301', name: 'Machine Learning', desc: 'ML, neural networks and AI', cr: 4, fac: 'rajesh.kumar@university.edu', room: 'Room C102' },
        { code: 'CS401', name: 'Advanced Machine Learning', desc: 'Deep learning and transformers', cr: 4, fac: 'rajesh.kumar@university.edu', room: 'Lab B101' },
        { code: 'MATH201', name: 'Calculus III', desc: 'Multivariable calculus', cr: 4, fac: 'priya.sharma@university.edu', room: 'Room F201' },
        { code: 'MATH301', name: 'Linear Algebra', desc: 'Vector spaces and matrices', cr: 3, fac: 'priya.sharma@university.edu', room: 'Room A201' },
        { code: 'PHYS101', name: 'Classical Mechanics', desc: 'Newtonian mechanics', cr: 4, fac: 'arjun.mehta@university.edu', room: 'Room H301' },
        { code: 'PHYS201', name: 'Quantum Mechanics', desc: 'Wave-particle duality', cr: 3, fac: 'arjun.mehta@university.edu', room: 'Room C102' },
        { code: 'BIO101', name: 'Introduction to Biology', desc: 'Cell structure and genetics', cr: 4, fac: 'ananya.iyer@university.edu', room: 'Lab G101' },
        { code: 'BIO201', name: 'Genetics', desc: 'Mendelian and molecular genetics', cr: 3, fac: 'ananya.iyer@university.edu', room: 'Room A201' },
        { code: 'CHEM101', name: 'General Chemistry', desc: 'Atomic structure and reactions', cr: 4, fac: 'suresh.reddy@university.edu', room: 'Lab G101' },
        { code: 'ENG101', name: 'World Literature', desc: 'Survey of world literature', cr: 3, fac: 'kavitha.nair@university.edu', room: 'Room H301' },
        { code: 'BUS101', name: 'Principles of Marketing', desc: 'Marketing fundamentals', cr: 3, fac: 'vikram.patel@university.edu', room: 'Room F201' },
    ];

    console.log('\nSeeding courses...');
    const cid = {};
    for (const c of COURSES) {
        const res = await run(
            'INSERT INTO courses (name,code,description,credits,faculty_id,room,schedule,total_classes) VALUES (?,?,?,?,?,?,?,?)',
            [c.name, c.code, c.desc, c.cr, uid[c.fac] || null, c.room, 'See timetable', 20]
        );
        cid[c.code] = res.lastID;
        console.log('  ' + c.code + ' - ' + c.name);
    }

    // ── Timetable ────────────────────────────────────────────────────────────
    const SLOT_LABEL = {
        '08:00': '08:00 - 09:30',
        '09:45': '09:45 - 11:15',
        '11:30': '11:30 - 13:00',
        '14:00': '14:00 - 15:30',
        '15:45': '15:45 - 17:15'
    };

    const TT = [
        { code: 'CS101', day: 'Monday', s: '08:00', e: '09:30', room: 'Room A201' },
        { code: 'MATH201', day: 'Monday', s: '09:45', e: '11:15', room: 'Room F201' },
        { code: 'PHYS101', day: 'Monday', s: '11:30', e: '13:00', room: 'Room H301' },
        { code: 'BIO101', day: 'Monday', s: '14:00', e: '15:30', room: 'Lab G101' },
        { code: 'CS301', day: 'Monday', s: '15:45', e: '17:15', room: 'Room C102' },
        { code: 'CS201', day: 'Tuesday', s: '08:00', e: '09:30', room: 'Lab B101' },
        { code: 'MATH301', day: 'Tuesday', s: '09:45', e: '11:15', room: 'Room A201' },
        { code: 'PHYS201', day: 'Tuesday', s: '11:30', e: '13:00', room: 'Room C102' },
        { code: 'ENG101', day: 'Tuesday', s: '14:00', e: '15:30', room: 'Room H301' },
        { code: 'BUS101', day: 'Tuesday', s: '15:45', e: '17:15', room: 'Room F201' },
        { code: 'CS101', day: 'Wednesday', s: '08:00', e: '09:30', room: 'Room A201' },
        { code: 'CHEM101', day: 'Wednesday', s: '09:45', e: '11:15', room: 'Lab G101' },
        { code: 'MATH201', day: 'Wednesday', s: '11:30', e: '13:00', room: 'Room F201' },
        { code: 'CS401', day: 'Wednesday', s: '14:00', e: '15:30', room: 'Lab B101' },
        { code: 'BIO201', day: 'Wednesday', s: '15:45', e: '17:15', room: 'Room A201' },
        { code: 'CS201', day: 'Thursday', s: '08:00', e: '09:30', room: 'Lab B101' },
        { code: 'PHYS101', day: 'Thursday', s: '09:45', e: '11:15', room: 'Room H301' },
        { code: 'ENG101', day: 'Thursday', s: '11:30', e: '13:00', room: 'Room H301' },
        { code: 'BUS101', day: 'Thursday', s: '14:00', e: '15:30', room: 'Room F201' },
        { code: 'CHEM101', day: 'Thursday', s: '15:45', e: '17:15', room: 'Lab G101' },
        { code: 'CS301', day: 'Friday', s: '08:00', e: '09:30', room: 'Room C102' },
        { code: 'MATH301', day: 'Friday', s: '09:45', e: '11:15', room: 'Room A201' },
        { code: 'PHYS201', day: 'Friday', s: '11:30', e: '13:00', room: 'Room C102' },
        { code: 'BIO101', day: 'Friday', s: '14:00', e: '15:30', room: 'Lab G101' },
        { code: 'CS401', day: 'Friday', s: '15:45', e: '17:15', room: 'Lab B101' },
    ];

    console.log('\nSeeding timetable...');
    for (const t of TT) {
        const courseRow = await get('SELECT id,faculty_id FROM courses WHERE code=?', [t.code]);
        const roomRow = await get('SELECT id FROM rooms WHERE name=?', [t.room]);
        if (!courseRow || !roomRow) {
            console.log('  SKIP ' + t.code + ' missing course or room');
            continue;
        }
        await run(
            'INSERT INTO timetable (course_id,faculty_id,room_id,day,start_time,end_time,slot_label) VALUES (?,?,?,?,?,?,?)',
            [courseRow.id, courseRow.faculty_id, roomRow.id, t.day, t.s, t.e, SLOT_LABEL[t.s]]
        );
        console.log('  ' + t.code + ' ' + t.day + ' ' + t.s);
    }

    // ── Attendance ───────────────────────────────────────────────────────────
    // Designed to produce all 5 risk levels across students
    const ATT_PLAN = [
        { email: 'student@university.edu', code: 'CS101', total: 20, present: 13 },
        { email: 'student@university.edu', code: 'CS201', total: 18, present: 14 },
        { email: 'student@university.edu', code: 'MATH201', total: 20, present: 17 },
        { email: 'student@university.edu', code: 'CS301', total: 16, present: 15 },
        { email: 'bhanu.priya@university.edu', code: 'MATH201', total: 20, present: 14 },
        { email: 'bhanu.priya@university.edu', code: 'MATH301', total: 18, present: 15 },
        { email: 'bhanu.priya@university.edu', code: 'BUS101', total: 15, present: 14 },
        { email: 'priya.lakshmi@university.edu', code: 'PHYS101', total: 20, present: 15 },
        { email: 'priya.lakshmi@university.edu', code: 'PHYS201', total: 18, present: 16 },
        { email: 'priya.lakshmi@university.edu', code: 'CS101', total: 20, present: 19 },
        { email: 'keerthika.g@university.edu', code: 'ENG101', total: 20, present: 12 },
        { email: 'keerthika.g@university.edu', code: 'CS101', total: 20, present: 16 },
        { email: 'arjun.nair@university.edu', code: 'CS101', total: 20, present: 18 },
        { email: 'arjun.nair@university.edu', code: 'CS201', total: 18, present: 17 },
        { email: 'arjun.nair@university.edu', code: 'CS301', total: 16, present: 13 },
        { email: 'divya.menon@university.edu', code: 'BIO101', total: 20, present: 11 },
        { email: 'divya.menon@university.edu', code: 'BIO201', total: 18, present: 14 },
        { email: 'rohit.gupta@university.edu', code: 'CHEM101', total: 20, present: 16 },
        { email: 'rohit.gupta@university.edu', code: 'CS101', total: 20, present: 19 },
        { email: 'meera.nambiar@university.edu', code: 'MATH201', total: 20, present: 18 },
        { email: 'meera.nambiar@university.edu', code: 'MATH301', total: 18, present: 17 },
        { email: 'aishwarya.shetty@university.edu', code: 'CS101', total: 20, present: 14 },
        { email: 'aishwarya.shetty@university.edu', code: 'CS201', total: 18, present: 13 },
        { email: 'aishwarya.shetty@university.edu', code: 'MATH201', total: 20, present: 16 },
    ];

    console.log('\nSeeding attendance...');
    let attCount = 0;
    for (const p of ATT_PLAN) {
        const studentId = uid[p.email];
        const courseId = cid[p.code];
        if (!studentId || !courseId) continue;

        for (let i = 0; i < p.total; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i * 2);
            const dateStr = d.toISOString().split('T')[0];
            const status = i < p.present ? (i % 7 === 0 ? 'late' : 'present') : 'absent';
            try {
                await run(
                    'INSERT OR IGNORE INTO attendance (student_id,course_id,date,status,class_type) VALUES (?,?,?,?,?)',
                    [studentId, courseId, dateStr, status, 'lecture']
                );
                attCount++;
            } catch (e) { /* ignore duplicates */ }
        }
    }
    console.log('  ' + attCount + ' attendance records added');

    // ── Notifications ────────────────────────────────────────────────────────
    await run('DELETE FROM notifications');
    const adminId = uid['admin@university.edu'];

    // Broadcast notifications (visible to all)
    const NOTIFS = [
        { title: 'Welcome to Academic Engine', message: 'The system has been set up with all courses, faculty, and student data. Explore the dashboard to get started.', type: 'info', priority: 'low', recipient_id: null },
        { title: 'Attendance Shortage Warning', message: 'Several students have attendance below 75% in CS101 and CS201. Please review the Risk Predictor for details.', type: 'warning', priority: 'high', recipient_id: null },
        { title: 'Timetable Generated', message: 'A conflict-free weekly timetable has been generated and saved. View it in the Timetable section.', type: 'success', priority: 'medium', recipient_id: null },
        { title: 'Room Maintenance Notice', message: 'Conference Room E301 will be under maintenance this weekend. Please reschedule any bookings.', type: 'warning', priority: 'medium', recipient_id: null },
        { title: 'CS101 Class Cancelled', message: 'CS101 class scheduled for today has been cancelled. Dr. Rajesh Kumar will reschedule.', type: 'alert', priority: 'high', recipient_id: null },
    ];
    console.log('\nSeeding notifications...');
    for (const n of NOTIFS) {
        await run(
            'INSERT INTO notifications (title,message,type,priority,sender_id,recipient_id) VALUES (?,?,?,?,?,?)',
            [n.title, n.message, n.type, n.priority, adminId || null, n.recipient_id]
        );
        console.log('  [broadcast] ' + n.title);
    }

    // Per-student attendance notifications
    const STUDENT_NOTIFS = [
        { email: 'student@university.edu', title: 'Attendance Marked — CS101', message: 'Your attendance for CS101 on ' + new Date().toISOString().split('T')[0] + ' has been recorded as ✅ Present.', type: 'attendance', priority: 'low' },
        { email: 'student@university.edu', title: 'Low Attendance Alert — CS201', message: 'Your attendance in CS201 has dropped to 77%. Minimum required is 75%. Please attend regularly.', type: 'alert', priority: 'high' },
        { email: 'divya.menon@university.edu', title: 'Critical Attendance — BIO101', message: 'Your attendance in BIO101 is 55% — critically low. You are at risk of being barred from exams.', type: 'alert', priority: 'high' },
        { email: 'keerthika.g@university.edu', title: 'Attendance Warning — ENG101', message: 'Your attendance in ENG101 is 60%. Please attend all remaining classes to avoid shortage.', type: 'warning', priority: 'high' },
        { email: 'bhanu.priya@university.edu', title: 'Attendance Marked — MATH201', message: 'Your attendance for MATH201 on ' + new Date().toISOString().split('T')[0] + ' has been recorded as ✅ Present.', type: 'attendance', priority: 'low' },
        { email: 'arjun.nair@university.edu', title: 'Attendance Marked — CS301', message: 'Your attendance for CS301 on ' + new Date().toISOString().split('T')[0] + ' has been recorded as ❌ Absent.', type: 'alert', priority: 'medium' },
        { email: 'rohit.gupta@university.edu', title: 'Good Attendance — CHEM101', message: 'Great job! Your attendance in CHEM101 is 80%. Keep it up!', type: 'success', priority: 'low' },
        { email: 'meera.nambiar@university.edu', title: 'Attendance Marked — MATH301', message: 'Your attendance for MATH301 on ' + new Date().toISOString().split('T')[0] + ' has been recorded as ✅ Present.', type: 'attendance', priority: 'low' },
        { email: 'aishwarya.shetty@university.edu', title: 'Low Attendance — CS201', message: 'Your attendance in CS201 is 72% — below the 75% threshold. Please attend all upcoming classes.', type: 'warning', priority: 'high' },
    ];
    for (const n of STUDENT_NOTIFS) {
        const recipientId = uid[n.email];
        if (!recipientId) continue;
        await run(
            'INSERT INTO notifications (title,message,type,priority,sender_id,recipient_id) VALUES (?,?,?,?,?,?)',
            [n.title, n.message, n.type, n.priority, adminId || null, recipientId]
        );
        console.log('  [student] ' + n.email + ' — ' + n.title);
    }

    // Parent notifications — inform parents about their children's status
    const PARENT_NOTIFS = [
        { email: 'parent.shetty@gmail.com', title: 'Child Linked: Aishwarya Shetty', message: 'Aishwarya Shetty (STU001) has been linked to your parent account. You can now monitor their attendance and risk status.', type: 'info', priority: 'medium' },
        { email: 'parent.shetty@gmail.com', title: 'Attendance Alert — Your Child', message: 'Aishwarya Shetty\'s attendance in CS201 has dropped to 72%. Please encourage regular attendance.', type: 'warning', priority: 'high' },
        { email: 'parent.menon@gmail.com', title: 'Child Linked: Divya Menon', message: 'Divya Menon (STU006) has been linked to your parent account. You can now monitor their attendance and risk status.', type: 'info', priority: 'medium' },
        { email: 'parent.menon@gmail.com', title: 'Critical Attendance — Your Child', message: 'Divya Menon\'s attendance in BIO101 is critically low at 55%. Immediate action required.', type: 'alert', priority: 'high' },
        { email: 'parent.gupta@gmail.com', title: 'Child Linked: Rohit Gupta', message: 'Rohit Gupta (STU007) has been linked to your parent account.', type: 'info', priority: 'medium' },
        { email: 'parent.nambiar@gmail.com', title: 'Child Linked: Meera Nambiar', message: 'Meera Nambiar (STU008) has been linked to your parent account.', type: 'info', priority: 'medium' },
        { email: 'parent.nambiar@gmail.com', title: 'Good Attendance — Your Child', message: 'Meera Nambiar is maintaining excellent attendance (90%+) across all courses. Great work!', type: 'success', priority: 'low' },
    ];
    for (const n of PARENT_NOTIFS) {
        const recipientId = uid[n.email];
        if (!recipientId) continue;
        await run(
            'INSERT INTO notifications (title,message,type,priority,sender_id,recipient_id) VALUES (?,?,?,?,?,?)',
            [n.title, n.message, n.type, n.priority, adminId || null, recipientId]
        );
        console.log('  [parent] ' + n.email + ' — ' + n.title);
    }

    // ── Final summary ────────────────────────────────────────────────────────
    const uC = (await get('SELECT COUNT(*) as c FROM users')).c;
    const cC = (await get('SELECT COUNT(*) as c FROM courses')).c;
    const rC = (await get('SELECT COUNT(*) as c FROM rooms')).c;
    const aC = (await get('SELECT COUNT(*) as c FROM attendance')).c;
    const tC = (await get('SELECT COUNT(*) as c FROM timetable')).c;

    console.log('\nDatabase seeded successfully!');
    console.log('Users: ' + uC + ' | Courses: ' + cC + ' | Rooms: ' + rC + ' | Attendance: ' + aC + ' | Timetable: ' + tC);
    console.log('\nLogin credentials:');
    console.log('  admin@university.edu    / admin123');
    console.log('  faculty@university.edu  / faculty123');
    console.log('  student@university.edu  / student123  (has critical risk courses)');
    console.log('\nWhat you will see:');
    console.log('  Heatmap     -> 25 timetable slots across 5 rooms x 5 days');
    console.log('  Risk        -> Students with critical/high/medium/low/safe attendance');
    console.log('  Substitutes -> Faculty workload from timetable, find by course+slot');

    db.close(() => { console.log('\nDone.'); process.exit(0); });
};

seed().catch(err => {
    console.error('Seeding failed:', err);
    db.close(() => process.exit(1));
});
