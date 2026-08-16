import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    UserCheck, Search, ArrowLeft, Loader, AlertTriangle,
    CheckCircle, Users, BookOpen, Clock, Mail, BarChart2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SLOTS = [
    { label: '08:00 – 09:30', start: '08:00', end: '09:30' },
    { label: '09:45 – 11:15', start: '09:45', end: '11:15' },
    { label: '11:30 – 13:00', start: '11:30', end: '13:00' },
    { label: '14:00 – 15:30', start: '14:00', end: '15:30' },
    { label: '15:45 – 17:15', start: '15:45', end: '17:15' },
];

const SubstituteFinderPage = () => {
    const navigate = useNavigate();
    const { canManageCourses } = useAuth();

    const [courses, setCourses] = useState([]);
    const [workload, setWorkload] = useState([]);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingInit, setLoadingInit] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('finder'); // 'finder' | 'workload'

    // Form state
    const [courseId, setCourseId] = useState('');
    const [day, setDay] = useState('Monday');
    const [slotIdx, setSlotIdx] = useState(0);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const init = async () => {
            try {
                const [cRes, wRes] = await Promise.all([
                    api.get('/api/courses'),
                    api.get('/api/substitutes/workload')
                ]);
                setCourses(cRes.data.data || []);
                setWorkload(wRes.data.data || []);
            } catch (err) {
                setError('Failed to load initial data');
            } finally {
                setLoadingInit(false);
            }
        };
        init();
    }, []);

    const handleFind = async () => {
        if (!courseId) { setError('Please select a course.'); return; }
        try {
            setLoading(true);
            setError('');
            setResult(null);
            const slot = SLOTS[slotIdx];
            const res = await api.post('/api/substitutes/find', {
                courseId: parseInt(courseId),
                day,
                startTime: slot.start,
                endTime: slot.end,
                date
            });
            setResult(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to find substitutes');
        } finally {
            setLoading(false);
        }
    };

    const maxClasses = workload.length > 0 ? Math.max(...workload.map(w => w.weekly_classes || 0), 1) : 1;

    return (
        <div className="space-y-6 animate-fade-in h-full overflow-y-auto">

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
                                    <UserCheck className="w-6 h-6" />Substitute Faculty Finder
                                </h2>
                                <p className="text-white/80">Find available faculty to cover a cancelled class</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="px-6 pb-0 flex gap-1 border-b border-white/20">
                    {[
                        { key: 'finder', label: 'Find Substitute', icon: Search },
                        { key: 'workload', label: 'Faculty Workload', icon: BarChart2 },
                    ].map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key
                                    ? 'border-white text-white'
                                    : 'border-transparent text-white/60 hover:text-white/80'
                                    }`}>
                                <Icon className="w-4 h-4" />{tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {loadingInit && (
                <div className="flex items-center justify-center py-20">
                    <Loader className="w-8 h-8 animate-spin text-[#800020]" />
                    <span className="ml-3 text-gray-600">Loading...</span>
                </div>
            )}

            {!loadingInit && activeTab === 'finder' && (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                    {/* Search form */}
                    <div className="lg:col-span-2 card p-6 space-y-4 self-start">
                        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                            <Search className="w-4 h-4 text-[#800020]" />Search Parameters
                        </h3>

                        <div>
                            <label className="form-label">Course <span className="text-red-500">*</span></label>
                            <select className="form-input" value={courseId} onChange={e => setCourseId(e.target.value)}>
                                <option value="">Select a course</option>
                                {courses.map(c => (
                                    <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="form-label">Day</label>
                            <select className="form-input" value={day} onChange={e => setDay(e.target.value)}>
                                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="form-label">Time Slot</label>
                            <select className="form-input" value={slotIdx} onChange={e => setSlotIdx(parseInt(e.target.value))}>
                                {SLOTS.map((s, i) => <option key={i} value={i}>{s.label}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="form-label">Date</label>
                            <input type="date" className="form-input" value={date} onChange={e => setDate(e.target.value)} />
                        </div>

                        {error && <p className="text-red-500 text-sm">{error}</p>}

                        <button onClick={handleFind} disabled={loading}
                            className="btn btn-primary w-full flex items-center justify-center gap-2">
                            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                            {loading ? 'Searching...' : 'Find Substitutes'}
                        </button>
                    </div>

                    {/* Results */}
                    <div className="lg:col-span-3 space-y-4">
                        {!result && !loading && (
                            <div className="card p-12 text-center">
                                <UserCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-600">Select a course and time slot, then click "Find Substitutes"</p>
                            </div>
                        )}

                        {result && (
                            <>
                                {/* Course info */}
                                <div className="card p-4 border-l-4 border-[#800020]">
                                    <div className="flex items-center gap-3">
                                        <BookOpen className="w-5 h-5 text-[#800020]" />
                                        <div>
                                            <div className="font-semibold text-gray-900">
                                                {result.course.code} — {result.course.name}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                Original faculty: {result.course.original_faculty || 'Unassigned'} •
                                                {result.slot.day}, {SLOTS[slotIdx]?.label} • {result.slot.date}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Available substitutes */}
                                <div>
                                    {/* Same department — highlighted section */}
                                    {result.substitutes.filter(f => f.same_department).length > 0 && (
                                        <div className="mb-4">
                                            <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                Same Department — Best Match ({result.substitutes.filter(f => f.same_department).length})
                                            </h3>
                                            <div className="space-y-3">
                                                {result.substitutes.filter(f => f.same_department).map((f, i) => (
                                                    <div key={f.faculty_id}
                                                        className="card p-4 border-l-4 border-green-500 bg-green-50/40">
                                                        <div className="flex items-center justify-between flex-wrap gap-2">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm bg-green-600">
                                                                    {i + 1}
                                                                </div>
                                                                <div>
                                                                    <div className="font-semibold text-gray-900">{f.faculty_name}</div>
                                                                    <div className="text-sm text-gray-500">{f.department}</div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-semibold">
                                                                    ✅ Same Dept
                                                                </span>
                                                                <span className="px-2 py-1 bg-green-200 text-green-800 text-xs rounded-full font-semibold">
                                                                    Best Match
                                                                </span>
                                                                <a href={`mailto:${f.email}`}
                                                                    className="flex items-center gap-1 text-xs text-[#800020] hover:underline"
                                                                    onClick={e => e.stopPropagation()}>
                                                                    <Mail className="w-3 h-3" />{f.email}
                                                                </a>
                                                            </div>
                                                        </div>
                                                        <p className="text-xs text-green-700 mt-2 ml-12 font-medium">{f.match_reason}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Other available faculty */}
                                    {result.substitutes.filter(f => !f.same_department).length > 0 && (
                                        <div>
                                            <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-blue-500" />
                                                Other Available Faculty ({result.substitutes.filter(f => !f.same_department).length})
                                            </h3>
                                            <div className="space-y-3">
                                                {result.substitutes.filter(f => !f.same_department).map((f, i) => (
                                                    <div key={f.faculty_id}
                                                        className="card p-4 border-l-4 border-gray-300">
                                                        <div className="flex items-center justify-between flex-wrap gap-2">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm bg-gray-400">
                                                                    {i + 1}
                                                                </div>
                                                                <div>
                                                                    <div className="font-semibold text-gray-900">{f.faculty_name}</div>
                                                                    <div className="text-sm text-gray-500">{f.department}</div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                                                                    Different Dept
                                                                </span>
                                                                <a href={`mailto:${f.email}`}
                                                                    className="flex items-center gap-1 text-xs text-[#800020] hover:underline"
                                                                    onClick={e => e.stopPropagation()}>
                                                                    <Mail className="w-3 h-3" />{f.email}
                                                                </a>
                                                            </div>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-2 ml-12">{f.match_reason}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {result.substitutes.length === 0 && (
                                        <div className="card p-6 text-center text-gray-500">
                                            <AlertTriangle className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                                            No faculty available at this time slot.
                                        </div>
                                    )}
                                </div>

                                {/* Busy faculty */}
                                {result.busy_faculty.length > 0 && (
                                    <div>
                                        <h3 className="font-semibold text-gray-600 mb-3 flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-red-400" />
                                            Busy at this time ({result.busy_faculty.length})
                                        </h3>
                                        <div className="space-y-2">
                                            {result.busy_faculty.map(f => (
                                                <div key={f.faculty_id}
                                                    className="card p-3 border-l-4 border-red-200 opacity-70 flex items-center justify-between">
                                                    <div>
                                                        <span className="font-medium text-gray-700">{f.faculty_name}</span>
                                                        <span className="text-sm text-gray-400 ml-2">— {f.department}</span>
                                                    </div>
                                                    <span className="text-xs text-red-500 bg-red-50 px-2 py-1 rounded-full">Busy</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Workload tab */}
            {!loadingInit && activeTab === 'workload' && (
                <div className="card">
                    <div className="card-header">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <BarChart2 className="w-5 h-5" />Faculty Weekly Workload
                        </h3>
                        <p className="text-white/80 text-sm">Classes assigned per faculty from the saved timetable</p>
                    </div>
                    <div className="p-6 space-y-4">
                        {workload.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                <p>No faculty found. Add faculty members first.</p>
                            </div>
                        ) : (
                            workload.map(f => (
                                <div key={f.id} className="flex items-center gap-4">
                                    <div className="w-40 text-sm font-medium text-gray-800 truncate">{f.name}</div>
                                    <div className="text-xs text-gray-400 w-32 truncate">{f.department}</div>
                                    <div className="flex-1">
                                        <div className="w-full bg-gray-100 rounded-full h-3">
                                            <div
                                                className="h-3 rounded-full bg-gradient-to-r from-[#800020] to-[#A52A2A] transition-all"
                                                style={{ width: `${(f.weekly_classes / maxClasses) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="text-sm font-bold text-[#800020] w-16 text-right">
                                        {f.weekly_classes} class{f.weekly_classes !== 1 ? 'es' : ''}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubstituteFinderPage;
