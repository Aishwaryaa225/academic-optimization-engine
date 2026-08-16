/**
 * Auto-seeder — runs once on server start if the DB has fewer than 5 users.
 * Seeds parents, parent-student links, and per-user notifications.
 * Called from server.js after DB initialises.
 */

const bcrypt = require('bcryptjs');
const { getQuery, getAllQuery, runQuery } = require('../config/sqlite');

const USERS = [
    { name: 'Admin User', email: 'admin@university.edu', pw: 'admin123', role: 'admin', dept: 'Administration', sem: null, roll: null },
    { name: 'Dr. Rajesh Kumar', email: 'faculty@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Computer Science', sem: null, roll: null },
    { name: 'Dr. Rajesh Kumar', email: 'rajesh.kumar@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Computer Science', sem: null, roll: null },
    { name: 'Dr. Priya Sharma', email: 'priya.sharma@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Mathematics', sem: null, roll: null },
    { name: 'Dr. Arjun Mehta', email: 'arjun.mehta@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Physics', sem: null, roll: null },
    { name: 'Dr. Kavitha Nair', email: 'kavitha.nair@university.edu', pw: 'faculty123', role: 'faculty', dept: 'English Literature', sem: null, roll: null },
    { name: 'Dr. Suresh Reddy', email: 'suresh.reddy@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Chemistry', sem: null, roll: null },
    { name: 'Dr. Ananya Iyer', email: 'ananya.iyer@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Biology', sem: null, roll: null },
    { name: 'Dr. Vikram Patel', email: 'vikram.patel@university.edu', pw: 'faculty123', role: 'faculty', dept: 'Business Administration', sem: null, roll: null },
    { name: 'Aishwarya Shetty', email: 'student@university.edu', pw: 'student123', role: 'student', dept: 'Computer Science', sem: 1, roll: 'STU001' },
    { name: 'Bhanu Priya M', email: 'bhanu.priya@university.edu', pw: 'student123', role: 'student', dept: 'Mathematics', sem: 2, roll: 'STU002' },
    { name: 'Priya Lakshmi', email: 'priya.lakshmi@university.edu', pw: 'student123', role: 'student', dept: 'Physics', sem: 4, roll: 'STU003' },
    { name: 'Keerthika G', email: 'keerthika.g@university.edu', pw: 'student123', role: 'student', dept: 'English Literature', sem: 1, roll: 'STU004' },
    { name: 'Arjun Nair', email: 'arjun.nair@university.edu', pw: 'student123', role: 'student', dept: 'Computer Science', sem: 3, roll: 'STU005' },
    { name: 'Divya Menon', email: 'divya.menon@university.edu', pw: 'student123', role: 'student', dept: 'Biology', sem: 2, roll: 'STU006' },
    { name: 'Rohit Gupta', email: 'rohit.gupta@university.edu', pw: 'student123', role: 'student', dept: 'Chemistry', sem: 5, roll: 'STU007' },
    { name: 'Meera Nambiar', email: 'meera.nambiar@university.edu', pw: 'student123', role: 'student', dept: 'Mathematics', sem: 3, roll: 'STU008' },
    { name: 'Aishwarya Shetty', email: 'aishwarya.shetty@university.edu', pw: 'student123', role: 'student', dept: 'Computer Science', sem: 1, roll: 'STU009' },
    // Parents
    { name: 'Ramesh Shetty', email: 'parent.shetty@gmail.com', pw: 'parent123', role: 'parent', dept: null, sem: null, roll: null },
    { name: 'Suresh Menon', email: 'parent.menon@gmail.com', pw: 'parent123', role: 'parent', dept: null, sem: null, roll: null },
    { name: 'Vijay Gupta', email: 'parent.gupta@gmail.com', pw: 'parent123', role: 'parent', dept: null, sem: null, roll: null },
    { name: 'Krishnan Nambiar', email: 'parent.nambiar@gmail.com', pw: 'parent123', role: 'parent', dept: null, sem: null, roll: null },
];

// parent email → child roll numbers
const PARENT_LINKS = {
    'parent.shetty@gmail.com': ['STU001', 'STU009'],
    'parent.menon@gmail.com': ['STU006'],
    'parent.gupta@gmail.com': ['STU007'],
    'parent.nambiar@gmail.com': ['STU008'],
};

