import api from './api';

export const facultyService = {
  // Get all faculty
  getAllFaculty: async () => {
    const response = await api.get('/faculty');
    return response.data;
  },

  // Get faculty by ID
  getFacultyById: async (id) => {
    const response = await api.get(`/faculty/${id}`);
    return response.data;
  },

  // Create new faculty
  createFaculty: async (facultyData) => {
    const response = await api.post('/faculty', facultyData);
    return response.data;
  },

  // Update faculty
  updateFaculty: async (id, facultyData) => {
    const response = await api.put(`/faculty/${id}`, facultyData);
    return response.data;
  },

  // Delete faculty
  deleteFaculty: async (id) => {
    const response = await api.delete(`/faculty/${id}`);
    return response.data;
  },

  // Get faculty by department
  getFacultyByDepartment: async (department) => {
    const response = await api.get(`/faculty/department/${department}`);
    return response.data;
  },

  // Assign course to faculty
  assignCourse: async (facultyId, courseId) => {
    const response = await api.post(`/faculty/${facultyId}/courses/${courseId}`);
    return response.data;
  },

  // Remove course from faculty
  removeCourse: async (facultyId, courseId) => {
    const response = await api.delete(`/faculty/${facultyId}/courses/${courseId}`);
    return response.data;
  },

  // Get faculty courses
  getFacultyCourses: async (facultyId) => {
    const response = await api.get(`/faculty/${facultyId}/courses`);
    return response.data;
  },

  // Update faculty status
  updateFacultyStatus: async (facultyId, status) => {
    const response = await api.put(`/faculty/${facultyId}/status`, { status });
    return response.data;
  }
};
