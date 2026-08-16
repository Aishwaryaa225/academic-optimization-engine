// API Constants
export const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// User Roles
export const ROLES = {
  ADMIN: 'admin',
  FACULTY: 'faculty',
  STUDENT: 'student'
};

// Attendance Status
export const ATTENDANCE_STATUS = {
  PRESENT: 'present',
  ABSENT: 'absent',
  LATE: 'late'
};

// Notification Types
export const NOTIFICATION_TYPES = {
  INFO: 'info',
  WARNING: 'warning',
  ALERT: 'alert',
  SUCCESS: 'success'
};

// Course Status
export const COURSE_STATUS = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  COMPLETED: 'Completed'
};

// Room Status
export const ROOM_STATUS = {
  AVAILABLE: 'Available',
  OCCUPIED: 'Occupied',
  MAINTENANCE: 'Maintenance'
};

// Class Types
export const CLASS_TYPES = {
  LECTURE: 'lecture',
  LAB: 'lab',
  TUTORIAL: 'tutorial',
  SEMINAR: 'seminar'
};

// Days of Week
export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday', 
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

// Time Slots
export const TIME_SLOTS = [
  '08:00-09:30',
  '09:00-10:30',
  '10:45-12:15',
  '13:00-14:30',
  '14:00-15:30',
  '15:45-17:15',
  '17:30-19:00'
];

// Attendance Thresholds
export const ATTENDANCE_THRESHOLDS = {
  GOOD: 75,
  WARNING: 60,
  CRITICAL: 45
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 50
};

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'application/pdf']
};
