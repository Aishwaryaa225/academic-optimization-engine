import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    Calendar, Zap, Save, ArrowLeft, Loader, AlertTriangle,
    CheckCircle, Clock, MapPin, Users, RefreshCw, BookOpen, XCircle, RotateCcw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const COLORS = [
    'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500',
    'bg-pink-500', 'bg-teal-500', 'bg-indigo-500', 'bg-red-500',
    'bg-yellow-500', 'bg-cyan-500',
];

// ── CancelModal — defined outside to avoid remount blink ──────────────────────
const CancelModal = ({ entry, onConfirm, onClose }) => {
    const [reason, setReason] = useState('');
    return (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="modal-content">
                <div className="card-header">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <XCircle className="w-5 h-5" />Cancel Class
                    </h3>
                    <p className="text-white/80 text-sm mt-1">
                        {entry.course_code} — {entry.day} {entry.slot_label || `${entry.start_time}–${entry.end_time}`}
                    </p>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="form-label">Reason <span className="text-gray-400 font-normal text-xs">(optional)</span></label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g. Faculty on leave, Holiday..."
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="flex gap-3">
                        <button onClick={onClose} className="btn btn-secondary flex-1">Keep Class</button>
                        <button
                            onClick={() => onConfirm(reason)}
                            className="btn flex-1 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2"
                        >
                            <XCircle className="w-4 h-4" />Cancel Class
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ── TimetableEntry card ────────────────────────────────────────────────────────
const TimetableEntry = ({ entry, color, canManage, onCancel, onRestore }) => {
    const cancelled = !!entry.is_cancelled;

    return (
        <div className={`p-3 rounded-lg border transition-all ${cancelled
            ? 'border-red-200 bg-red-50 opacity-80'
            : 'border-gray-200 bg-white hover:shadow-md'
            }`}>
            {/* Colour dot + cancelled badge */}
            <div className="flex items-center justify-between mb-2">
                <div className={`w-3 h-3 rounded-full ${cancelled ? 'bg-red-400' : color}`} />
                {cancelled && (
                    <span className="text-xs font-semibold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                        Cancelled
                    </span>
                )}
            </div>

            {/* Course info */}
            <div className={`font-semibold text-sm ${cancelled ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                {entry.course_code}
            </div>
            <div className={`text-xs mb-2 line-clamp-1 ${cancelled ? 'text-gray-400' : 'text-gray-600'}`}>
                {entry.course_name}
            </div>

            {/* Details */}
            <div className="space-y-1">
                <div className="flex items-center text-xs text-gray-500">
                    <Clock className="w-3 h-3 mr-1 flex-shrink-0" />
                    {entry.slot_label || `${entry.start_time}–${entry.end_time}`}
                </div>
                {(entry.room_name || entry.building) && (
                    <div className="flex items-center text-xs text-gray-500">
                        <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                        {entry.room_name}{entry.building ? `, ${entry.building}` : ''}
                    </div>
                )}
                {entry.faculty_name && (
                    <div className="flex items-center text-xs text-gray-500">
                        <Users className="w-3 h-3 mr-1 flex-shrink-0" />
                        {entry.faculty_name}
                    </div>
                )}
                {cancelled && entry.cancelled_reason && (
                    <div className="text-xs text-red-500 italic mt-1">
                        "{entry.cancelled_reason}"
                    </div>
                )}
            </div>

            {/* Cancel / Restore button */}
            {canManage && (
                <div className="mt-2 pt-2 border-t border-gray-100">
                    {cancelled ? (
                        <button
                            onClick={() => onRestore(entry)}
                            className="w-full flex items-center justify-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium py-1 rounded hover:bg-green-50 transition-colors"
                        >
                            <RotateCcw className="w-3 h-3" />Restore Class
                        </button>
                    ) : (
                        <button
                            onClick={() => onCancel(entry)}
                            className="w-full flex items-center justify-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium py-1 rounded hover:bg-red-50 transition-colors"
                        >
                            <XCircle className="w-3 h-3" />Cancel Class
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

// ── Main page ──────────────────────────────────────────────────────────────────
const TimetableGeneratorPage = () => {
    const navigate = useNavigate();
    const { canManageCourses } = useAuth();

    const [timetable, setTimetable] = useState([]);
    const [conflicts, setConflicts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [showConfig, setShowConfig] = useState(false);
    const [generatedResult, setGeneratedResult] = useState(null);

    // Cancel modal
    const [cancelTarget, setCancelTarget] = useState(null);

    // Generator config
    const [slotsPerCourse, setSlotsPerCourse] = useState(2);
    const [selectedDays, setSelectedDays] = useState([...DAYS]);

    // Colour map: course_id → colour class
    const [colorMap, setColorMap] = useState({});

    const showSuccess = (msg) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 4000); };

    // ── Load ──────────────────────────────────────────────────────────────────
    const loadTimetable = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/timetable');
            const rows = res.data.data || [];
            setTimetable(rows);
            buildColorMap(rows);
        } catch {
            // timetable table may not exist yet — that's fine
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadTimetable(); }, []);

    const buildColorMap = (rows) => {
        const map = {};
        let idx = 0;
        rows.forEach(r => {
            if (!map[r.course_id]) map[r.course_id] = COLORS[idx++ % COLORS.length];
        });
        setColorMap(map);
    };

    // ── Generate ──────────────────────────────────────────────────────────────
    const handleGenerate = async () => {
        try {
            setGenerating(true);
            setError('');
            setGeneratedResult(null);
            const res = await api.post('/api/timetable/generate', {
                slotsPerCourse,
                preferredDays: selectedDays
            });
            const result = res.data.data;
            setGeneratedResult(result);
            setTimetable(result.schedule || []);
            setConflicts(result.conflicts || []);
            buildColorMap(result.schedule || []);
            if (!result.success) setError(result.message);
        } catch (err) {
            setError(err.response?.data?.message || 'Generation failed. Make sure courses and rooms exist.');
        } finally {
            setGenerating(false);
        }
    };

    // ── Save ──────────────────────────────────────────────────────────────────
    const handleSave = async () => {
        if (!timetable.length) { setError('Nothing to save. Generate a timetable first.'); return; }
        try {
            setSaving(true);
            setError('');
            await api.post('/api/timetable/save', { schedule: timetable });
            showSuccess(`Timetable saved — ${timetable.length} entries stored.`);
            await loadTimetable(); // reload so IDs are available for cancel/restore
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save timetable');
        } finally {
            setSaving(false);
        }
    };

    // ── Cancel ────────────────────────────────────────────────────────────────
    const handleCancelConfirm = async (reason) => {
        try {
            const res = await api.patch(`/api/timetable/${cancelTarget.id}/cancel`, {
                is_cancelled: true,
                reason
            });
            setTimetable(prev => prev.map(e => e.id === cancelTarget.id ? res.data.data : e));
            setCancelTarget(null);
            showSuccess('Class cancelled.');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to cancel class');
            setCancelTarget(null);
        }
    };

    // ── Restore ───────────────────────────────────────────────────────────────
    const handleRestore = async (entry) => {
        try {
            const res = await api.patch(`/api/timetable/${entry.id}/cancel`, { is_cancelled: false });
            setTimetable(prev => prev.map(e => e.id === entry.id ? res.data.data : e));
            showSuccess('Class restored.');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to restore class');
        }
    };

    // ── Group by day ──────────────────────────────────────────────────────────
    const byDay = DAYS.reduce((acc, day) => {
        acc[day] = timetable
            .filter(e => e.day === day)
            .sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''));
        return acc;
    }, {});

    const cancelledCount = timetable.filter(e => e.is_cancelled).length;

    const toggleDay = (day) => {
        setSelectedDays(prev =>
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    return (
        <div className="space-y-6 animate-fade-in h-full overflow-y-auto">

            {/* Toasts */}
            {successMsg && (
                <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />{successMsg}
                </div>
            )}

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
                                    <Calendar className="w-6 h-6" />Timetable
                                </h2>
                                <p className="text-white/80">
                                    {canManageCourses()
                                        ? 'Auto-generate conflict-free schedules for all courses'
                                        : 'View your class schedule'}
                                </p>
                            </div>
                        </div>
                        {canManageCourses() && (
                            <div className="flex items-center gap-2">
                                <button onClick={() => setShowConfig(!showConfig)}
                                    className="btn btn-secondary flex items-center gap-2">
                                    <RefreshCw className="w-4 h-4" />Configure
                                </button>
                                <button onClick={handleGenerate} disabled={generating}
                                    className="btn btn-accent flex items-center gap-2">
                                    {generating ? <Loader className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                                    {generating ? 'Generating...' : 'Generate'}
                                </button>
                                <button onClick={handleSave} disabled={saving || !timetable.length}
                                    className="btn btn-primary flex items-center gap-2">
                                    {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    {saving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats */}
                {(generatedResult || timetable.length > 0) && (
                    <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-[#800020]">
                                {generatedResult ? generatedResult.total_courses : new Set(timetable.map(e => e.course_id)).size}
                            </div>
                            <div className="text-sm text-gray-600">Courses</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-green-600">
                                {timetable.length - cancelledCount}
                            </div>
                            <div className="text-sm text-gray-600">Active Classes</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-red-500">{cancelledCount}</div>
                            <div className="text-sm text-gray-600">Cancelled</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-orange-500">
                                {generatedResult ? generatedResult.conflicts_count : 0}
                            </div>
                            <div className="text-sm text-gray-600">Conflicts</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Config panel */}
            {showConfig && canManageCourses() && (
                <div className="card p-6 space-y-4">
                    <h3 className="font-semibold text-gray-800">Generator Settings</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="form-label">Slots per course per week</label>
                            <input type="number" min="1" max="5" className="form-input w-32"
                                value={slotsPerCourse}
                                onChange={e => setSlotsPerCourse(parseInt(e.target.value) || 1)} />
                            <p className="text-xs text-gray-400 mt-1">How many class sessions per course per week</p>
                        </div>
                        <div>
                            <label className="form-label">Active days</label>
                            <div className="flex flex-wrap gap-2 mt-1">
                                {DAYS.map(day => (
                                    <button key={day} onClick={() => toggleDay(day)}
                                        className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${selectedDays.includes(day)
                                            ? 'bg-[#800020] text-white'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}>
                                        {day.slice(0, 3)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Conflicts */}
            {conflicts.length > 0 && (
                <div className="card border-l-4 border-orange-400">
                    <div className="p-4">
                        <h3 className="font-semibold text-orange-700 flex items-center gap-2 mb-3">
                            <AlertTriangle className="w-4 h-4" />
                            {conflicts.length} course(s) could not be fully scheduled
                        </h3>
                        <div className="space-y-2">
                            {conflicts.map((c, i) => (
                                <div key={i} className="flex items-center justify-between bg-orange-50 px-4 py-2 rounded-lg text-sm">
                                    <span className="font-medium text-orange-800">{c.course_code} — {c.course_name}</span>
                                    <span className="text-orange-600">{c.reason}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Add more rooms or reduce slots per course to resolve conflicts.</p>
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="card border-l-4 border-red-400 p-4 flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-20">
                    <Loader className="w-8 h-8 animate-spin text-[#800020]" />
                    <span className="ml-3 text-gray-600">Loading timetable...</span>
                </div>
            )}

            {/* Empty */}
            {!loading && timetable.length === 0 && !error && (
                <div className="card p-12 text-center">
                    <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700">No timetable published yet</p>
                    <p className="text-sm text-gray-500 mt-1">
                        {canManageCourses()
                            ? 'Click "Generate" to auto-create a conflict-free timetable from your courses and rooms.'
                            : 'The timetable has not been published yet. Check back later or contact your faculty.'}
                    </p>
                </div>
            )}

            {/* Timetable grid */}
            {!loading && timetable.length > 0 && (
                <>
                    {/* Legend */}
                    {cancelledCount > 0 && (
                        <div className="flex items-center gap-2 px-1 text-sm text-gray-500">
                            <span className="inline-block w-3 h-3 rounded-full bg-red-400" />
                            <span>{cancelledCount} cancelled class{cancelledCount > 1 ? 'es' : ''} shown in red</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                        {DAYS.map(day => {
                            const dayEntries = byDay[day];
                            const dayCancelled = dayEntries.filter(e => e.is_cancelled).length;
                            return (
                                <div key={day} className="card">
                                    <div className="card-header py-3">
                                        <h3 className="text-base font-semibold text-center">{day}</h3>
                                        <p className="text-white/70 text-xs text-center">
                                            {dayEntries.length - dayCancelled} active
                                            {dayCancelled > 0 && `, ${dayCancelled} cancelled`}
                                        </p>
                                    </div>
                                    <div className="p-3 space-y-3 min-h-[200px]">
                                        {dayEntries.length === 0 ? (
                                            <div className="text-center text-gray-400 text-sm py-8">No classes</div>
                                        ) : (
                                            dayEntries.map((entry, i) => (
                                                <TimetableEntry
                                                    key={entry.id || i}
                                                    entry={entry}
                                                    color={colorMap[entry.course_id] || 'bg-gray-400'}
                                                    canManage={canManageCourses() && !!entry.id}
                                                    onCancel={setCancelTarget}
                                                    onRestore={handleRestore}
                                                />
                                            ))
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Cancel modal */}
            {cancelTarget && (
                <CancelModal
                    entry={cancelTarget}
                    onConfirm={handleCancelConfirm}
                    onClose={() => setCancelTarget(null)}
                />
            )}
        </div>
    );
};

export default TimetableGeneratorPage;