// ── Seed just parents + links (safe to call even if DB already has users) ─────
async function seedParentsAndLinks() {
    const PARENTS = USERS.filter(u => u.role === 'parent');
    const emailToId = {};
    const rollToId = {};

    // Build lookup maps from existing users
    try {
        const allUsers = await getQuery('SELECT COUNT(*) as c FROM users');
        if (!allUsers) return;

        for (const u of USERS) {
            const row = await getQuery('SELECT id FROM users WHERE email = ?', [u.email]);
            if (row) {
                emailToId[u.email] = row.id;
                if (u.roll) rollToId[u.roll] = row.id;
            }
        }

        // Insert any missing parent accounts
        for (const p of PARENTS) {
            if (emailToId[p.email]) continue; // already exists
            try {
                const hashed = await bcrypt.hash(p.pw, 10);
                const res = await runQuery(
                    'INSERT INTO users (name,email,password,role,department,semester,roll_number) VALUES (?,?,?,?,?,?,?)',
                    [p.name, p.email, hashed, p.role, p.dept, p.sem, p.roll]
                );
                emailToId[p.email] = res.id;
                console.log('  ✅ parent ' + p.email);
            } catch (e) {
                const row = await getQuery('SELECT id FROM users WHERE email = ?', [p.email]);
                if (row) emailToId[p.email] = row.id;
            }
        }

        // Create parent-student links
        for (const [parentEmail, rolls] of Object.entries(PARENT_LINKS)) {
            const parentId = emailToId[parentEmail];
            if (!parentId) continue;
            for (const roll of rolls) {
                // Look up student by roll number
                const studentRow = await getQuery("SELECT id FROM users WHERE roll_number = ? AND role = 'student'", [roll]);
                if (!studentRow) continue;
                try {
                    await runQuery(
                        'INSERT OR IGNORE INTO parent_student (parent_id, student_id) VALUES (?,?)',
                        [parentId, studentRow.id]
                    );
                } catch (e) { /* already linked */ }
            }
        }
        console.log('✅ Parents and links ensured');
    } catch (e) {
        console.warn('⚠️  seedParentsAndLinks error:', e.message);
    }
}


