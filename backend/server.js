process.on('uncaughtException', (err) => {
  console.error('❌ UNCAUGHT EXCEPTION:', err.message);
  console.error(err.stack);
});

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const logger = require('./utils/logger');
const auditLog = require('./middleware/auditLog');
const errorHandler = require('./middleware/errorHandler');
const app = express();

// ── Core middleware ────────────────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:3000',
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Render health checks)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    // Allow any Render subdomain
    if (origin.endsWith('.onrender.com')) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));
app.use(auditLog); // ← audit every mutating request

// ── SQLite ─────────────────────────────────────────────────────────────────
try {
  require('./config/sqlite');
  console.log('✅ SQLite loaded');
  // Auto-seed demo data (parents, links, notifications) if DB is empty
  setTimeout(async () => {
    try {
      const autoSeed = require('./utils/autoSeed');
      await autoSeed();
    } catch (e) {
      console.warn('⚠️  Auto-seed skipped:', e.message);
    }
  }, 1500); // wait 1.5s for DB tables to initialise
} catch (err) {
  console.warn('⚠️  SQLite skipped:', err.message);
}

// ── Auth routes (always available) ────────────────────────────────────────
try {
  app.use('/api/auth', require('./routes/authRoutes'));
  console.log('✅ Auth routes loaded');
} catch (err) {
  console.error('❌ Auth routes failed:', err.message);
}

// ── Optional routes ────────────────────────────────────────────────────────
const routes = [
  ['/api/students', './routes/studentRoutes'],
  ['/api/courses', './routes/courseRoutes'],
  ['/api/faculty', './routes/facultyRoutes'],
  ['/api/attendance', './routes/attendanceRoutes'],
  ['/api/rooms', './routes/roomRoutes'],
  ['/api/notifications', './routes/notificationRoutes'],
  ['/api/schedules', './routes/scheduleRoutes'],
  ['/api/dashboard', './routes/dashboardRoutes'],
  ['/api/database', './routes/databaseRoutes'],
  ['/api/risk', './routes/riskRoutes'],
  ['/api/timetable', './routes/timetableRoutes'],
  ['/api/substitutes', './routes/substituteRoutes'],
  ['/api/heatmap', './routes/heatmapRoutes'],
  ['/api/audit', './routes/auditRoutes'],
  ['/api/parent', './routes/parentRoutes'],
];

for (const [path, file] of routes) {
  try {
    app.use(path, require(file));
    console.log(`✅ ${path}`);
  } catch (err) {
    console.warn(`⚠️  ${path} skipped: ${err.message}`);
    app.use(path, (req, res) =>
      res.status(503).json({ success: false, error: `${path} temporarily unavailable` })
    );
  }
}

// ── Health & test ──────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));
app.get('/favicon.ico', (req, res) => res.status(204).end());
app.get('/api/test', (req, res) => res.json({ message: 'Backend is working!', timestamp: new Date() }));

// ── Serve built React frontend (for mobile/LAN access) ────────────────────
const path = require('path');
const fs = require('fs');
const frontendBuild = path.join(__dirname, '..', 'frontend', 'build');
if (fs.existsSync(frontendBuild)) {
  app.use(express.static(frontendBuild));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendBuild, 'index.html'));
    }
  });
  console.log('✅ Serving frontend build from /frontend/build');
}

// ── 404 — must come after all routes and static files ─────────────────────
app.use((req, res) =>
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.path}` })
);

// ── Global error handler — must be last ───────────────────────────────────
app.use(errorHandler);

// ── Start ──────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✅ Server running on http://localhost:${PORT}`);
  console.log(`   Network access: http://<your-ip>:${PORT}`);
  console.log(`   Test: http://localhost:${PORT}/api/test\n`);
});

// ── Socket.io ──────────────────────────────────────────────────────────────
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

io.on('connection', (socket) => {
  socket.on('send_notification', (data) => {
    io.emit('notification', { ...data, timestamp: new Date() });
  });
  socket.on('disconnect', () => { });
});
