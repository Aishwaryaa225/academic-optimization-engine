const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

// Get notifications for user
router.get('/', protect, notificationController.getNotifications);

// Create notification - only admin and faculty
router.post('/', protect, authorize('admin', 'faculty'), notificationController.createNotification);

// Mark notification as read
router.put('/:id/read', protect, notificationController.markAsRead);

// Mark ALL as read
router.put('/read-all/all', protect, notificationController.markAllAsRead);

// Delete notification
router.delete('/:id', protect, notificationController.deleteNotification);

// Get unread count
router.get('/unread/count', protect, notificationController.getUnreadCount);

module.exports = router;