async function autoSeed() {
    try {
        // Only seed base users if very few exist
        const existing = await getQuery('SELECT COUNT(*) as c FROM users');
        const userCount = existing ? existing.c : 0;

        if (userCount >= 10) {
            console.log('ℹ️  Auto-seed: users already populated (' + userCount + '). Checking parents...');
            // Still ensure parents and links exist even if other users are already there
            await seedParentsAndLinks();
            return;
        }

        console.log('🌱 Auto-seeding users, parents, and parent-child links...');

        // ── Insert users ────────────────────────────────────────────────────
        const emailToId = {};
        const rollToId = {};

        for (const u of USERS) {
            try {
                const already = await getQuery('SELECT id FROM users WHERE email = ?', [u.email]);
                if (already) {
                    emailToId[u.email] = already.id;
                    if (u.roll) rollToId[u.roll] = already.id;
                    continue;
                }
                const hashed = await bcrypt.hash(u.pw, 10);
                const res = await runQuery(
                    'INSERT INTO users (name,email,password,role,department,semester,roll_number) VALUES (?,?,?,?,?,?,?)',
                    [u.name, u.email, hashed, u.role, u.dept, u.sem, u.roll]
                );
                emailToId[u.email] = res.id;
                if (u.roll) rollToId[u.roll] = res.id;
                console.log('  ✅ ' + u.role + ' ' + u.email);
            } catch (e) {
                console.warn('  ⚠️  skip ' + u.email + ': ' + e.message);
            }
        }

        // ── Parent-student links ────────────────────────────────────────────
        for (const [parentEmail, rolls] of Object.entries(PARENT_LINKS)) {
            const parentId = emailToId[parentEmail];
            if (!parentId) continue;
            for (const roll of rolls) {
                const studentId = rollToId[roll];
                if (!studentId) continue;
                try {
                    await runQuery(
                        'INSERT OR IGNORE INTO parent_student (parent_id, student_id) VALUES (?,?)',
                        [parentId, studentId]
                    );
                    console.log('  🔗 ' + parentEmail + ' → ' + roll);
                } catch (e) { /* already linked */ }
            }
        }
        // Also run the safe helper to catch any missed links
        await seedParentsAndLinks();

        // ── Per-user notifications ──────────────────────────────────────────
        const adminId = emailToId['admin@university.edu'];

        const NOTIFS = [
            // Broadcast
            { r: null, title: 'Welcome to Academic Engine', msg: 'System ready with courses, faculty, and student data.', type: 'info', pri: 'low' },
            { r: null, title: 'Attendance Shortage Warning', msg: 'Several students have attendance below 75%. Check the Risk Predictor.', type: 'warning', pri: 'high' },
            { r: null, title: 'CS101 Class Cancelled', msg: 'CS101 class today has been cancelled. Dr. Rajesh Kumar will reschedule.', type: 'alert', pri: 'high' },
            // Students
            { r: 'student@university.edu', title: 'Attendance Marked — CS101', msg: 'Your CS101 attendance has been recorded as ✅ Present.', type: 'attendance', pri: 'low' },
            { r: 'student@university.edu', title: 'Low Attendance Alert — CS201', msg: 'Your CS201 attendance is 77%. Minimum required is 75%. Please attend regularly.', type: 'alert', pri: 'high' },
            { r: 'divya.menon@university.edu', title: 'Critical Attendance — BIO101', msg: 'Your BIO101 attendance is 55% — critically low. You risk being barred from exams.', type: 'alert', pri: 'high' },
            { r: 'keerthika.g@university.edu', title: 'Attendance Warning — ENG101', msg: 'Your ENG101 attendance is 60%. Attend all remaining classes to avoid shortage.', type: 'warning', pri: 'high' },
            { r: 'arjun.nair@university.edu', title: 'Attendance Marked — CS301', msg: 'Your CS301 attendance has been recorded as ❌ Absent.', type: 'alert', pri: 'medium' },
            { r: 'rohit.gupta@university.edu', title: 'Good Attendance — CHEM101', msg: 'Great job! Your CHEM101 attendance is 80%. Keep it up!', type: 'success', pri: 'low' },
            { r: 'aishwarya.shetty@university.edu', title: 'Low Attendance — CS201', msg: 'Your CS201 attendance is 72% — below the 75% threshold. Attend all upcoming classes.', type: 'warning', pri: 'high' },
            // Parents
            { r: 'parent.shetty@gmail.com', title: 'Child Linked: Aishwarya Shetty', msg: 'Aishwarya Shetty (STU001) is linked to your account. Monitor their attendance in the portal.', type: 'info', pri: 'medium' },
            { r: 'parent.shetty@gmail.com', title: 'Attendance Alert — Your Child', msg: "Aishwarya Shetty's CS201 attendance has dropped to 72%. Please encourage regular attendance.", type: 'warning', pri: 'high' },
            { r: 'parent.menon@gmail.com', title: 'Child Linked: Divya Menon', msg: 'Divya Menon (STU006) is linked to your account.', type: 'info', pri: 'medium' },
            { r: 'parent.menon@gmail.com', title: 'Critical Attendance — Your Child', msg: "Divya Menon's BIO101 attendance is critically low at 55%. Immediate action required.", type: 'alert', pri: 'high' },
            { r: 'parent.gupta@gmail.com', title: 'Child Linked: Rohit Gupta', msg: 'Rohit Gupta (STU007) is linked to your account.', type: 'info', pri: 'medium' },
            { r: 'parent.nambiar@gmail.com', title: 'Child Linked: Meera Nambiar', msg: 'Meera Nambiar (STU008) is linked to your account.', type: 'info', pri: 'medium' },
            { r: 'parent.nambiar@gmail.com', title: 'Good Attendance — Your Child', msg: 'Meera Nambiar is maintaining 90%+ attendance across all courses. Great work!', type: 'success', pri: 'low' },
        ];

        for (const n of NOTIFS) {
            const recipientId = n.r ? (emailToId[n.r] || null) : null;
            try {
                // Avoid duplicate broadcast notifications
                const dup = await getQuery(
                    'SELECT id FROM notifications WHERE title = ? AND recipient_id IS ?',
                    [n.title, recipientId]
                );
                if (dup) continue;
                await runQuery(
                    'INSERT INTO notifications (title,message,type,priority,sender_id,recipient_id) VALUES (?,?,?,?,?,?)',
                    [n.title, n.msg, n.type, n.pri, adminId || null, recipientId]
                );
            } catch (e) { /* ignore */ }
        }

        console.log('✅ Auto-seed complete');
    } catch (err) {
        console.error('❌ Auto-seed error:', err.message);
    }
}

module.exports = autoSeed;
