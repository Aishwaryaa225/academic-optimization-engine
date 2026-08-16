const path = require('path');

let db = null;
let dbAvailable = false;

// Try to load sqlite3 — it may not be installed yet
try {
  const sqlite3 = require('sqlite3').verbose();
  // In production (Render), use the mounted disk path or env variable
  // In development, use the local data folder
  const dbPath = process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.join(__dirname, '..', 'data', 'academic_engine.db');

  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error(`❌ SQLite connection error: ${err.message}`);
      dbAvailable = false;
    } else {
      console.log(`✅ SQLite connected: ${dbPath}`);
      dbAvailable = true;
      initializeDatabase();
    }
  });
} catch (err) {
  console.warn('⚠️  sqlite3 not installed — running without database. Run: npm install sqlite3');
  dbAvailable = false;
}

// Initialize database tables
const initializeDatabase = () => {
  db.run('PRAGMA foreign_keys = ON');

  db.run(`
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

  db.run(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      description TEXT,
      credits INTEGER DEFAULT 3,
      faculty_id INTEGER,
      room TEXT,
      schedule TEXT,
      total_classes INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (faculty_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late')),
      class_type TEXT DEFAULT 'lecture',
      marked_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
      FOREIGN KEY (marked_by) REFERENCES users(id),
      UNIQUE(student_id, course_id, date)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      building TEXT,
      capacity INTEGER NOT NULL,
      type TEXT DEFAULT 'classroom',
      equipment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL,
      priority TEXT DEFAULT 'medium',
      sender_id INTEGER,
      recipient_id INTEGER,
      read BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id) REFERENCES users(id),
      FOREIGN KEY (recipient_id) REFERENCES users(id)
    )
  `);

  db.run('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
  db.run('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)');
  db.run('CREATE INDEX IF NOT EXISTS idx_courses_code ON courses(code)');
  db.run('CREATE INDEX IF NOT EXISTS idx_attendance_student_course ON attendance(student_id, course_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date)');
  db.run('CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read)');

  // ── Parent-Student link table ────────────────────────────────────────────
  db.run(`
    CREATE TABLE IF NOT EXISTS parent_student (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_id  INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id)  REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(parent_id, student_id)
    )
  `);
  db.run('CREATE INDEX IF NOT EXISTS idx_parent_student_parent ON parent_student(parent_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_parent_student_student ON parent_student(student_id)');

  // ── Audit log table ──────────────────────────────────────────────────────
  db.run(`
    CREATE TABLE IF NOT EXISTS audit_log (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER,
      user_name   TEXT,
      user_role   TEXT,
      action      TEXT NOT NULL,
      entity      TEXT NOT NULL,
      entity_id   TEXT,
      method      TEXT NOT NULL,
      path        TEXT NOT NULL,
      payload     TEXT,
      ip_address  TEXT,
      status_code INTEGER,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);
  db.run('CREATE INDEX IF NOT EXISTS idx_audit_user    ON audit_log(user_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_audit_entity  ON audit_log(entity)');
  db.run('CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at)');

  console.log('✅ Database tables initialized');
};

// Stub helpers that reject gracefully when DB is unavailable
const noDb = () => Promise.reject(new Error('Database not available'));

const runQuery = (sql, params = []) => {
  if (!db) return noDb();
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      err ? reject(err) : resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

const getQuery = (sql, params = []) => {
  if (!db) return noDb();
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      err ? reject(err) : resolve(row);
    });
  });
};

const getAllQuery = (sql, params = []) => {
  if (!db) return noDb();
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      err ? reject(err) : resolve(rows);
    });
  });
};

const transaction = async (callback) => {
  if (!db) return noDb();
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION');
      const executeCallback = async () => {
        try {
          const result = await callback();
          db.run('COMMIT', (err) => (err ? reject(err) : resolve(result)));
        } catch (error) {
          db.run('ROLLBACK', () => reject(error));
        }
      };
      executeCallback();
    });
  });
};

const closeDB = () => {
  if (!db) return;
  db.close((err) => {
    if (err) console.error('❌ Error closing database:', err.message);
    else console.log('✅ Database connection closed');
  });
};

const isAvailable = () => dbAvailable;

process.on('SIGINT', closeDB);
process.on('SIGTERM', closeDB);

module.exports = { db, runQuery, getQuery, getAllQuery, transaction, closeDB, isAvailable };
