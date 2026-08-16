import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Edit, Trash2, Search, BookOpen, Users, Award, Calendar, ArrowLeft, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ── Constants ──────────────────────────────────────────────────────────────────
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const TIMES = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00',
];

const emptyForm = {
  name: '',
  code: '',
  description: '',
  credits: '',
  faculty_id: '',
  room: '',
  scheduleDays: [],
  scheduleTime: '09:00',
};

// ── Helpers ────────────────────────────────────────────────────────────────────
const formatTime12 = (t) => {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
};

const buildScheduleString = (days, time) => {
  if (!days || !days.length) return '';
  return `${days.join(', ')} - ${formatTime12(time)}`;
};

const parseScheduleString = (str) => {
  if (!str) return { days: [], time: '09:00' };
  const parts = str.split(' - ');
  const days = parts[0]
    ? parts[0].split(', ').map(d => d.trim()).filter(d => DAYS.includes(d))
    : [];
  let time = '09:00';
  if (parts[1]) {
    const match = parts[1].match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (match) {
      let h = parseInt(match[1]);
      const m = match[2];
      const ampm = match[3].toUpperCase();
      if (ampm === 'PM' && h !== 12) h += 12;
      if (ampm === 'AM' && h === 12) h = 0;
      time = `${String(h).padStart(2, '0')}:${m}`;
    }
  }
  return { days, time };
};

