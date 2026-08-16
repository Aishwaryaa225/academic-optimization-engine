import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Pages that only admin/faculty can access — students and parents are blocked
const ADMIN_FACULTY_ONLY = [
  '/students', '/faculty', '/substitutes',
  '/heatmap', '/audit', '/database'
];

// Timetable is viewable by students (read-only) — generate/save buttons
// are hidden from them via canManageCourses() inside TimetableGenerator.jsx

// Pages only admin can access
const ADMIN_ONLY = ['/audit', '/database'];

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-r-2 border-t-transparent border-[#800020]" />
      </div>
    );
  }

  // Not logged in → go to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const path = location.pathname;

  // Students and parents cannot access admin/faculty-only pages
  if ((user.role === 'student' || user.role === 'parent') && ADMIN_FACULTY_ONLY.includes(path)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Non-admins cannot access admin-only pages
  if (user.role !== 'admin' && ADMIN_ONLY.includes(path)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Parents can only access: dashboard, notifications, parent portal
  const PARENT_ALLOWED = ['/dashboard', '/notifications', '/parent', '/timetable', '/'];
  if (user.role === 'parent' && !PARENT_ALLOWED.some(p => path === p || path.startsWith(p + '/'))) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
