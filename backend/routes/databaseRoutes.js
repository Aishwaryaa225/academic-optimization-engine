const express = require('express');
const router = express.Router();
const databaseController = require('../controllers/databaseController');
const { protect } = require('../middleware/auth');

// All database routes require authentication
router.use(protect);

// Database status and statistics
router.get('/status', databaseController.getStatus);
router.get('/stats', databaseController.getStats);

// Database backup and restore
router.post('/backup', databaseController.backup);
router.post('/restore', databaseController.restore);

// Clear all data (dangerous operation)
router.delete('/clear', databaseController.clearAll);

// Duplicate management
router.get('/duplicates', databaseController.findDuplicates);
router.get('/duplicates/summary', databaseController.getDuplicateSummary);
router.post('/duplicates/remove', databaseController.removeDuplicates);
router.get('/duplicates/export', databaseController.exportDuplicates);

// Table browser — view actual rows from any table
router.get('/browse/:table', databaseController.browseTable);

// Download the raw SQLite database file
router.get('/backup/download', async (req, res) => {
    try {
        const path = require('path');
        const fs = require('fs');
        const dbPath = path.join(__dirname, '..', 'data', 'academic_engine.db');
        if (!fs.existsSync(dbPath)) {
            return res.status(404).json({ success: false, message: 'Database file not found' });
        }
        const filename = `academic_engine_${new Date().toISOString().split('T')[0]}.db`;
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.sendFile(dbPath);
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