// ── Field ──────────────────────────────────────────────────────────────────────
// Defined OUTSIDE Courses so React never remounts it on re-render
const Field = ({ label, type = 'text', placeholder, value, onChange, required }) => (
  <div>
    <label className="form-label">
      {label}{required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <input
      type={type}
      className="form-input"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  </div>
);

// ── ModalForm ──────────────────────────────────────────────────────────────────
// Defined OUTSIDE Courses so React never remounts it on re-render
const ModalForm = ({ data, setData, onSubmit, onCancel, title, subtitle, saving, error, isEdit, facultyList }) => {
  const toggleDay = (day) => {
    const days = data.scheduleDays.includes(day)
      ? data.scheduleDays.filter(d => d !== day)
      : [...data.scheduleDays, day].sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b));
    setData({ ...data, scheduleDays: days });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content max-h-[90vh] overflow-y-auto">
        <div className="card-header">
          <h3 className="text-xl font-semibold text-white">{title}</h3>
          <p className="text-white/80 mt-1">{subtitle}</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Course Code" placeholder="CS101" value={data.code} required
              onChange={e => setData({ ...data, code: e.target.value })}
            />
            <Field
              label="Course Name" placeholder="Introduction to CS" value={data.name} required
              onChange={e => setData({ ...data, name: e.target.value })}
            />
          </div>

          <div>
            <label className="form-label">Description</label>
            <textarea
              className="form-input" rows="2" placeholder="Course description..."
              value={data.description}
              onChange={e => setData({ ...data, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Credits</label>
              <select
                className="form-input" value={data.credits}
                onChange={e => setData({ ...data, credits: e.target.value })}
              >
                <option value="">Select</option>
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Assign Faculty</label>
              <select
                className="form-input" value={data.faculty_id}
                onChange={e => setData({ ...data, faculty_id: e.target.value })}
              >
                <option value="">— Unassigned —</option>
                {facultyList.map(f => (
                  <option key={f.id} value={f.id}>{f.name}{f.department ? ` (${f.department})` : ''}</option>
                ))}
              </select>
            </div>
          </div>

          <Field
            label="Room" placeholder="Room A201" value={data.room}
            onChange={e => setData({ ...data, room: e.target.value })}
          />

          {/* Schedule Picker */}
          <div>
            <label className="form-label">Schedule</label>
            <div className="space-y-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
              <div>
                <p className="text-xs text-gray-500 mb-2 font-medium">Days</p>
                <div className="flex gap-2 flex-wrap">
                  {DAYS.map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${data.scheduleDays.includes(day)
                        ? 'bg-[#800020] text-white border-[#800020]'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-[#800020] hover:text-[#800020]'
                        }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-2 font-medium">Start Time</p>
                <select
                  className="form-input w-40"
                  value={data.scheduleTime}
                  onChange={e => setData({ ...data, scheduleTime: e.target.value })}
                >
                  {TIMES.map(t => (
                    <option key={t} value={t}>{formatTime12(t)}</option>
                  ))}
                </select>
              </div>

              {data.scheduleDays.length > 0 && (
                <p className="text-xs text-[#800020] font-medium">
                  📅 {buildScheduleString(data.scheduleDays, data.scheduleTime)}
                </p>
              )}
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex space-x-3 pt-2">
            <button onClick={onCancel} className="btn btn-secondary flex-1">Cancel</button>
            <button
              onClick={onSubmit} disabled={saving}
              className="btn btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {saving
                ? <Loader className="w-4 h-4 animate-spin" />
                : isEdit ? <Edit className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {saving ? 'Saving...' : isEdit ? 'Update Course' : 'Add Course'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Courses page ───────────────────────────────────────────────────────────────
const Courses = () => {
  const navigate = useNavigate();
  const { canManageCourses } = useAuth();

  const [courses, setCourses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [searchTerm, setSearchTerm] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [editFormData, setEditFormData] = useState(emptyForm);

  // ── Load ──────────────────────────────────────────────────────────────────
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError('');
      const [courseRes, facRes] = await Promise.all([
        api.get('/api/courses'),
        api.get('/api/faculty').catch(() => ({ data: { data: [] } })),
      ]);
      setCourses(courseRes.data.data || []);
      setFaculty(facRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // ── Add ───────────────────────────────────────────────────────────────────
  const handleAddCourse = async () => {
    if (!formData.name || !formData.code) {
      setError('Course name and code are required.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      await api.post('/api/courses', {
        name: formData.name,
        code: formData.code.toUpperCase(),
        description: formData.description,
        credits: formData.credits ? parseInt(formData.credits) : null,
        faculty_id: formData.faculty_id || null,
        schedule: buildScheduleString(formData.scheduleDays, formData.scheduleTime),
        room: formData.room,
      });
      setShowAddModal(false);
      setFormData(emptyForm);
      showSuccess('Course added successfully!');
      await fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add course');
    } finally {
      setSaving(false);
    }
  };

  // ── Edit ──────────────────────────────────────────────────────────────────
  const openEditModal = (course) => {
    setSelectedCourse(course);
    const { days, time } = parseScheduleString(course.schedule || '');
    setEditFormData({
      name: course.name || '',
      code: course.code || '',
      description: course.description || '',
      credits: course.credits || '',
      faculty_id: course.faculty_id || '',
      room: course.room || '',
      scheduleDays: days,
      scheduleTime: time,
    });
    setShowEditModal(true);
  };

  const handleEditCourse = async () => {
    if (!editFormData.name || !editFormData.code) {
      setError('Course name and code are required.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      await api.put(`/api/courses/${selectedCourse.id}`, {
        name: editFormData.name,
        code: editFormData.code.toUpperCase(),
        description: editFormData.description,
        credits: editFormData.credits ? parseInt(editFormData.credits) : null,
        faculty_id: editFormData.faculty_id || null,
        schedule: buildScheduleString(editFormData.scheduleDays, editFormData.scheduleTime),
        room: editFormData.room,
      });
      setShowEditModal(false);
      setSelectedCourse(null);
      showSuccess('Course updated successfully!');
      await fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update course');
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      setError('');
      await api.delete(`/api/courses/${id}`);
      showSuccess('Course deleted.');
      await fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course');
    }
  };

  // ── Filter ────────────────────────────────────────────────────────────────
  const filteredCourses = courses.filter(course =>
    course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.faculty_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const courseStats = {
    total: courses.length,
    withFaculty: courses.filter(c => c.faculty_id).length,
    totalCredits: courses.reduce((acc, c) => acc + (c.credits || 0), 0),
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in h-full overflow-y-auto">
      {/* Toasts */}
      {successMsg && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
          {successMsg}
        </div>
      )}
      {error && !showAddModal && !showEditModal && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
          {error}
          <button onClick={() => setError('')} className="ml-2 font-bold">×</button>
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
                  <BookOpen className="w-6 h-6 mr-2" />Course Management
                </h2>
                <p className="text-white/80">Manage academic courses and enrollment</p>
              </div>
            </div>
            {canManageCourses() && (
              <button
                onClick={() => { setFormData(emptyForm); setError(''); setShowAddModal(true); }}
                className="btn btn-accent flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" /><span>Add Course</span>
              </button>
            )}
          </div>
        </div>
        <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#800020]">{courseStats.total}</div>
            <div className="text-sm text-gray-600">Total Courses</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{courseStats.withFaculty}</div>
            <div className="text-sm text-gray-600">With Faculty</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{courseStats.totalCredits}</div>
            <div className="text-sm text-gray-600">Total Credits</div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="p-6 border-t border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text" placeholder="Search courses..." value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="form-input pl-10 w-64"
            />
          </div>
          <div className="text-sm text-gray-500">{filteredCourses.length} courses found</div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 animate-spin text-[#800020]" />
          <span className="ml-3 text-gray-600">Loading courses...</span>
        </div>
      )}

      {/* Empty */}
      {!loading && filteredCourses.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No courses found</p>
          {canManageCourses() && (
            <p className="text-sm mt-1">Click "Add Course" to create the first one.</p>
          )}
        </div>
      )}

      {/* Course Grid */}
      {!loading && filteredCourses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map(course => (
            <div key={course.id} className="card hover:shadow-xl transition-all duration-300">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{course.code}</h3>
                    <p className="text-white/80 text-sm">{course.name}</p>
                  </div>
                  {canManageCourses() && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openEditModal(course)}
                        className="p-2 text-white/80 hover:text-white transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-2 text-white/80 hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-6 space-y-4">
                {course.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{course.description}</p>
                )}
                <div className="space-y-2">
                  {course.faculty_name && (
                    <div className="flex items-center text-sm">
                      <Users className="w-4 h-4 mr-2 text-gray-400" />
                      <span className="text-gray-600">{course.faculty_name}</span>
                    </div>
                  )}
                  {course.credits && (
                    <div className="flex items-center text-sm">
                      <Award className="w-4 h-4 mr-2 text-gray-400" />
                      <span className="text-gray-600">{course.credits} Credits</span>
                    </div>
                  )}
                  {course.schedule && (
                    <div className="flex items-center text-sm">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      <span className="text-gray-600">{course.schedule}</span>
                    </div>
                  )}
                  {course.room && (
                    <div className="flex items-center text-sm">
                      <BookOpen className="w-4 h-4 mr-2 text-gray-400" />
                      <span className="text-gray-600">{course.room}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span className="text-sm text-gray-500">
                    Added {course.created_at ? new Date(course.created_at).toLocaleDateString() : '—'}
                  </span>
                  <span className="badge badge-success">active</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <ModalForm
          data={formData} setData={setFormData}
          onSubmit={handleAddCourse}
          onCancel={() => { setShowAddModal(false); setError(''); }}
          title="Add New Course"
          subtitle="Enter course details — starred fields required"
          saving={saving} error={error} isEdit={false}
          facultyList={faculty}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && selectedCourse && (
        <ModalForm
          data={editFormData} setData={setEditFormData}
          onSubmit={handleEditCourse}
          onCancel={() => { setShowEditModal(false); setSelectedCourse(null); setError(''); }}
          title="Edit Course"
          subtitle="Update course information"
          saving={saving} error={error} isEdit={true}
          facultyList={faculty}
        />
      )}
    </div>
  );
};

export default Courses;
