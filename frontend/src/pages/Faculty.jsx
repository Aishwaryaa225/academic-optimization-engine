import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, Search, Plus, Mail, BookOpen, Award, Edit, Trash2, UserPlus, ArrowLeft, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  department: '',
  title: '',
  specialization: ''
};

const departments = [
  'Computer Science', 'Mathematics', 'Physics', 'English Literature',
  'Chemistry', 'Biology', 'History', 'Economics'
];

const titles = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'];

const Faculty = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [editFormData, setEditFormData] = useState(emptyForm);

  // Only admin can manage faculty
  const canManage = user?.role === 'admin';

  // ── Load ────────────────────────────────────────────────────────────────
  const fetchFaculty = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/api/faculty');
      setFaculty(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load faculty');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFaculty(); }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // ── Add ─────────────────────────────────────────────────────────────────
  const handleAddFaculty = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      setError('Name, email, and password are required.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      await api.post('/api/faculty', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        department: formData.department
      });
      setShowAddModal(false);
      setFormData(emptyForm);
      showSuccess('Faculty member added successfully!');
      await fetchFaculty();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add faculty');
    } finally {
      setSaving(false);
    }
  };

  // ── Edit ────────────────────────────────────────────────────────────────
  const openEditModal = (member) => {
    setSelectedFaculty(member);
    setEditFormData({
      name: member.name || '',
      email: member.email || '',
      password: '',
      department: member.department || '',
      title: member.title || '',
      specialization: member.specialization || ''
    });
    setShowEditModal(true);
  };

  const handleEditFaculty = async () => {
    if (!editFormData.name || !editFormData.email) {
      setError('Name and email are required.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      const payload = {
        name: editFormData.name,
        email: editFormData.email,
        department: editFormData.department
      };
      if (editFormData.password) payload.password = editFormData.password;
      await api.put(`/api/faculty/${selectedFaculty.id}`, payload);
      setShowEditModal(false);
      setSelectedFaculty(null);
      showSuccess('Faculty updated successfully!');
      await fetchFaculty();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update faculty');
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ──────────────────────────────────────────────────────────────
  const handleDeleteFaculty = async (id) => {
    if (!window.confirm('Are you sure you want to remove this faculty member?')) return;
    try {
      setError('');
      await api.delete(`/api/faculty/${id}`);
      showSuccess('Faculty member removed.');
      await fetchFaculty();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete faculty');
    }
  };

  // ── Filter ──────────────────────────────────────────────────────────────
  const filteredFaculty = faculty.filter(member => {
    const matchesSearch =
      member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.department?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDepartment === 'all' || member.department === selectedDepartment;
    return matchesSearch && matchesDept;
  });

  const stats = {
    total: faculty.length,
    departments: [...new Set(faculty.map(f => f.department).filter(Boolean))].length
  };

  const Field = ({ label, type = 'text', placeholder, value, onChange, required }) => (
    <div>
      <label className="form-label">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input type={type} className="form-input" placeholder={placeholder}
        value={value} onChange={onChange} />
    </div>
  );

  const SelectField = ({ label, value, onChange, options, placeholder }) => (
    <div>
      <label className="form-label">{label}</label>
      <select className="form-input" value={value} onChange={onChange}>
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in h-full overflow-y-auto">
      {/* Toasts */}
      {successMsg && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">{successMsg}</div>
      )}
      {error && !showAddModal && !showEditModal && (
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
                  <Users className="w-6 h-6 mr-2" />Faculty Management
                </h2>
                <p className="text-white/80">Manage academic staff and their assignments</p>
              </div>
            </div>
            {canManage && (
              <button onClick={() => { setFormData(emptyForm); setShowAddModal(true); }}
                className="btn btn-accent flex items-center space-x-2">
                <Plus className="w-4 h-4" /><span>Add Faculty</span>
              </button>
            )}
          </div>
        </div>
        <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#800020]">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Faculty</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{stats.total}</div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{stats.departments}</div>
            <div className="text-sm text-gray-600">Departments</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 border-t border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input type="text" placeholder="Search faculty..." value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)} className="form-input pl-10 w-64" />
            </div>
            <select value={selectedDepartment} onChange={e => setSelectedDepartment(e.target.value)}
              className="form-input w-48">
              <option value="all">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="text-sm text-gray-500">{filteredFaculty.length} faculty members found</div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 animate-spin text-[#800020]" />
          <span className="ml-3 text-gray-600">Loading faculty...</span>
        </div>
      )}

      {/* Empty */}
      {!loading && filteredFaculty.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No faculty members found</p>
          {canManage && <p className="text-sm mt-1">Click "Add Faculty" to add the first one.</p>}
        </div>
      )}

      {/* Grid */}
      {!loading && filteredFaculty.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredFaculty.map(member => (
            <div key={member.id} className="card hover:shadow-xl transition-all duration-300">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{member.name}</h3>
                    <p className="text-white/80 text-sm">{member.department || 'No department'}</p>
                  </div>
                  {canManage && (
                    <div className="flex space-x-2">
                      <button onClick={() => openEditModal(member)}
                        className="p-2 text-white/80 hover:text-white transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteFaculty(member.id)}
                        className="p-2 text-white/80 hover:text-red-300 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-6 space-y-3">
                <div className="flex items-center text-sm">
                  <Mail className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="text-gray-600">{member.email}</span>
                </div>
                {member.department && (
                  <div className="flex items-center text-sm">
                    <BookOpen className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="text-gray-600">{member.department}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span className="text-sm text-gray-500">
                    Joined {member.created_at ? new Date(member.created_at).toLocaleDateString() : '—'}
                  </span>
                  <span className="badge badge-success">faculty</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content max-h-[90vh] overflow-y-auto">
            <div className="card-header">
              <h3 className="text-xl font-semibold text-white">Add New Faculty</h3>
              <p className="text-white/80 mt-1">Enter faculty member details</p>
            </div>
            <div className="p-6 space-y-4">
              <Field label="Full Name" placeholder="Dr. John Smith" value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })} required />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email" type="email" placeholder="faculty@university.edu" value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <Field label="Password" type="password" placeholder="Set login password" value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })} required />
              </div>
              <SelectField label="Department" value={formData.department}
                onChange={e => setFormData({ ...formData, department: e.target.value })}
                options={departments} placeholder="Select Department" />

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex space-x-3 pt-2">
                <button onClick={() => { setShowAddModal(false); setError(''); }} className="btn btn-secondary flex-1">Cancel</button>
                <button onClick={handleAddFaculty} disabled={saving}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <Loader className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Add Faculty'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedFaculty && (
        <div className="modal-overlay">
          <div className="modal-content max-h-[90vh] overflow-y-auto">
            <div className="card-header">
              <h3 className="text-xl font-semibold text-white">Edit Faculty</h3>
              <p className="text-white/80 mt-1">Update faculty member information</p>
            </div>
            <div className="p-6 space-y-4">
              <Field label="Full Name" placeholder="Dr. John Smith" value={editFormData.name}
                onChange={e => setEditFormData({ ...editFormData, name: e.target.value })} required />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email" type="email" placeholder="faculty@university.edu" value={editFormData.email}
                  onChange={e => setEditFormData({ ...editFormData, email: e.target.value })} required />
                <Field label="New Password" type="password" placeholder="Leave blank to keep current"
                  value={editFormData.password}
                  onChange={e => setEditFormData({ ...editFormData, password: e.target.value })} />
              </div>
              <SelectField label="Department" value={editFormData.department}
                onChange={e => setEditFormData({ ...editFormData, department: e.target.value })}
                options={departments} placeholder="Select Department" />

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex space-x-3 pt-2">
                <button onClick={() => { setShowEditModal(false); setSelectedFaculty(null); setError(''); }}
                  className="btn btn-secondary flex-1">Cancel</button>
                <button onClick={handleEditFaculty} disabled={saving}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Edit className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Update Faculty'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Faculty;
