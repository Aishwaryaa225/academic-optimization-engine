import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, Search, Trash2, ArrowLeft, Loader, Mail, BookOpen, AlertTriangle, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEPARTMENTS = [
    'Computer Science', 'Mathematics', 'Physics', 'English Literature',
    'Chemistry', 'Biology', 'Business Administration', 'Administration'
];

const emptyForm = { name: '', email: '', password: '', roll_number: '', department: '', semester: '1' };

const Students = () => {
    const navigate = useNavigate();
    const { canManageStudents } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDept, setSelectedDept] = useState('all');
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState(emptyForm);
    const [formError, setFormError] = useState('');

    useEffect(() => { fetchStudents(); }, []);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/students');
            setStudents(res.data.data || []);
        } catch (err) {
            setError('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleAdd = async () => {
        setFormError('');
        if (!formData.name.trim()) { setFormError('Name is required.'); return; }
        if (!formData.email.trim()) { setFormError('Email is required.'); return; }
        if (!formData.email.toLowerCase().endsWith('@university.edu')) {
            setFormError('Email must end with @university.edu');
            return;
        }
        if (!formData.password || formData.password.length < 8) {
            setFormError('Password must be at least 8 characters.');
            return;
        }
        if (!formData.roll_number.trim()) { setFormError('Roll number is required.'); return; }

        try {
            setSaving(true);
            await api.post('/api/students', {
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
                roll_number: formData.roll_number.trim(),
                department: formData.department || null,
                semester: formData.semester ? parseInt(formData.semester) : null,
            });
            setShowAddModal(false);
            setFormData(emptyForm);
            showSuccess(`Student "${formData.name}" added successfully!`);
            await fetchStudents();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to add student');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (student) => {
        if (!window.confirm(
            `Delete "${student.name}" (${student.roll_number || student.email})?\n\nThis will also remove all their attendance records. This cannot be undone.`
        )) return;

        try {
            setDeletingId(student.id);
            setError('');
            await api.delete(`/api/students/${student.id}`);
            showSuccess(`${student.name} has been deleted.`);
            await fetchStudents();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete student');
        } finally {
            setDeletingId(null);
        }
    };

    const departments = [...new Set(students.map(s => s.department).filter(Boolean))];

    const filtered = students.filter(s => {
        const matchSearch =
            s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.roll_number?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchDept = selectedDept === 'all' || s.department === selectedDept;
        return matchSearch && matchDept;
    });

    return (
        <div className="space-y-6 animate-fade-in h-full overflow-y-auto">

            {/* Toasts */}
            {successMsg && (
                <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
                    {successMsg}
                </div>
            )}
            {error && (
                <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />{error}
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
                                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                    <Users className="w-6 h-6" />Students
                                </h2>
                                <p className="text-white/80">Manage student records and information</p>
                            </div>
                        </div>
                        {canManageStudents() && (
                            <button
                                onClick={() => { setFormData(emptyForm); setFormError(''); setShowAddModal(true); }}
                                className="btn btn-accent flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" />Add Student
                            </button>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                        <div className="text-3xl font-bold text-[#800020]">{students.length}</div>
                        <div className="text-sm text-gray-600">Total Students</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">{departments.length}</div>
                        <div className="text-sm text-gray-600">Departments</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-green-600">{filtered.length}</div>
                        <div className="text-sm text-gray-600">Filtered Results</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-purple-600">
                            {students.filter(s => s.semester).length}
                        </div>
                        <div className="text-sm text-gray-600">With Semester Info</div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4 px-1">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Search by name, email, or roll number..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="form-input pl-9 w-full"
                    />
                </div>
                <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)} className="form-input w-48">
                    <option value="all">All Departments</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <span className="text-sm text-gray-500">{filtered.length} students</span>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-20">
                    <Loader className="w-8 h-8 animate-spin text-[#800020]" />
                    <span className="ml-3 text-gray-600">Loading students...</span>
                </div>
            )}

            {/* Students Grid */}
            {!loading && filtered.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map(student => (
                        <div key={student.id} className="card p-5 hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#800020] to-[#A52A2A] flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                                        {student.name?.charAt(0) || 'S'}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{student.name}</h3>
                                        {student.roll_number && (
                                            <p className="text-xs text-gray-500 font-mono">{student.roll_number}</p>
                                        )}
                                    </div>
                                </div>
                                {canManageStudents() && (
                                    <button
                                        onClick={() => handleDelete(student)}
                                        disabled={deletingId === student.id}
                                        title="Delete student"
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                                    >
                                        {deletingId === student.id
                                            ? <Loader className="w-4 h-4 animate-spin" />
                                            : <Trash2 className="w-4 h-4" />
                                        }
                                    </button>
                                )}
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Mail className="w-4 h-4 flex-shrink-0" />
                                    <span className="truncate">{student.email}</span>
                                </div>
                                {student.department && (
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <BookOpen className="w-4 h-4 flex-shrink-0" />
                                        <span>{student.department}</span>
                                    </div>
                                )}
                                {student.semester && (
                                    <div className="text-gray-600">
                                        <span className="font-medium">Semester:</span> {student.semester}
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                                <button
                                    onClick={() => navigate('/risk')}
                                    className="flex-1 btn btn-secondary text-xs py-2"
                                >
                                    View Risk
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!loading && filtered.length === 0 && (
                <div className="card p-12 text-center">
                    <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700">No students found</p>
                    <p className="text-sm text-gray-500 mt-1">
                        {searchTerm || selectedDept !== 'all'
                            ? 'Try adjusting your filters'
                            : 'No students registered yet'}
                    </p>
                    {canManageStudents() && !searchTerm && selectedDept === 'all' && (
                        <button
                            onClick={() => { setFormData(emptyForm); setFormError(''); setShowAddModal(true); }}
                            className="btn btn-primary mt-4 flex items-center gap-2 mx-auto"
                        >
                            <Plus className="w-4 h-4" />Add First Student
                        </button>
                    )}
                </div>
            )}

            {/* Add Student Modal */}
            {showAddModal && (
                <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowAddModal(false); }}>
                    <div className="modal-content max-h-[90vh] overflow-y-auto">
                        <div className="card-header flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                                    <Plus className="w-5 h-5" />Add New Student
                                </h3>
                                <p className="text-white/80 text-sm mt-1">Student will be enrolled in courses automatically</p>
                            </div>
                            <button onClick={() => setShowAddModal(false)}
                                className="p-2 text-white/80 hover:text-white rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="form-label">Full Name <span className="text-red-500">*</span></label>
                                    <input type="text" className="form-input" placeholder="e.g. Ravi Kumar"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="form-label">Roll Number <span className="text-red-500">*</span></label>
                                    <input type="text" className="form-input" placeholder="e.g. STU020"
                                        value={formData.roll_number}
                                        onChange={e => setFormData({ ...formData, roll_number: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="form-label">Email <span className="text-red-500">*</span> <span className="text-gray-400 font-normal text-xs">(must end with @university.edu)</span></label>
                                <input type="email" className="form-input" placeholder="name@university.edu"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                            <div>
                                <label className="form-label">Password <span className="text-red-500">*</span> <span className="text-gray-400 font-normal text-xs">(min 8 characters)</span></label>
                                <input type="password" className="form-input" placeholder="Set login password"
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="form-label">Department</label>
                                    <select className="form-input" value={formData.department}
                                        onChange={e => setFormData({ ...formData, department: e.target.value })}>
                                        <option value="">Select Department</option>
                                        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="form-label">Semester</label>
                                    <select className="form-input" value={formData.semester}
                                        onChange={e => setFormData({ ...formData, semester: e.target.value })}>
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                                            <option key={s} value={String(s)}>Semester {s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {formError && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />{formError}
                                </div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button onClick={() => setShowAddModal(false)} className="btn btn-secondary flex-1">
                                    Cancel
                                </button>
                                <button onClick={handleAdd} disabled={saving}
                                    className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                                    {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                                    {saving ? 'Adding...' : 'Add Student'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Students;
