const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Logger utility
const logger = {
  info: (message, meta = {}) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message,
      ...meta
    };
    
    console.log(JSON.stringify(logEntry));
    writeToFile('info.log', logEntry);
  },

  error: (message, error = null) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'ERROR',
      message,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : null
    };
    
    console.error(JSON.stringify(logEntry));
    writeToFile('error.log', logEntry);
  },

  warn: (message, meta = {}) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'WARN',
      message,
      ...meta
    };
    
    console.warn(JSON.stringify(logEntry));
    writeToFile('warn.log', logEntry);
  },

  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      const logEntry = {
        timestamp: new Date().toISOString(),
        level: 'DEBUG',
        message,
        ...meta
      };
      
      console.debug(JSON.stringify(logEntry));
      writeToFile('debug.log', logEntry);
    }
  },

  // Log API requests
  api: (req, res, next) => {
    const startTime = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const logEntry = {
        timestamp: new Date().toISOString(),
        level: 'API',
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        userAgent: req.get('User-Agent'),
        ip: req.ip || req.connection.remoteAddress,
        userId: req.user ? req.user.id : null
      };
      
      console.log(JSON.stringify(logEntry));
      writeToFile('api.log', logEntry);
    });
    
    next();
  }
};

// Write log entry to file
const writeToFile = (filename, logEntry) => {
  const logFilePath = path.join(logsDir, filename);
  const logLine = JSON.stringify(logEntry) + '\n';
  
  try {
    fs.appendFileSync(logFilePath, logLine);
  } catch (error) {
    console.error('Failed to write to log file:', error);
  }
};

module.exports = logger;
