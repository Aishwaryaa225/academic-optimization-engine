const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getChildren,
    getChildrenRisk,
    getChildAttendance,
    linkChild,
    unlinkChild,
    getAllLinks,
    getAllParents,
    adminLinkChild,
    adminUnlinkChild,
    adminUpdateLink,
} = require('../controllers/parentController');

// ── Admin + Faculty routes ─────────────────────────────────────────────────
router.get('/all-links', protect, authorize('admin', 'faculty'), getAllLinks);
router.get('/all-parents', protect, authorize('admin', 'faculty'), getAllParents);
router.post('/admin-link', protect, authorize('admin', 'faculty'), adminLinkChild);
router.put('/admin-link/:linkId', protect, authorize('admin', 'faculty'), adminUpdateLink);
router.delete('/admin-link/:linkId', protect, authorize('admin', 'faculty'), adminUnlinkChild);

// ── Parent + admin routes ──────────────────────────────────────────────────
router.get('/children', protect, authorize('parent', 'admin'), getChildren);
router.get('/risk', protect, authorize('parent', 'admin'), getChildrenRisk);
router.get('/child/:studentId/attendance', protect, authorize('parent', 'admin'), getChildAttendance);
router.post('/link', protect, authorize('parent', 'admin'), linkChild);
router.delete('/link/:studentId', protect, authorize('parent', 'admin'), unlinkChild);

module.exports = router;
