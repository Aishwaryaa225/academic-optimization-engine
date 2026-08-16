import api from './api';

export const notificationService = {
  // Get all notifications for user
  getNotifications: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  // Create notification
  createNotification: async (notificationData) => {
    const response = await api.post('/notifications', notificationData);
    return response.data;
  },

  // Mark notification as read
  markAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },

  // Delete notification
  deleteNotification: async (id) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },

  // Get unread count
  getUnreadCount: async () => {
    const response = await api.get('/notifications/unread/count');
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    const response = await api.put('/notifications/read-all');
    return response.data;
  },

  // Get notifications by type
  getNotificationsByType: async (type) => {
    const response = await api.get(`/notifications/type/${type}`);
    return response.data;
  },

  // Send bulk notifications
  sendBulkNotifications: async (notificationData, recipients) => {
    const response = await api.post('/notifications/bulk', {
      notificationData,
      recipients
    });
    return response.data;
  }
};
