import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, Users, Search, Clock, CheckCircle, X, AlertCircle, TrendingUp, ArrowLeft, Lock, Plus, Loader, Trash2, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Attendance = () => {
  const navigate = useNavigate();
  const { user, canMarkAttendance, isStudent, canManageCourses } = useAuth();

  const [attendance, setAttendance] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Mark attendance modal state
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [markCourseId, setMarkCourseId] = useState('');
  const [markDate, setMarkDate] = useState(new Date().toISOString().split('T')[0]);
  const [markRecords, setMarkRecords] = useState([]);

  // Add course modal state
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseForm, setCourseForm] = useState({ name: '', code: '', description: '', credits: '3', room: '', schedule: '' });
  const [courseSaving, setCourseSaving] = useState(false);
  const [courseError, setCourseError] = useState('');

  // ── Load ────────────────────────────────────────────────────────────────
  const fetchAll = async () => {
    try {
      setLoading(true);
      setError('');
      const [attRes, courseRes] = await Promise.all([
        api.get('/api/attendance'),
        api.get('/api/courses')
      ]);
      setAttendance(attRes.data.data || []);
      setCourses(courseRes.data.data || []);

      // Load students if faculty/admin
      if (!isStudent()) {
        const stuRes = await api.get('/api/students');
        setStudents(stuRes.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // ── Open mark modal ─────────────────────────────────────────────────────
  const openMarkModal = () => {
    // Pre-populate all students as "present"
    const records = students.map(s => ({ studentId: s.id, studentName: s.name, status: 'present' }));
    setMarkRecords(records);
    setMarkCourseId(courses[0]?.id || '');
    setMarkDate(new Date().toISOString().split('T')[0]);
    setShowMarkModal(true);
  };

  const updateRecordStatus = (studentId, status) => {
    setMarkRecords(prev => prev.map(r => r.studentId === studentId ? { ...r, status } : r));
  };

  // ── Submit attendance ───────────────────────────────────────────────────
  const handleMarkAttendance = async () => {
    if (!markCourseId) { setError('Please select a course.'); return; }
    if (!markRecords.length) { setError('No students to mark.'); return; }
    try {
      setSaving(true);
      setError('');
      await api.post('/api/attendance/mark', {
        courseId: markCourseId,
        date: markDate,
        records: markRecords.map(r => ({ studentId: r.studentId, status: r.status })),
        markedBy: user?.id
      });
      setShowMarkModal(false);
      showSuccess(`Attendance marked for ${markRecords.length} students!`);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setSaving(false);
    }
  };

  // ── Delete record ───────────────────────────────────────────────────────
  const handleDeleteRecord = async (id) => {
    if (!window.confirm('Delete this attendance record?')) return;
    try {
      await api.delete(`/api/attendance/${id}`);
      showSuccess('Record deleted.');
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete record');
    }
  };

  // ── Add course ──────────────────────────────────────────────────────────
  const handleAddCourse = async () => {
    setCourseError('');
    if (!courseForm.name || !courseForm.code) { setCourseError('Course name and code are required.'); return; }
    try {
      setCourseSaving(true);
      await api.post('/api/courses', {
        name: courseForm.name,
        code: courseForm.code.toUpperCase(),
        description: courseForm.description,
        credits: courseForm.credits ? parseInt(courseForm.credits) : 3,
        room: courseForm.room,
        schedule: courseForm.schedule,
      });
      setShowCourseModal(false);
      setCourseForm({ name: '', code: '', description: '', credits: '3', room: '', schedule: '' });
      showSuccess(`Course "${courseForm.code.toUpperCase()}" added successfully!`);
      await fetchAll(); // refresh courses list
    } catch (err) {
      setCourseError(err.response?.data?.message || 'Failed to add course');
    } finally {
      setCourseSaving(false);
    }
  };

  // ── Filter ──────────────────────────────────────────────────────────────
  const filteredAttendance = attendance.filter(record => {
    // Students: backend already returns only their own records — just apply course/status filters
    if (isStudent()) {
      const matchesCourse = selectedCourse === 'all' || String(record.course_id) === selectedCourse;
      const matchesStatus = selectedStatus === 'all' || record.status === selectedStatus;
      return matchesCourse && matchesStatus;
    }

    const matchesSearch =
      record.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.course_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.roll_number?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = selectedCourse === 'all' || String(record.course_id) === selectedCourse;
    const matchesStatus = selectedStatus === 'all' || record.status === selectedStatus;
    return matchesSearch && matchesCourse && matchesStatus;
  });

  const stats = {
    total: attendance.length,
    present: attendance.filter(a => a.status === 'present').length,
    late: attendance.filter(a => a.status === 'late').length,
    absent: attendance.filter(a => a.status === 'absent').length,
    rate: attendance.length > 0
      ? Math.round((attendance.filter(a => a.status === 'present' || a.status === 'late').length / attendance.length) * 100)
      : 0
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'text-green-600 bg-green-100';
      case 'late': return 'text-yellow-600 bg-yellow-100';
      case 'absent': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return <CheckCircle className="w-4 h-4" />;
      case 'late': return <Clock className="w-4 h-4" />;
      case 'absent': return <AlertCircle className="w-4 h-4" />;
      default: return <X className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in h-full overflow-y-auto">
      {/* Toasts */}
      {successMsg && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">{successMsg}</div>
      )}
      {error && !showMarkModal && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
          {error}<button onClick={() => setError('')} className="ml-2 font-bold">×</button>
        </div>
      )}

      {/* Header */}
      <div className="card sticky top-0 z-10">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button onClick={() => navigate('/')} className="p-2 text-white/80 hover:text-white transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center">
                  <Calendar className="w-6 h-6 mr-2" />Attendance Tracking
                </h2>
                <p className="text-white/80">Monitor and manage student attendance records</p>
              </div>
            </div>
            {canMarkAttendance() && (
              <div className="flex items-center gap-2">
                {canManageCourses() && (
                  <button onClick={() => { setCourseForm({ name: '', code: '', description: '', credits: '3', room: '', schedule: '' }); setCourseError(''); setShowCourseModal(true); }}
                    className="btn btn-secondary flex items-center space-x-2">
                    <BookOpen className="w-4 h-4" /><span>Add Course</span>
                  </button>
                )}
                <button onClick={openMarkModal} className="btn btn-accent flex items-center space-x-2">
                  <Plus className="w-4 h-4" /><span>Mark Attendance</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#800020]">{stats.rate}%</div>
            <div className="text-sm text-gray-600">Attendance Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{stats.present}</div>
            <div className="text-sm text-gray-600">Present</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">{stats.late}</div>
            <div className="text-sm text-gray-600">Late</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">{stats.absent}</div>
            <div className="text-sm text-gray-600">Absent</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      {!isStudent() && (
        <div className="p-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center space-x-4 flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input type="text" placeholder="Search students..." value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)} className="form-input pl-10 w-64" />
              </div>
              <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="form-input w-48">
                <option value="all">All Courses</option>
                {courses.map(c => <option key={c.id} value={String(c.id)}>{c.code} — {c.name}</option>)}
              </select>
              <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} className="form-input w-40">
                <option value="all">All Status</option>
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="absent">Absent</option>
              </select>
            </div>
            <div className="text-sm text-gray-500">{filteredAttendance.length} records</div>
          </div>
        </div>
      )}

      {/* Student filters */}
      {isStudent() && (
        <div className="flex flex-wrap items-center gap-4 px-1">
          <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="form-input w-52">
            <option value="all">All Courses</option>
            {[...new Map(attendance.map(a => [a.course_id, { id: a.course_id, code: a.course_code, name: a.course_name }])).values()]
              .map(c => <option key={c.id} value={String(c.id)}>{c.code} — {c.name}</option>)}
          </select>
          <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} className="form-input w-40">
            <option value="all">All Status</option>
            <option value="present">Present</option>
            <option value="late">Late</option>
            <option value="absent">Absent</option>
          </select>
          <span className="text-sm text-gray-500 ml-auto">{filteredAttendance.length} records</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 animate-spin text-[#800020]" />
          <span className="ml-3 text-gray-600">Loading attendance...</span>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />Attendance Records
            </h3>
            <span className="text-white/80">{filteredAttendance.length} records</span>
          </div>

          {filteredAttendance.length === 0 ? (
            <div className="text-center py-16">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records found</h3>
              {canMarkAttendance() ? (
                <>
                  <p className="text-gray-500 mb-4">Start by marking attendance for a class.</p>
                  <button onClick={openMarkModal} className="btn btn-primary">
                    <Users className="w-4 h-4 mr-2" />Mark Attendance
                  </button>
                </>
              ) : (
                <div className="flex items-center justify-center gap-2 text-gray-400 mt-2">
                  <Lock className="w-4 h-4" /><span className="text-sm">No records available</span>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead className="table-header">
                  <tr>
                    <th className="px-6 py-3 text-left">Student</th>
                    <th className="px-6 py-3 text-left">Course</th>
                    <th className="px-6 py-3 text-left">Date</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Marked By</th>
                    {canMarkAttendance() && <th className="px-6 py-3 text-left">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredAttendance.map(record => (
                    <tr key={record.id} className="table-row">
                      <td className="px-6 py-4">
                        <div className="font-medium">{record.student_name || '—'}</div>
                        <div className="text-sm text-gray-500">{record.roll_number || ''}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium">{record.course_code || '—'}</div>
                        <div className="text-sm text-gray-500">{record.course_name || ''}</div>
                      </td>
                      <td className="px-6 py-4">{record.date || '—'}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium gap-1 ${getStatusColor(record.status)}`}>
                          {getStatusIcon(record.status)}
                          <span className="capitalize">{record.status}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{record.marked_by_name || '—'}</td>
                      {canMarkAttendance() && (
                        <td className="px-6 py-4">
                          <button onClick={() => handleDeleteRecord(record.id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add Course Modal */}
      {showCourseModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowCourseModal(false); }}>
          <div className="modal-content max-h-[90vh] overflow-y-auto">
            <div className="card-header flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />Add New Course
                </h3>
                <p className="text-white/80 text-sm mt-1">Course will be available for attendance tracking</p>
              </div>
              <button onClick={() => setShowCourseModal(false)} className="p-2 text-white/80 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Course Name <span className="text-red-500">*</span></label>
                  <input type="text" className="form-input" placeholder="e.g. Data Structures"
                    value={courseForm.name}
                    onChange={e => setCourseForm({ ...courseForm, name: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Course Code <span className="text-red-500">*</span></label>
                  <input type="text" className="form-input" placeholder="e.g. CS201"
                    value={courseForm.code}
                    onChange={e => setCourseForm({ ...courseForm, code: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={2} placeholder="Optional course description"
                  value={courseForm.description}
                  onChange={e => setCourseForm({ ...courseForm, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="form-label">Credits</label>
                  <select className="form-input" value={courseForm.credits}
                    onChange={e => setCourseForm({ ...courseForm, credits: e.target.value })}>
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={String(n)}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Room</label>
                  <input type="text" className="form-input" placeholder="e.g. Room 101"
                    value={courseForm.room}
                    onChange={e => setCourseForm({ ...courseForm, room: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Schedule</label>
                  <input type="text" className="form-input" placeholder="e.g. Mon/Wed 10am"
                    value={courseForm.schedule}
                    onChange={e => setCourseForm({ ...courseForm, schedule: e.target.value })} />
                </div>
              </div>

              {courseError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />{courseError}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowCourseModal(false)} className="btn btn-secondary flex-1">
                  Cancel
                </button>
                <button onClick={handleAddCourse} disabled={courseSaving}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                  {courseSaving ? <Loader className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {courseSaving ? 'Adding...' : 'Add Course'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mark Attendance Modal */}
      {showMarkModal && (
        <div className="modal-overlay">
          <div className="modal-content max-h-[90vh] overflow-y-auto">
            <div className="card-header">
              <h3 className="text-xl font-semibold text-white">Mark Attendance</h3>
              <p className="text-white/80 mt-1">Select course, date, and set each student's status</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Course <span className="text-red-500">*</span></label>
                  <select className="form-input" value={markCourseId}
                    onChange={e => setMarkCourseId(e.target.value)}>
                    <option value="">Select Course</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Date</label>
                  <input type="date" className="form-input" value={markDate}
                    onChange={e => setMarkDate(e.target.value)} />
                </div>
              </div>

              {students.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                  No students found. Add students first.
                </p>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="form-label mb-0">Students ({markRecords.length})</label>
                    <div className="flex gap-2 text-xs">
                      <button onClick={() => setMarkRecords(prev => prev.map(r => ({ ...r, status: 'present' })))}
                        className="px-2 py-1 bg-green-100 text-green-700 rounded">All Present</button>
                      <button onClick={() => setMarkRecords(prev => prev.map(r => ({ ...r, status: 'absent' })))}
                        className="px-2 py-1 bg-red-100 text-red-700 rounded">All Absent</button>
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg divide-y">
                    {markRecords.map(record => (
                      <div key={record.studentId} className="flex items-center justify-between px-4 py-2">
                        <span className="text-sm font-medium text-gray-800">{record.studentName}</span>
                        <select
                          value={record.status}
                          onChange={e => updateRecordStatus(record.studentId, e.target.value)}
                          className={`text-sm border rounded px-2 py-1 ${record.status === 'present' ? 'border-green-300 text-green-700 bg-green-50' :
                            record.status === 'late' ? 'border-yellow-300 text-yellow-700 bg-yellow-50' :
                              'border-red-300 text-red-700 bg-red-50'
                            }`}
                        >
                          <option value="present">Present</option>
                          <option value="late">Late</option>
                          <option value="absent">Absent</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex space-x-3 pt-2">
                <button onClick={() => { setShowMarkModal(false); setError(''); }}
                  className="btn btn-secondary flex-1">Cancel</button>
                <button onClick={handleMarkAttendance} disabled={saving}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <Loader className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Submit Attendance'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
