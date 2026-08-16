import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export { AuthContext };

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Keep permissions in sync with the backend — single source of truth
const getPermissionsForRole = (role) => {
  const map = {
    admin: ['send_notifications', 'mark_attendance', 'view_reports', 'manage_system',
      'allocate_rooms', 'manage_students', 'manage_courses', 'manage_faculty', 'manage_database'],
    faculty: ['send_notifications', 'mark_attendance', 'view_reports', 'manage_system',
      'allocate_rooms', 'manage_students', 'manage_courses'],
    student: ['view_attendance', 'receive_notifications'],
    parent: ['view_child_attendance', 'receive_notifications'],
  };
  return map[role] || [];
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        // Always recompute permissions from role so they stay up to date
        const freshUser = { ...parsed, permissions: getPermissionsForRole(parsed.role) };
        localStorage.setItem('user', JSON.stringify(freshUser));
        setUser(freshUser);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setLoading(false);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setLoading(false);
      }
    } else if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const response = await api.get('/api/auth/me');
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user:', error);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, role, semester) => {
    try {
      const payload = {
        email, password, role,
        ...(role === 'student' && semester ? { semester: Number(semester) } : {})
      };

      // Use native fetch — falls back to relative URL in dev (proxy), absolute in prod
      const baseUrl = process.env.REACT_APP_API_URL || '';
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const response = { data: await res.json() };

      console.log('Login response:', response.data);

      if (response.data.success) {
        const { token, user, refreshToken } = response.data;
        // Always apply fresh permissions based on role
        const freshUser = { ...user, permissions: getPermissionsForRole(user.role) };

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(freshUser));

        if (refreshToken) {
          localStorage.setItem('refreshToken', refreshToken);
        }

        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(freshUser);

        return { success: true, user: freshUser };
      } else {
        return {
          success: false,
          error: response.data.error || response.data.message || 'Invalid credentials'
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          'Login failed. Please try again.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  // Role-based permission helpers
  const hasPermission = (permission) => {
    return user?.permissions?.includes(permission) || false;
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const isFaculty = () => {
    return user?.role === 'faculty';
  };

  const isStudent = () => {
    return user?.role === 'student';
  };

  const isParent = () => {
    return user?.role === 'parent';
  };

  const canSendNotifications = () => {
    return hasPermission('send_notifications');
  };

  const canMarkAttendance = () => {
    return hasPermission('mark_attendance');
  };

  const canViewReports = () => {
    return hasPermission('view_reports');
  };

  const canManageSystem = () => {
    return hasPermission('manage_system');
  };

  const canAllocateRooms = () => {
    return hasPermission('allocate_rooms');
  };

  const canManageStudents = () => {
    return hasPermission('manage_students');
  };

  const canManageCourses = () => {
    return hasPermission('manage_courses');
  };

  const canManageFaculty = () => {
    return hasPermission('manage_faculty');
  };

  const canManageDatabase = () => {
    return hasPermission('manage_database');
  };

  const value = {
    user,
    login,
    logout,
    loading,
    hasPermission,
    isAdmin,
    isFaculty,
    isStudent,
    isParent,
    canSendNotifications,
    canMarkAttendance,
    canViewReports,
    canManageSystem,
    canAllocateRooms,
    canManageStudents,
    canManageCourses,
    canManageFaculty,
    canManageDatabase
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
