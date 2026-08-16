const express = require('express');
const cors = require('cors');

// Set environment variables
process.env.JWT_SECRET = 'your-secret-key-change-in-production';
process.env.JWT_EXPIRE = '7d';

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Basic routes
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend is working!', 
    database: 'SQLite',
    timestamp: new Date(),
    environment: 'development'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Auth routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Attendance routes
const attendanceRoutes = require('./routes/attendanceRoutes');
app.use('/api/attendance', attendanceRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Internal Server Error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\u2705 Backend running on port ${PORT}`);
  console.log(`\ud83c\udfaf Test endpoint: http://localhost:${PORT}/api/test`);
  console.log(`\ud83d\udccb Health check: http://localhost:${PORT}/api/health`);
});

console.log('Starting minimal backend server...');
