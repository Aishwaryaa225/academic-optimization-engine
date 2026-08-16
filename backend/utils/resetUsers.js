/**
 * Resets the three test users — deletes existing ones and recreates with fresh hashes.
 * Run with: node utils/resetUsers.js
 */

const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'academic_engine.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) { console.error('DB open error:', err.message); process.exit(1); }
});

const run = (sql, params = []) =>
    new Promise((res, rej) => db.run(sql, params, function (err) { err ? rej(err) : res(this); }));

const get = (sql, params = []) =>
    new Promise((res, rej) => db.get(sql, params, (err, row) => { err ? rej(err) : res(row); }));

const reset = async () => {
    // Ensure table exists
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

    console.log('Resetting test users...\n');

    for (const u of users) {
        // Delete existing user with this email
        await run('DELETE FROM users WHERE email = ?', [u.email]);

        // Hash password fresh
        const hashed = await bcrypt.hash(u.password, 10);

        // Insert clean record
        await run(
            'INSERT INTO users (name, email, password, role, department, semester) VALUES (?, ?, ?, ?, ?, ?)',
            [u.name, u.email, hashed, u.role, u.department, u.semester]
        );

        // Verify the hash works immediately
        const row = await get('SELECT password FROM users WHERE email = ?', [u.email]);
        const ok = await bcrypt.compare(u.password, row.password);
        console.log(`${ok ? '✅' : '❌'} ${u.email}  (${u.role})  hash verify: ${ok ? 'PASS' : 'FAIL'}`);
    }

    console.log('\nCredentials:');
    console.log('  admin@university.edu   / admin123   -> Administrator');
    console.log('  faculty@university.edu / faculty123 -> Faculty');
    console.log('  student@university.edu / student123 -> Student');

    db.close(() => { console.log('\nDone.'); process.exit(0); });
};

reset().catch(err => {
    console.error('Reset failed:', err);
    db.close(() => process.exit(1));
});
