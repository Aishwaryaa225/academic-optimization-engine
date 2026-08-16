const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const hpp = require('hpp');

// Security middleware
const securityMiddleware = (app) => {
  // Set security headers - simplified version
  try {
    app.use(helmet({
      crossOriginEmbedderPolicy: false,
    }));
  } catch (error) {
    console.log('Helmet middleware setup error:', error.message);
    // Continue without helmet if it fails
  }

  // Rate limiting - simplified
  try {
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    });

    app.use('/api/', limiter);
  } catch (error) {
    console.log('Rate limiting setup error:', error.message);
    // Continue without rate limiting if it fails
  }

  // Data sanitization against XSS (basic implementation)
  app.use((req, res, next) => {
    if (req.body) {
      Object.keys(req.body).forEach(key => {
        if (typeof req.body[key] === 'string') {
          // Basic XSS protection - remove script tags and dangerous attributes
          req.body[key] = req.body[key]
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/on\w+="[^"]*"/gi, '')
            .replace(/javascript:/gi, '');
        }
      });
    }
    next();
  });

  // Prevent parameter pollution
  try {
    app.use(hpp({
      whitelist: ['sort', 'fields', 'page', 'limit'],
    }));
  } catch (error) {
    console.log('HPP middleware setup error:', error.message);
    // Continue without HPP if it fails
  }
};

module.exports = securityMiddleware;
