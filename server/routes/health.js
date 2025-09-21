const express = require('express');
const router = express.Router();
const os = require('os');

// Health check endpoint
router.get('/', (req, res) => {
  const healthData = {
    success: true,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      system: Math.round(os.totalmem() / 1024 / 1024)
    },
    cpu: os.loadavg(),
    platform: os.platform(),
    version: process.version,
    environment: process.env.NODE_ENV || 'development'
  };

  res.json(healthData);
});

// Detailed system info (for monitoring)
router.get('/detailed', (req, res) => {
  const detailed = {
    success: true,
    system: {
      platform: os.platform(),
      arch: os.arch(),
      release: os.release(),
      hostname: os.hostname(),
      uptime: os.uptime(),
      loadavg: os.loadavg(),
      totalmem: os.totalmem(),
      freemem: os.freemem(),
      cpus: os.cpus().length
    },
    process: {
      pid: process.pid,
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.version,
      versions: process.versions
    },
    timestamp: new Date().toISOString()
  };

  res.json(detailed);
});

module.exports = router;