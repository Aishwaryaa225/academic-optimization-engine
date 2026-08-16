/**
 * SQLite Seeder — creates the three test users in academic_engine.db
 * Run with: node backend/utils/seedSQLite.js
 */

const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'academic_engine.db');
const db = new sqlite3.Database(dbPath);

const run = (sql, params = []) =>
    new Promise((res, rej) => db.run(sql, params, function (err) { err ? rej(err) : res(this); }));

const get = (sql, params = []) =>
    new Promise((res, rej) => db.get(sql, params, (err, row) => { err ? rej(err) : res(row); }));

const seed = async () => {
    // Ensure users table exists
    await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'student',
      roll_number TEXT,
      department TEXT,
      semester INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    const users = [
        { name: 'Admin User', email: 'admin@university.edu', password: 'admin123', role: 'admin', department: 'Administration', semester: null },
        { name: 'Dr. Sarah Johnson', email: 'faculty@university.edu', password: 'faculty123', role: 'faculty', department: 'Computer Science', semester: null },
        { name: 'John Doe', email: 'student@university.edu', password: 'student123', role: 'student', department: 'Computer Science', semester: 1 },
    ];

    console.log('Seeding test users into SQLite...\n');

    for (const u of users) {
        const existing = await get('SELECT id FROM users WHERE email = ?', [u.email]);
        if (existing) {
            console.log(`Already exists, skipping: ${u.email}`);
            continue;
        }
        const hashed = await bcrypt.hash(u.password, 10);
        await run(
            'INSERT INTO users (name, email, password, role, department, semester) VALUES (?, ?, ?, ?, ?, ?)',
            [u.name, u.email, hashed, u.role, u.department, u.semester]
        );
        console.log(`Created: ${u.email}  (${u.role})  password: ${u.password}`);
    }

    console.log('\nLogin Credentials:');
    console.log('  Admin:   admin@university.edu   / admin123   -> role: Administrator');
    console.log('  Faculty: faculty@university.edu / faculty123 -> role: Faculty');
    console.log('  Student: student@university.edu / student123 -> role: Student');

    db.close(() => {
        console.log('\nDone.');
        process.exit(0);
    });
};

seed().catch(err => {
    console.error('Seeding failed:', err);
    db.close(() => process.exit(1));
});
