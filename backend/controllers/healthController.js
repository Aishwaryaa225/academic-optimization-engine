const logger = require('../utils/logger');
const { isAvailable } = require('../config/sqlite');

const healthController = {
  getHealth: async (req, res) => {
    try {
      const dbOk = isAvailable();
      const health = {
        status: dbOk ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        services: {
          database: dbOk ? 'ok' : 'unavailable',
          server: 'ok'
        }
      };
      res.status(200).json(health);
    } catch (error) {
      logger.error('Health check failed', error);
      res.status(503).json({ status: 'error', message: 'Health check failed' });
    }
  },

  getDetailedHealth: async (req, res) => {
    try {
      const dbOk = isAvailable();
      const health = {
        status: dbOk ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        system: {
          platform: process.platform,
          arch: process.arch,
          nodeVersion: process.version,
          memory: process.memoryUsage(),
        },
        services: {
          database: dbOk ? 'ok' : 'unavailable',
          server: 'ok'
        }
      };
      res.status(200).json(health);
    } catch (error) {
      logger.error('Detailed health check failed', error);
      res.status(503).json({ status: 'error', message: 'Detailed health check failed' });
    }
  }
};

module.exports = healthController;
