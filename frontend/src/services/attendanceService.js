import api from './api';

export const attendanceService = {
  // Get all attendance records
  getAllAttendance: async () => {
    const response = await api.get('/attendance');
    return response.data;
  },

  // Mark attendance
  markAttendance: async (attendanceData) => {
    const response = await api.post('/attendance/mark', attendanceData);
    return response.data;
  },

  // Get attendance by student
  getStudentAttendance: async (studentId) => {
    const response = await api.get(`/attendance/student/${studentId}`);
    return response.data;
  },

  // Get attendance by course
  getCourseAttendance: async (courseId) => {
    const response = await api.get(`/attendance/course/${courseId}`);
    return response.data;
  },

  // Get attendance percentage for student in course
  getAttendancePercentage: async (studentId, courseId) => {
    const response = await api.get(`/attendance/percentage/${studentId}/${courseId}`);
    return response.data;
  },

  // Update attendance record
  updateAttendance: async (id, attendanceData) => {
    const response = await api.put(`/attendance/${id}`, attendanceData);
    return response.data;
  },

  // Delete attendance record
  deleteAttendance: async (id) => {
    const response = await api.delete(`/attendance/${id}`);
    return response.data;
  },

  // Get attendance statistics
  getAttendanceStats: async (filters = {}) => {
    const response = await api.get('/attendance/stats', { params: filters });
    return response.data;
  },

  // Export attendance data
  exportAttendance: async (filters = {}) => {
    const response = await api.get('/attendance/export', { 
      params: filters,
      responseType: 'blob'
    });
    return response.data;
  }
};
