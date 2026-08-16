import api from './api';

export const courseService = {
  // Get all courses
  getAllCourses: async () => {
    const response = await api.get('/courses');
    return response.data;
  },

  // Get course by ID
  getCourseById: async (id) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  // Create new course
  createCourse: async (courseData) => {
    const response = await api.post('/courses', courseData);
    return response.data;
  },

  // Update course
  updateCourse: async (id, courseData) => {
    const response = await api.put(`/courses/${id}`, courseData);
    return response.data;
  },

  // Delete course
  deleteCourse: async (id) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },

  // Enroll student in course
  enrollStudent: async (courseId, studentId) => {
    const response = await api.post(`/courses/${courseId}/enroll`, { studentId });
    return response.data;
  },

  // Remove student from course
  removeStudent: async (courseId, studentId) => {
    const response = await api.delete(`/courses/${courseId}/students/${studentId}`);
    return response.data;
  },

  // Get courses for faculty
  getFacultyCourses: async (facultyId) => {
    const response = await api.get(`/courses/faculty/${facultyId}`);
    return response.data;
  },

  // Get courses for student
  getStudentCourses: async (studentId) => {
    const response = await api.get(`/courses/student/${studentId}`);
    return response.data;
  }
};
