import api from './api';

export const roomService = {
  // Get all rooms
  getAllRooms: async () => {
    const response = await api.get('/rooms');
    return response.data;
  },

  // Get room by ID
  getRoomById: async (id) => {
    const response = await api.get(`/rooms/${id}`);
    return response.data;
  },

  // Create new room
  createRoom: async (roomData) => {
    const response = await api.post('/rooms', roomData);
    return response.data;
  },

  // Update room
  updateRoom: async (id, roomData) => {
    const response = await api.put(`/rooms/${id}`, roomData);
    return response.data;
  },

  // Delete room
  deleteRoom: async (id) => {
    const response = await api.delete(`/rooms/${id}`);
    return response.data;
  },

  // Get available rooms for time slot
  getAvailableRooms: async (timeSlot) => {
    const response = await api.get(`/rooms/available/${timeSlot}`);
    return response.data;
  },

  // Get room schedule
  getRoomSchedule: async (roomId) => {
    const response = await api.get(`/rooms/${roomId}/schedule`);
    return response.data;
  },

  // Update room status
  updateRoomStatus: async (roomId, status) => {
    const response = await api.put(`/rooms/${roomId}/status`, { status });
    return response.data;
  },

  // Get room statistics
  getRoomStats: async () => {
    const response = await api.get('/rooms/stats');
    return response.data;
  }
};
