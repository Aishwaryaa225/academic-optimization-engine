import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    Users, AlertTriangle, ArrowLeft, Loader, RefreshCw,
    Link2, Trash2, TrendingUp, Calendar, Shield, Plus, X,
    CheckCircle, Search, Edit
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RISK_CONFIG = {
    critical: { label: 'Critical', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-400', bar: 'bg-red-500', icon: 'circle' },
    high: { label: 'High Risk', bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-400', bar: 'bg-orange-500', icon: 'circle' },
    medium: { label: 'Medium', bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-400', bar: 'bg-yellow-500', icon: 'circle' },
    low: { label: 'Watch', bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-400', bar: 'bg-blue-500', icon: 'circle' },
    safe: { label: 'Safe', bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-400', bar: 'bg-green-500', icon: 'circle' },
};
const cfg = (risk) => RISK_CONFIG[risk] || RISK_CONFIG.safe;

const STATUS_DOT = { critical: 'bg-red-500', high: 'bg-orange-500', medium: 'bg-yellow-500', low: 'bg-blue-500', safe: 'bg-green-500' };

// ── Admin Panel: manage all parent-child links ────────────────────────────────
const AdminPanel = () => {
    const [links, setLinks] = useState([]);
    const [parents, setParents] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const [isErr, setIsErr] = useState(false);
    const [search, setSearch] = useState('');
    const [selParent, setSelParent] = useState('');
    const [selStudent, setSelStudent] = useState('');
    const [editId, setEditId] = useState(null);
    const [editStudent, setEditStudent] = useState('');

    const flash = (text, err = false) => { setMsg(text); setIsErr(err); setTimeout(() => setMsg(''), 3500); };

    const load = async () => {
        try {
            setLoading(true);
            const [lRes, pRes, sRes] = await Promise.all([
                api.get('/api/parent/all-links'),
                api.get('/api/parent/all-parents'),
                api.get('/api/students'),
            ]);
            setLinks(lRes.data.data || []);
            setParents(pRes.data.data || []);
            setStudents(sRes.data.data || []);
        } catch (e) {
            flash(e.response?.data?.message || 'Failed to load', true);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => { load(); }, []);

    const handleLink = async () => {
        if (!selParent || !selStudent) { flash('Select both a parent and a student', true); return; }
        try {
            setSaving(true);
            await api.post('/api/parent/admin-link', { parent_id: parseInt(selParent), student_id: parseInt(selStudent) });
            flash('Linked successfully!');
            setSelParent(''); setSelStudent('');
            await load();
        } catch (e) {
            flash(e.response?.data?.message || 'Failed to link', true);
        } finally { setSaving(false); }
    };

    const handleUpdate = async (linkId) => {
        if (!editStudent) { flash('Select a student to update to', true); return; }
        try {
            setSaving(true);
            await api.put(`/api/parent/admin-link/${linkId}`, { new_student_id: parseInt(editStudent) });
            flash('Link updated successfully!');
            setEditId(null); setEditStudent('');
            await load();
        } catch (e) {
            flash(e.response?.data?.message || 'Failed to update', true);
        } finally { setSaving(false); }
    };

    const handleUnlink = async (linkId, pName, sName) => {
        if (!window.confirm(`Remove link: ${pName} → ${sName}?\n\nThe parent will no longer be able to view this student's data.`)) return;
        try {
            await api.delete(`/api/parent/admin-link/${linkId}`);
            flash('Link removed');
            if (editId === linkId) { setEditId(null); setEditStudent(''); }
            await load();
        } catch (e) {
            flash(e.response?.data?.message || 'Failed to remove', true);
        }
    };

    // Group links by parent for card view
    const byParent = parents.map(p => ({
        ...p,
        children: links.filter(l => l.parent_id === p.id)
    })).filter(p =>
        !search ||
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.email?.toLowerCase().includes(search.toLowerCase()) ||
        p.children.some(c =>
            c.student_name?.toLowerCase().includes(search.toLowerCase()) ||
            c.roll_number?.toLowerCase().includes(search.toLowerCase())
        )
    );

    return (
        <div className="space-y-6">
            {msg && (
                <div className={`px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2 ${isErr ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                    {isErr ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                    {msg}
                </div>
            )}

            {/* ── Create new link ─────────────────────────────────────────── */}
            <div className="card p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#800020]" />Link a Parent to a Student
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="form-label">Parent Account</label>
                        <select className="form-input" value={selParent} onChange={e => setSelParent(e.target.value)}>
                            <option value="">Select parent...</option>
                            {parents.map(p => (
                                <option key={p.id} value={p.id}>{p.name} — {p.email}</option>
                            ))}
                        </select>
                        {parents.length === 0 && !loading && (
                            <p className="text-xs text-orange-500 mt-1">No parent accounts yet. Parents must register first.</p>
                        )}
                    </div>
                    <div>
                        <label className="form-label">Student</label>
                        <select className="form-input" value={selStudent} onChange={e => setSelStudent(e.target.value)}>
                            <option value="">Select student...</option>
                            {students.map(s => (
                                <option key={s.id} value={s.id}>{s.name} — {s.roll_number || s.email}</option>
                            ))}
                        </select>
                    </div>
                    <button onClick={handleLink} disabled={saving || !selParent || !selStudent}
                        className="btn btn-primary flex items-center justify-center gap-2">
                        {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                        {saving ? 'Linking...' : 'Create Link'}
                    </button>
                </div>
            </div>

            {/* ── Search + parent cards ───────────────────────────────────── */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#800020]" />
                        All Parent Accounts ({parents.length})
                    </h3>
                    <button onClick={load} className="text-xs text-gray-400 hover:text-[#800020] flex items-center gap-1 transition-colors">
                        <RefreshCw className="w-3 h-3" />Refresh
                    </button>
                </div>

                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input type="text" placeholder="Search by parent name, email, student name or roll number..."
                        value={search} onChange={e => setSearch(e.target.value)}
                        className="form-input pl-9 w-full" />
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader className="w-6 h-6 animate-spin text-[#800020]" />
                        <span className="ml-2 text-gray-600">Loading...</span>
                    </div>
                ) : byParent.length === 0 ? (
                    <div className="card p-10 text-center text-gray-400">
                        <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
                        <p>{search ? 'No parents match your search.' : 'No parent accounts registered yet.'}</p>
                        {!search && <p className="text-xs mt-1">Parents can register from the login page with role "Parent".</p>}
                    </div>
                ) : (
                    byParent.map(parent => (
                        <div key={parent.id} className="card overflow-hidden">
                            {/* Parent header row */}
                            <div className="bg-gradient-to-r from-pink-50 to-white border-b border-pink-100 px-5 py-4 flex items-center justify-between flex-wrap gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                        {parent.name?.charAt(0) || 'P'}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-900">{parent.name}</div>
                                        <div className="text-xs text-gray-500 flex items-center gap-3 flex-wrap">
                                            <span className="font-mono">{parent.email}</span>
                                            <span className="bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full font-medium">Parent</span>
                                            <span className="text-gray-400">
                                                Joined {parent.created_at ? new Date(parent.created_at).toLocaleDateString() : '—'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${parent.children.length > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                    {parent.children.length} child{parent.children.length !== 1 ? 'ren' : ''} linked
                                </span>
                            </div>

                            {/* Children rows */}
                            <div className="p-4">
                                {parent.children.length === 0 ? (
                                    <p className="text-sm text-gray-400 italic py-1">No children linked to this parent yet.</p>
                                ) : (
                                    <div className="space-y-2">
                                        {parent.children.map(link => (
                                            <div key={link.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#800020] to-[#A52A2A] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                                    {link.student_name?.charAt(0) || 'S'}
                                                </div>

                                                {/* Edit mode */}
                                                {editId === link.id ? (
                                                    <div className="flex-1 flex items-center gap-2 flex-wrap">
                                                        <select className="form-input text-sm py-1.5 flex-1 min-w-[200px]"
                                                            value={editStudent} onChange={e => setEditStudent(e.target.value)}>
                                                            <option value="">Select new student...</option>
                                                            {students.map(s => (
                                                                <option key={s.id} value={s.id}>
                                                                    {s.name} — {s.roll_number || s.email}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <button onClick={() => handleUpdate(link.id)}
                                                            disabled={saving || !editStudent}
                                                            className="btn btn-primary text-xs py-1.5 px-3 flex items-center gap-1">
                                                            {saving ? <Loader className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                                                            Save
                                                        </button>
                                                        <button onClick={() => { setEditId(null); setEditStudent(''); }}
                                                            className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1.5 rounded hover:bg-gray-100">
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    /* Normal view */
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-medium text-gray-900 text-sm">{link.student_name}</div>
                                                        <div className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
                                                            {link.roll_number && (
                                                                <span className="font-mono bg-white border border-gray-200 px-1.5 py-0.5 rounded">{link.roll_number}</span>
                                                            )}
                                                            {link.department && <span>{link.department}</span>}
                                                            {link.semester && <span>Sem {link.semester}</span>}
                                                            <span className="text-gray-300">•</span>
                                                            <span>Linked {link.created_at ? new Date(link.created_at).toLocaleDateString() : '—'}</span>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Action buttons */}
                                                {editId !== link.id && (
                                                    <div className="flex items-center gap-1 flex-shrink-0">
                                                        <button
                                                            onClick={() => { setEditId(link.id); setEditStudent(String(link.student_id)); }}
                                                            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1.5 rounded hover:bg-blue-50 transition-colors"
                                                            title="Change linked student"
                                                        >
                                                            <Edit className="w-3 h-3" />Update
                                                        </button>
                                                        <button
                                                            onClick={() => handleUnlink(link.id, parent.name, link.student_name)}
                                                            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1.5 rounded hover:bg-red-50 transition-colors"
                                                            title="Remove link"
                                                        >
                                                            <Trash2 className="w-3 h-3" />Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

// ── Tab definitions (stable — defined outside component) ─────────────────────
const PARENT_TABS = [
    { key: 'overview', label: 'Overview', icon: TrendingUp },
    { key: 'attendance', label: 'Attendance', icon: Calendar },
    { key: 'schedule', label: 'Schedule', icon: Calendar },
    { key: 'link', label: 'Link Child', icon: Link2 },
];
const ADMIN_TABS = [
    { key: 'admin', label: 'Manage Links', icon: Shield },
];

// ── Main ParentPortal page ────────────────────────────────────────────────────
const ParentPortal = () => {
    const navigate = useNavigate();
    const { isAdmin, isFaculty } = useAuth();
    const canManage = isAdmin() || isFaculty();

    const [children, setChildren] = useState([]);
    const [riskData, setRiskData] = useState([]);
    const [selectedChild, setSelectedChild] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [attLoading, setAttLoading] = useState(false);
    const [error, setError] = useState('');
    const [linkRoll, setLinkRoll] = useState('');
    const [linking, setLinking] = useState(false);
    const [linkMsg, setLinkMsg] = useState('');
    const [linkErr, setLinkErr] = useState(false);
    const [linkedChild, setLinkedChild] = useState(null); // newly linked child for success card
    const [activeTab, setActiveTab] = useState(canManage ? 'admin' : 'overview');

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [childRes, riskRes] = await Promise.all([
                api.get('/api/parent/children'),
                api.get('/api/parent/risk'),
            ]);
            setChildren(childRes.data.data || []);
            setRiskData(riskRes.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!canManage) fetchData();
        else setLoading(false);
    }, []);

    const fetchAttendance = async (childId) => {
        try {
            setAttLoading(true);
            const res = await api.get(`/api/parent/child/${childId}/attendance`);
            setAttendance(res.data.data || []);
        } catch {
            setAttendance([]);
        } finally {
            setAttLoading(false);
        }
    };

    const handleSelectChild = (child) => {
        setSelectedChild(child);
        setActiveTab('attendance');
        fetchAttendance(child.id);
    };

    const handleLink = async () => {
        if (!linkRoll.trim()) return;
        try {
            setLinking(true);
            setLinkMsg('');
            setLinkedChild(null);
            // Send as roll_number if it looks like a roll (STU...) else try as name
            const isRoll = /^[A-Za-z]{1,5}\d+$/.test(linkRoll.trim());
            const payload = isRoll
                ? { roll_number: linkRoll.trim().toUpperCase() }
                : { roll_number: linkRoll.trim().toUpperCase(), student_name: linkRoll.trim() };

            const res = await api.post('/api/parent/link', payload);
            const child = res.data.data;
            setLinkedChild(child);
            setLinkMsg('');
            setLinkErr(false);
            setLinkRoll('');
            await fetchData();
            // Auto-switch to overview after a short delay so user sees the success card
            setTimeout(() => {
                setLinkedChild(null);
                setActiveTab('overview');
            }, 2500);
        } catch (err) {
            setLinkMsg(err.response?.data?.message || 'Failed to link student');
            setLinkErr(true);
        } finally {
            setLinking(false);
        }
    };

    const handleUnlink = async (studentId, name) => {
        if (!window.confirm('Remove ' + name + ' from your linked children?')) return;
        try {
            await api.delete('/api/parent/link/' + studentId);
            if (selectedChild?.id === studentId) { setSelectedChild(null); setAttendance([]); }
            await fetchData();
        } catch {
            setError('Failed to unlink student');
        }
    };

    const childRisk = (childId) => riskData.filter(r => r.student_id === childId);
    const worstRisk = (childId) => {
        const records = childRisk(childId);
        if (!records.length) return null;
        const order = ['critical', 'high', 'medium', 'low', 'safe'];
        return records.reduce((worst, r) =>
            order.indexOf(r.risk) < order.indexOf(worst) ? r.risk : worst, 'safe');
    };

    // Use stable tab arrays defined outside the component
    const TABS = canManage ? ADMIN_TABS : PARENT_TABS;

    return (
        <div className="space-y-6 h-full overflow-y-auto">

            {/* Header */}
            <div className="card sticky top-0 z-10">
                <div className="card-header">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center space-x-4">
                            <button onClick={() => navigate('/')} className="p-2 text-white/80 hover:text-white transition-colors">
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div>
                                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                    <Users className="w-6 h-6" />
                                    {isAdmin() ? 'Parent-Child Management' : 'Parent Portal'}
                                </h2>
                                <p className="text-white/80">
                                    {isAdmin()
                                        ? 'Link parents to students and manage all connections'
                                        : 'Monitor your child\'s attendance and risk status'}
                                </p>
                            </div>
                        </div>
                        {!isAdmin() && (
                            <button onClick={fetchData} className="btn btn-accent flex items-center gap-2">
                                <RefreshCw className="w-4 h-4" />Refresh
                            </button>
                        )}
                    </div>
                </div>

                {/* Stats — parent view only */}
                {!isAdmin() && !loading && (
                    <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-[#800020]">{children.length}</div>
                            <div className="text-sm text-gray-600">Linked Children</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-red-600">
                                {new Set(riskData.filter(r => r.risk === 'critical' || r.risk === 'high').map(r => r.student_id)).size}
                            </div>
                            <div className="text-sm text-gray-600">At Risk</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-green-600">
                                {new Set(riskData.filter(r => r.risk === 'safe').map(r => r.student_id)).size}
                            </div>
                            <div className="text-sm text-gray-600">All Safe</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">{riskData.length}</div>
                            <div className="text-sm text-gray-600">Courses Tracked</div>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="px-6 pb-0 flex gap-1 border-t border-white/20">
                    {TABS.map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                className={'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ' + (
                                    activeTab === tab.key
                                        ? 'border-white text-white'
                                        : 'border-transparent text-white/60 hover:text-white/80'
                                )}>
                                <Icon className="w-4 h-4" />{tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {loading && (
                <div className="flex items-center justify-center py-20">
                    <Loader className="w-8 h-8 animate-spin text-[#800020]" />
                    <span className="ml-3 text-gray-600">Loading...</span>
                </div>
            )}

            {error && (
                <div className="card p-6 text-center">
                    <AlertTriangle className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
                    <p className="text-gray-700">{error}</p>
                </div>
            )}

            {/* ── ADMIN TAB ─────────────────────────────────────────────────── */}
            {isAdmin() && activeTab === 'admin' && <AdminPanel />}

            {/* ── OVERVIEW TAB ──────────────────────────────────────────────── */}
            {!isAdmin() && !loading && activeTab === 'overview' && (
                <div className="space-y-4">
                    {children.length === 0 ? (
                        <div className="card p-12 text-center">
                            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-lg font-medium text-gray-700">No children linked yet</p>
                            <p className="text-sm text-gray-500 mt-1">Go to the "Link Child" tab and enter your child's roll number.</p>
                            <button onClick={() => setActiveTab('link')}
                                className="btn btn-primary mt-4 flex items-center gap-2 mx-auto">
                                <Link2 className="w-4 h-4" />Link a Child
                            </button>
                        </div>
                    ) : (
                        children.map(child => {
                            const records = childRisk(child.id);
                            const worst = worstRisk(child.id);
                            const c = worst ? cfg(worst) : cfg('safe');
                            const critical = records.filter(r => r.risk === 'critical');
                            const high = records.filter(r => r.risk === 'high');
                            const avgPct = records.length
                                ? (records.reduce((a, r) => a + r.attendance_pct, 0) / records.length).toFixed(1)
                                : null;

                            return (
                                <div key={child.id} className={'card border-l-4 ' + c.border}>
                                    <div className="p-5">
                                        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className={'w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ' + c.bg + ' ' + c.text}>
                                                    {child.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900 text-lg">{child.name}</div>
                                                    <div className="text-sm text-gray-500">
                                                        {child.roll_number && <span className="mr-2 font-mono">{child.roll_number}</span>}
                                                        {child.department} {child.semester ? '• Sem ' + child.semester : ''}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {worst && (
                                                    <span className={'px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1.5 ' + c.bg + ' ' + c.text}>
                                                        <span className={'w-2 h-2 rounded-full ' + (STATUS_DOT[worst] || 'bg-gray-400')} />
                                                        {c.label}
                                                    </span>
                                                )}
                                                <button onClick={() => handleSelectChild(child)}
                                                    className="btn btn-secondary text-sm py-1.5 px-3">
                                                    View Attendance
                                                </button>
                                                <button onClick={() => handleUnlink(child.id, child.name)}
                                                    className="p-2 text-gray-400 hover:text-red-600 transition-colors" title="Unlink child">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        {records.length > 0 ? (
                                            <>
                                                {(critical.length > 0 || high.length > 0) && (
                                                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
                                                        <p className="text-red-800 text-sm font-semibold mb-2">Attendance Warning</p>
                                                        <div className="space-y-1">
                                                            {[...critical, ...high].map((r, i) => (
                                                                <div key={i} className="flex items-center justify-between text-sm">
                                                                    <span className="text-gray-700">{r.course_code} — {r.course_name}</span>
                                                                    <span className={'font-bold ' + (r.risk === 'critical' ? 'text-red-700' : 'text-orange-600')}>
                                                                        {r.attendance_pct}%
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    {records.map((r, i) => {
                                                        const rc = cfg(r.risk);
                                                        return (
                                                            <div key={i} className="bg-gray-50 rounded-lg p-3">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <span className="text-sm font-semibold text-gray-800">{r.course_code}</span>
                                                                    <span className={'text-sm font-bold ' + rc.text}>{r.attendance_pct}%</span>
                                                                </div>
                                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                                    <div className={'h-2 rounded-full ' + rc.bar}
                                                                        style={{ width: Math.min(r.attendance_pct, 100) + '%' }} />
                                                                </div>
                                                                <div className="flex justify-between text-xs text-gray-400 mt-0.5">
                                                                    <span>{r.attended}/{r.total_classes} classes</span>
                                                                    <span className={'font-medium ' + rc.text}>{rc.label}</span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                <div className="mt-3 text-sm text-gray-500 text-right">
                                                    Overall avg: <strong className="text-gray-800">{avgPct}%</strong> across {records.length} course{records.length !== 1 ? 's' : ''}
                                                </div>
                                            </>
                                        ) : (
                                            <p className="text-gray-400 text-sm">No attendance data available yet.</p>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* ── ATTENDANCE TAB ────────────────────────────────────────────── */}
            {!isAdmin() && !loading && activeTab === 'attendance' && (
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        {children.map(child => (
                            <button key={child.id} onClick={() => handleSelectChild(child)}
                                className={'px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ' + (
                                    selectedChild?.id === child.id
                                        ? 'bg-[#800020] text-white border-[#800020]'
                                        : 'bg-white text-gray-700 border-gray-200 hover:border-[#800020]'
                                )}>
                                {child.name}
                            </button>
                        ))}
                        {children.length === 0 && (
                            <p className="text-gray-500 text-sm">No children linked. Go to "Link Child" tab.</p>
                        )}
                    </div>

                    {attLoading && (
                        <div className="flex items-center justify-center py-12">
                            <Loader className="w-6 h-6 animate-spin text-[#800020]" />
                            <span className="ml-2 text-gray-600">Loading attendance...</span>
                        </div>
                    )}

                    {selectedChild && !attLoading && (
                        <div className="card">
                            <div className="card-header">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />{selectedChild.name} — Attendance Records
                                </h3>
                                <p className="text-white/70 text-sm">{attendance.length} records</p>
                            </div>
                            {attendance.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">No attendance records found.</div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 border-b border-gray-200">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Date</th>
                                                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Course</th>
                                                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {attendance.map(rec => (
                                                <tr key={rec.id} className="hover:bg-gray-50">
                                                    <td className="px-4 py-3 text-gray-800">{rec.date}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-medium text-gray-900">{rec.course_code}</div>
                                                        <div className="text-xs text-gray-500">{rec.course_name}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ' + (
                                                            rec.status === 'present' ? 'bg-green-100 text-green-700' :
                                                                rec.status === 'late' ? 'bg-yellow-100 text-yellow-700' :
                                                                    'bg-red-100 text-red-700'
                                                        )}>
                                                            <span className={'w-1.5 h-1.5 rounded-full ' + (
                                                                rec.status === 'present' ? 'bg-green-500' :
                                                                    rec.status === 'late' ? 'bg-yellow-500' : 'bg-red-500'
                                                            )} />
                                                            {rec.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {!selectedChild && !attLoading && children.length > 0 && (
                        <div className="card p-8 text-center text-gray-500">
                            Select a child above to view their attendance records.
                        </div>
                    )}
                </div>
            )}

            {/* ── LINK CHILD TAB ────────────────────────────────────────────── */}
            {!isAdmin() && !loading && activeTab === 'link' && (
                <div className="space-y-6">

                    {/* Success card — shown right after linking */}
                    {linkedChild && (
                        <div className="card border-l-4 border-green-400 p-6 max-w-lg">
                            <div className="flex items-center gap-3 mb-3">
                                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                                <h3 className="font-semibold text-green-800">Successfully Linked!</h3>
                            </div>
                            <div className="flex items-center gap-4 bg-green-50 rounded-xl px-4 py-3">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#800020] to-[#A52A2A] flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                                    {linkedChild.name?.charAt(0) || '?'}
                                </div>
                                <div>
                                    <div className="font-bold text-gray-900">{linkedChild.name}</div>
                                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                        {linkedChild.roll_number && (
                                            <span className="font-mono text-xs bg-white border border-gray-200 px-2 py-0.5 rounded text-gray-700">
                                                {linkedChild.roll_number}
                                            </span>
                                        )}
                                        {linkedChild.department && (
                                            <span className="text-xs text-gray-500">{linkedChild.department}</span>
                                        )}
                                        {linkedChild.semester && (
                                            <span className="text-xs text-gray-500">Sem {linkedChild.semester}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-green-600 mt-3 flex items-center gap-1">
                                <Loader className="w-3 h-3 animate-spin" />
                                Redirecting to Overview...
                            </p>
                        </div>
                    )}

                    {/* Link form */}
                    {!linkedChild && (
                        <div className="card p-6 max-w-lg">
                            <h3 className="font-semibold text-gray-800 mb-1 flex items-center gap-2">
                                <Link2 className="w-4 h-4 text-[#800020]" />Link Your Child
                            </h3>
                            <p className="text-sm text-gray-500 mb-4">
                                Enter your child's <strong>roll number</strong> (e.g. STU001) or <strong>full name</strong> to link their account.
                            </p>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={linkRoll}
                                    onChange={e => { setLinkRoll(e.target.value); setLinkMsg(''); }}
                                    onKeyDown={e => e.key === 'Enter' && handleLink()}
                                    placeholder="Roll number (STU001) or student name"
                                    className="form-input flex-1"
                                    autoFocus
                                />
                                <button onClick={handleLink} disabled={linking || !linkRoll.trim()}
                                    className="btn btn-primary px-5 flex items-center gap-2 flex-shrink-0">
                                    {linking ? <Loader className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                                    {linking ? 'Linking...' : 'Link'}
                                </button>
                            </div>

                            {linkMsg && (
                                <div className={'mt-3 flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg ' + (linkErr ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600')}>
                                    {linkErr ? <AlertTriangle className="w-4 h-4 flex-shrink-0" /> : <CheckCircle className="w-4 h-4 flex-shrink-0" />}
                                    {linkMsg}
                                </div>
                            )}

                            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                <p className="text-xs text-blue-700 font-medium mb-1">Demo roll numbers you can try:</p>
                                <div className="flex flex-wrap gap-2">
                                    {['STU001', 'STU002', 'STU003', 'STU004', 'STU005', 'STU006', 'STU007', 'STU008'].map(r => (
                                        <button key={r} onClick={() => setLinkRoll(r)}
                                            className="text-xs font-mono bg-white border border-blue-200 text-blue-700 px-2 py-0.5 rounded hover:bg-blue-100 transition-colors">
                                            {r}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Currently linked children */}
                    {children.length > 0 && (
                        <div className="card p-6 max-w-lg">
                            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <Users className="w-4 h-4 text-[#800020]" />
                                Linked Children ({children.length})
                            </h3>
                            <div className="space-y-2">
                                {children.map(child => (
                                    <div key={child.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-[#800020]/30 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#800020] to-[#A52A2A] flex items-center justify-center text-white font-bold">
                                                {child.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900">{child.name}</div>
                                                <div className="text-xs text-gray-500 flex items-center gap-2">
                                                    {child.roll_number && (
                                                        <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">{child.roll_number}</span>
                                                    )}
                                                    {child.department && <span>{child.department}</span>}
                                                    {child.semester && <span>Sem {child.semester}</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleSelectChild(child)}
                                                className="text-xs text-[#800020] hover:underline font-medium px-2 py-1"
                                            >
                                                View
                                            </button>
                                            <button onClick={() => handleUnlink(child.id, child.name)}
                                                className="p-1.5 text-gray-400 hover:text-red-600 transition-colors rounded hover:bg-red-50" title="Unlink">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ParentPortal;
