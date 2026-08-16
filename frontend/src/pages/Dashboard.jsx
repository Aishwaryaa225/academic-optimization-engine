import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Users, BookOpen, Calendar, TrendingUp, Bell, Award, Clock,
  AlertTriangle, DoorOpen, UserCheck, Shield, Database, LogOut,
  BarChart2, Home, Baby, KeyRound
} from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
  const { user, logout, hasPermission, isAdmin, isFaculty, isStudent, isParent } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalFaculty: 0,
    attendanceRate: 95,
    roomsOccupied: 0,
    roomsAvailable: 8,
    pendingNotifications: 3,
    upcomingClasses: 0,
  });

  const [studentRisk, setStudentRisk] = useState([]);
  const [riskLoading, setRiskLoading] = useState(false);

  // Change password state
  const [showPwModal, setShowPwModal] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const handleChangePassword = async () => {
    setPwError('');
    if (!pwForm.current || !pwForm.next || !pwForm.confirm) { setPwError('All fields are required.'); return; }
    if (pwForm.next !== pwForm.confirm) { setPwError('New passwords do not match.'); return; }
    if (pwForm.next.length < 8) { setPwError('Password must be at least 8 characters.'); return; }
    if (!/[A-Z]/.test(pwForm.next)) { setPwError('Password must contain at least one uppercase letter.'); return; }
    if (!/[0-9]/.test(pwForm.next)) { setPwError('Password must contain at least one number.'); return; }
    try {
      setPwSaving(true);
      await api.put('/api/auth/change-password', { currentPassword: pwForm.current, newPassword: pwForm.next });
      setPwSuccess('Password changed successfully!');
      setPwForm({ current: '', next: '', confirm: '' });
      setTimeout(() => { setShowPwModal(false); setPwSuccess(''); }, 2000);
    } catch (err) {
      setPwError(err.response?.data?.error || 'Failed to change password.');
    } finally {
      setPwSaving(false);
    }
  };

  // Fetch real stats from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [stuRes, courseRes, facRes] = await Promise.all([
          api.get('/api/students').catch(() => ({ data: { data: [] } })),
          api.get('/api/courses').catch(() => ({ data: { data: [] } })),
          api.get('/api/faculty').catch(() => ({ data: { data: [] } })),
        ]);
        setStats(prev => ({
          ...prev,
          totalStudents: stuRes.data.data?.length || 0,
          totalCourses: courseRes.data.data?.length || 0,
          totalFaculty: facRes.data.data?.length || 0,
        }));
      } catch (_) { }
    };
    fetchStats();
  }, []);

  // Fetch student risk for the alert banner
  useEffect(() => {
    if (isStudent() && user?.id) {
      setRiskLoading(true);
      api.get(`/api/risk/student/${user.id}`)
        .then(res => setStudentRisk(res.data.data || []))
        .catch(() => setStudentRisk([]))
        .finally(() => setRiskLoading(false));
    }
  }, [user?.id]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const welcomeMessage = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // ── Feature box definition ───────────────────────────────────────────────
  // Each box: { title, desc, icon, gradient, textColor, link, stat, show }
  const allBoxes = [
    {
      title: 'Attendance',
      desc: 'Track and manage student attendance for all courses',
      icon: Calendar,
      gradient: 'from-[#800020] to-[#5C001A]',
      textColor: 'text-[#800020]',
      link: '/attendance',
      stat: `${stats.attendanceRate}% Rate`,
      show: hasPermission('mark_attendance') || hasPermission('view_attendance'),
    },
    {
      title: 'Courses',
      desc: 'View academic courses, schedules, and enrollment',
      icon: BookOpen,
      gradient: 'from-[#800020] to-[#5C001A]',
      textColor: 'text-[#800020]',
      link: '/courses',
      stat: `${stats.totalCourses} Active Courses`,
      show: hasPermission('manage_courses') || hasPermission('view_reports') || isStudent(),
    },
    {
      title: 'Rooms',
      desc: 'View classroom allocations and availability',
      icon: DoorOpen,
      gradient: 'from-[#800020] to-[#5C001A]',
      textColor: 'text-[#800020]',
      link: '/rooms',
      stat: `${stats.roomsAvailable} Rooms Available`,
      show: hasPermission('allocate_rooms') || isStudent(),
    },
    {
      title: 'Notifications',
      desc: 'View and receive system notifications',
      icon: Bell,
      gradient: 'from-[#800020] to-[#5C001A]',
      textColor: 'text-[#800020]',
      link: '/notifications',
      stat: `${stats.pendingNotifications} Pending`,
      show: hasPermission('send_notifications') || hasPermission('receive_notifications') || isStudent(),
    },
    {
      title: 'Schedule',
      desc: 'View class timetable, rooms and instructors',
      icon: Clock,
      gradient: 'from-[#800020] to-[#5C001A]',
      textColor: 'text-[#800020]',
      link: '/schedule',
      stat: `${stats.totalCourses} Classes This Week`,
      show: !isParent(),
    },
    {
      title: 'Faculty',
      desc: 'Manage faculty members and assignments',
      icon: Award,
      gradient: 'from-[#800020] to-[#5C001A]',
      textColor: 'text-[#800020]',
      link: '/faculty',
      stat: `${stats.totalFaculty} Faculty Members`,
      show: hasPermission('manage_faculty'),
    },
    {
      title: 'Students',
      desc: 'Manage student records and information',
      icon: Users,
      gradient: 'from-[#800020] to-[#5C001A]',
      textColor: 'text-[#800020]',
      link: '/students',
      stat: `${stats.totalStudents} Total Students`,
      show: hasPermission('manage_students'),
    },
    {
      title: 'Risk Predictor',
      desc: 'View attendance risk across all students and courses',
      icon: TrendingUp,
      gradient: 'from-red-700 to-red-900',
      textColor: 'text-red-700',
      link: '/risk',
      stat: 'Predict before it\'s too late',
      show: hasPermission('view_reports') && !isStudent(),
    },
    {
      title: 'My Attendance Risk',
      desc: 'Check your attendance status and shortage warnings per course',
      icon: TrendingUp,
      gradient: 'from-red-600 to-red-800',
      textColor: 'text-red-700',
      link: '/risk',
      stat: riskLoading
        ? 'Loading...'
        : studentRisk.filter(r => r.risk === 'critical').length > 0
          ? `🔴 ${studentRisk.filter(r => r.risk === 'critical').length} Critical course(s)`
          : studentRisk.filter(r => r.risk === 'high').length > 0
            ? `🟠 ${studentRisk.filter(r => r.risk === 'high').length} High Risk course(s)`
            : studentRisk.length > 0
              ? '✅ All courses on track'
              : 'No attendance data yet',
      show: isStudent(),
    },
    {
      title: 'Timetable',
      desc: 'Auto-generate conflict-free weekly schedules',
      icon: Calendar,
      gradient: 'from-indigo-600 to-indigo-800',
      textColor: 'text-indigo-700',
      link: '/timetable',
      stat: 'Smart scheduling engine',
      show: hasPermission('manage_courses') || isStudent(),
    },
    {
      title: 'Substitutes',
      desc: 'Find available faculty to cover cancelled classes',
      icon: UserCheck,
      gradient: 'from-teal-600 to-teal-800',
      textColor: 'text-teal-700',
      link: '/substitutes',
      stat: 'Instant availability check',
      show: hasPermission('manage_faculty'),
    },
    {
      title: 'Room Heatmap',
      desc: 'Visual room utilisation across the week',
      icon: BarChart2,
      gradient: 'from-orange-600 to-orange-800',
      textColor: 'text-orange-700',
      link: '/heatmap',
      stat: 'Spot underused spaces instantly',
      show: hasPermission('allocate_rooms'),
    },
    {
      title: 'Audit Trail',
      desc: 'Full log of every data change in the system',
      icon: Shield,
      gradient: 'from-gray-700 to-gray-900',
      textColor: 'text-gray-700',
      link: '/audit',
      stat: 'Who changed what and when',
      show: isAdmin(),
    },
    {
      title: 'Database',
      desc: 'View and manage the SQLite database',
      icon: Database,
      gradient: 'from-slate-600 to-slate-800',
      textColor: 'text-slate-700',
      link: '/database',
      stat: 'academic_engine.db',
      show: hasPermission('manage_database'),
    },
    {
      title: 'Parent Portal',
      desc: 'Monitor your child\'s attendance, risk status, and course progress',
      icon: Baby,
      gradient: 'from-pink-600 to-pink-800',
      textColor: 'text-pink-700',
      link: '/parent',
      stat: 'Child attendance monitoring',
      show: isParent() || isAdmin(),
    },
  ];

  const visibleBoxes = allBoxes.filter(b => b.show);

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">

      {/* Welcome Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-[#800020] mb-1">
          {welcomeMessage()}, {user?.name || 'User'}! 👋
        </h2>
        <p className="text-gray-500 text-sm">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Student Attendance Risk Alert Banner */}
      {isStudent() && !riskLoading && studentRisk.filter(r => r.risk === 'critical' || r.risk === 'high').length > 0 && (
        <div
          className="rounded-2xl border-2 border-red-300 bg-red-50 p-5 cursor-pointer hover:bg-red-100 transition-colors"
          onClick={() => navigate('/risk')}
        >
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-7 h-7 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-bold text-red-800 text-lg mb-1">⚠️ Attendance Shortage Warning</h3>
              <p className="text-red-700 text-sm mb-3">
                You have attendance issues in{' '}
                <strong>{studentRisk.filter(r => r.risk === 'critical' || r.risk === 'high').length}</strong>{' '}
                course(s) that need immediate attention.
              </p>
              <div className="space-y-2">
                {studentRisk.filter(r => r.risk === 'critical' || r.risk === 'high').slice(0, 3).map((r, i) => (
                  <div key={i} className="flex items-center justify-between bg-white rounded-lg px-4 py-2 border border-red-200">
                    <div>
                      <span className="font-semibold text-gray-800 text-sm">{r.course_code}</span>
                      <span className="text-gray-500 text-sm ml-2">— {r.course_name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-bold ${r.risk === 'critical' ? 'text-red-700' : 'text-orange-600'}`}>
                        {r.attendance_pct}%
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${r.risk === 'critical' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                        {r.risk === 'critical' ? '🔴 Critical' : '🟠 High Risk'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feature Boxes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">

        {visibleBoxes.map((box) => {
          const Icon = box.icon;
          return (
            <div
              key={box.link}
              onClick={() => navigate(box.link)}
              className="feature-box cursor-pointer transform hover:scale-105 transition-all duration-300 w-full"
            >
              <div className={`bg-gradient-to-br ${box.gradient} rounded-t-2xl p-6 text-center`}>
                <Icon className="w-16 h-16 text-white mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white">{box.title}</h3>
              </div>
              <div className="bg-white rounded-b-2xl p-6 shadow-lg border border-gray-200">
                <p className="text-gray-600 mb-4">{box.desc}</p>
                <div className={`text-sm font-semibold ${box.textColor}`}>{box.stat}</div>
              </div>
            </div>
          );
        })}

        {/* Profile & Logout box — always visible */}
        <div className="feature-box w-full">
          <div className="bg-gradient-to-br from-gray-600 to-gray-800 rounded-t-2xl p-6 text-center">
            <Users className="w-16 h-16 text-white mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white">My Profile</h3>
          </div>
          <div className="bg-white rounded-b-2xl p-6 shadow-lg border border-gray-200">
            <div className="space-y-2 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Name</span>
                <span className="font-semibold text-gray-800">{user?.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Role</span>
                <span className="font-semibold text-gray-800 capitalize">{user?.role}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Department</span>
                <span className="font-semibold text-gray-800">{user?.department || '—'}</span>
              </div>
              {user?.role === 'student' && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Semester</span>
                  <span className="font-semibold text-gray-800">{user?.semester || '—'}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Email</span>
                <span className="font-semibold text-gray-800 text-xs truncate max-w-[160px]">{user?.email}</span>
              </div>
            </div>
            <button
              onClick={() => { setShowPwModal(true); setPwError(''); setPwSuccess(''); }}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors mb-2"
            >
              <KeyRound className="w-4 h-4" />
              Change Password
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

      </div>

      {/* Change Password Modal */}
      {showPwModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-[#800020] to-[#A52A2A] px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <KeyRound className="w-5 h-5" />Change Password
                </h3>
                <p className="text-white/70 text-xs mt-0.5">Min 8 chars, 1 uppercase, 1 number</p>
              </div>
              <button onClick={() => setShowPwModal(false)} className="text-white/70 hover:text-white text-xl font-bold">✕</button>
            </div>
            <div className="p-6 space-y-4">
              {pwSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm font-medium">
                  ✅ {pwSuccess}
                </div>
              )}
              {pwError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                  {pwError}
                </div>
              )}
              <div>
                <label className="form-label text-xs">Current Password</label>
                <input type="password" className="form-input" placeholder="Enter current password"
                  value={pwForm.current} onChange={e => setPwForm({ ...pwForm, current: e.target.value })} />
              </div>
              <div>
                <label className="form-label text-xs">New Password</label>
                <input type="password" className="form-input" placeholder="Min 8 chars, 1 uppercase, 1 number"
                  value={pwForm.next} onChange={e => setPwForm({ ...pwForm, next: e.target.value })} />
              </div>
              <div>
                <label className="form-label text-xs">Confirm New Password</label>
                <input type="password" className="form-input" placeholder="Repeat new password"
                  value={pwForm.confirm} onChange={e => setPwForm({ ...pwForm, confirm: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowPwModal(false)} className="btn btn-secondary flex-1">Cancel</button>
                <button onClick={handleChangePassword} disabled={pwSaving}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                  {pwSaving ? <div className="loading-spinner w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
                  {pwSaving ? 'Saving...' : 'Change Password'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats Bar */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center">
            <div className="text-3xl font-bold text-[#800020]">{stats.totalStudents}</div>
            <div className="text-sm text-gray-600">Total Students</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-3xl font-bold text-[#800020]">{stats.totalCourses}</div>
            <div className="text-sm text-gray-600">Active Courses</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-3xl font-bold text-[#800020]">{stats.totalFaculty}</div>
            <div className="text-sm text-gray-600">Faculty Members</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-3xl font-bold text-[#800020]">{stats.attendanceRate}%</div>
            <div className="text-sm text-gray-600">Attendance Rate</div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
