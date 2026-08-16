const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const { connectDB } = require('./config/sqlite');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = socketIO(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Connect to database
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Make io accessible in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Basic test route
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'SQLite Backend is working!', 
    database: 'SQLite',
    timestamp: new Date(),
    environment: process.env.NODE_ENV
  });
});

// Database test route
app.get('/api/db-test', async (req, res) => {
  try {
    const { getAllQuery } = require('./config/sqlite');
    const result = await getAllQuery('SELECT COUNT(*) as count FROM users');
    res.json({ 
      success: true, 
      message: 'Database connection successful',
      users: result[0]?.count || 0
    });
  } catch (error) {
    res.json({ 
      success: false, 
      message: 'Database connection failed',
      error: error.message
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    database: 'SQLite'
  });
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

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\u2705 SQLite Backend running on port ${PORT}`);
  console.log(`\ud83c\udfaf Test endpoint: http://localhost:${PORT}/api/test`);
  console.log(`\ud83d\udd0d DB test endpoint: http://localhost:${PORT}/api/db-test`);
  console.log(`\ud83d\udccb Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\ud83d\udc94 Shutting down gracefully...');
  server.close(() => {
    console.log('\u2705 Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n\ud83d\udc94 SIGTERM received');
  server.close(() => {
    console.log('\u2705 Server closed');
    process.exit(0);
  });
});
