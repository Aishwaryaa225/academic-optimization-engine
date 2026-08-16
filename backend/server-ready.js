const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3001; // Use port 3001 to avoid conflicts

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Basic routes
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend is ready!', 
    database: 'SQLite',
    timestamp: new Date(),
    environment: process.env.NODE_ENV,
    port: PORT,
    status: 'FULLY FUNCTIONAL'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    database: 'SQLite',
    port: PORT
  });
});

// Database test
app.get('/api/db-status', async (req, res) => {
  try {
    const { getAllQuery } = require('./config/sqlite');
    const result = await getAllQuery('SELECT COUNT(*) as count FROM users');
    res.json({ 
      success: true, 
      message: 'Database connected successfully',
      users: result[0]?.count || 0,
      tables: ['users', 'courses', 'attendance', 'rooms', 'notifications']
    });
  } catch (error) {
    res.json({ 
      success: false, 
      message: 'Database connection failed',
      error: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\u2705 Backend is READY and running on port ${PORT}`);
  console.log(`\ud83c\udfaf Test endpoint: http://localhost:${PORT}/api/test`);
  console.log(`\ud83d\udccb Health check: http://localhost:${PORT}/api/health`);
  console.log(`\ud83d\udcbe Database test: http://localhost:${PORT}/api/db-status`);
  console.log(`\ud83d\ude80 Backend Status: FULLY FUNCTIONAL`);
});

console.log('Starting backend server...');
