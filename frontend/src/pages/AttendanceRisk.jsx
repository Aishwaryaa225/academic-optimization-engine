import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
    AlertTriangle, TrendingDown, TrendingUp, Search,
    ArrowLeft, Loader, Users, BookOpen, Filter, RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RISK_CONFIG = {
    critical: { label: 'Critical', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-400', bar: 'bg-red-500', icon: '🔴' },
    high: { label: 'High Risk', bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-400', bar: 'bg-orange-500', icon: '🟠' },
    medium: { label: 'Medium', bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-400', bar: 'bg-yellow-500', icon: '🟡' },
    low: { label: 'Watch', bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-400', bar: 'bg-blue-500', icon: '🔵' },
    safe: { label: 'Safe', bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-400', bar: 'bg-green-500', icon: '🟢' },
};

const AttendanceRisk = () => {
    const navigate = useNavigate();
    const { user, isStudent } = useAuth();

    const [summary, setSummary] = useState(null);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [riskFilter, setRiskFilter] = useState('all');
    const [courseFilter, setCourseFilter] = useState('all');
    const [expandedRow, setExpandedRow] = useState(null);

    const fetchRisk = async () => {
        try {
            setLoading(true);
            setError('');

            if (isStudent()) {
                // Students see only their own risk
                const res = await api.get(`/api/risk/student/${user.id}`);
                setRecords(res.data.data || []);
                setSummary(null);
            } else {
                const res = await api.get('/api/risk');
                const data = res.data.data;
                setSummary(data);
                setRecords(data.records || []);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load risk data. Make sure attendance records exist.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchRisk(); }, []);

    // Unique courses for filter dropdown
    const courses = [...new Map(records.map(r => [r.course_id, { id: r.course_id, code: r.course_code, name: r.course_name }])).values()];

    const filtered = records.filter(r => {
        const matchSearch =
            r.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.roll_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.course_code?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchRisk = riskFilter === 'all' || r.risk === riskFilter;
        const matchCourse = courseFilter === 'all' || String(r.course_id) === courseFilter;
        return matchSearch && matchRisk && matchCourse;
    });

    const cfg = (risk) => RISK_CONFIG[risk] || RISK_CONFIG.safe;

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
                                    <AlertTriangle className="w-6 h-6" />
                                    {isStudent() ? 'My Attendance Risk' : 'Attendance Risk Predictor'}
                                </h2>
                                <p className="text-white/80">
                                    {isStudent()
                                        ? 'Your attendance status and shortage warnings across all courses'
                                        : 'AI-powered early warning system for attendance shortages'}
                                </p>
                            </div>
                        </div>
                        <button onClick={fetchRisk} className="btn btn-accent flex items-center gap-2">
                            <RefreshCw className="w-4 h-4" /> Refresh
                        </button>
                    </div>
                </div>

                {/* Summary stats — admin/faculty only */}
                {summary && (
                    <div className="p-6 grid grid-cols-2 md:grid-cols-5 gap-4">
                        {Object.entries(RISK_CONFIG).map(([key, c]) => (
                            <div key={key}
                                className={`text-center p-3 rounded-lg border-2 cursor-pointer transition-all ${riskFilter === key ? `${c.bg} ${c.border}` : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                onClick={() => setRiskFilter(riskFilter === key ? 'all' : key)}
                            >
                                <div className="text-2xl mb-1">{c.icon}</div>
                                <div className={`text-2xl font-bold ${c.text}`}>{summary.by_risk[key] || 0}</div>
                                <div className="text-xs text-gray-600">{c.label}</div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Student summary */}
                {isStudent() && records.length > 0 && (
                    <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-[#800020]">{records.length}</div>
                            <div className="text-sm text-gray-600">Courses Tracked</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-red-600">
                                {records.filter(r => r.risk === 'critical' || r.risk === 'high').length}
                            </div>
                            <div className="text-sm text-gray-600">At Risk</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-green-600">
                                {records.filter(r => r.risk === 'safe').length}
                            </div>
                            <div className="text-sm text-gray-600">Safe</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">
                                {records.length > 0
                                    ? (records.reduce((a, r) => a + r.attendance_pct, 0) / records.length).toFixed(1)
                                    : 0}%
                            </div>
                            <div className="text-sm text-gray-600">Avg Attendance</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Student critical/high risk alert banner */}
            {isStudent() && !loading && !error && records.filter(r => r.risk === 'critical' || r.risk === 'high').length > 0 && (
                <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-5">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-bold text-red-800 text-base mb-1">Attendance Shortage Warning</h3>
                            <p className="text-red-700 text-sm">
                                You are at risk of attendance shortage in{' '}
                                <strong>{records.filter(r => r.risk === 'critical' || r.risk === 'high').length}</strong>{' '}
                                course{records.filter(r => r.risk === 'critical' || r.risk === 'high').length > 1 ? 's' : ''}.
                                The minimum required attendance is <strong>75%</strong>. Review each course below and attend upcoming classes regularly.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Student all-safe banner */}
            {isStudent() && !loading && !error && records.length > 0 && records.filter(r => r.risk === 'critical' || r.risk === 'high').length === 0 && (
                <div className="rounded-2xl border-2 border-green-300 bg-green-50 p-5">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">✅</span>
                        <div>
                            <h3 className="font-bold text-green-800 text-base">You're on track!</h3>
                            <p className="text-green-700 text-sm">All your courses are above the 75% attendance threshold. Keep it up!</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            {!isStudent() && (
                <div className="flex flex-wrap items-center gap-4 px-1">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input type="text" placeholder="Search student or course..."
                            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            className="form-input pl-9 w-64" />
                    </div>
                    <select value={riskFilter} onChange={e => setRiskFilter(e.target.value)} className="form-input w-40">
                        <option value="all">All Risk Levels</option>
                        {Object.entries(RISK_CONFIG).map(([k, c]) => (
                            <option key={k} value={k}>{c.icon} {c.label}</option>
                        ))}
                    </select>
                    <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)} className="form-input w-52">
                        <option value="all">All Courses</option>
                        {courses.map(c => <option key={c.id} value={String(c.id)}>{c.code} — {c.name}</option>)}
                    </select>
                    <span className="text-sm text-gray-500 ml-auto">{filtered.length} records</span>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-20">
                    <Loader className="w-8 h-8 animate-spin text-[#800020]" />
                    <span className="ml-3 text-gray-600">Analysing attendance patterns...</span>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="card p-8 text-center">
                    <AlertTriangle className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
                    <p className="text-gray-700 font-medium">{error}</p>
                    <p className="text-sm text-gray-500 mt-1">
                        {isStudent() 
                            ? 'You need to have attendance records marked to see your risk status. Ask your faculty to mark attendance.'
                            : 'Add attendance records first, then come back here.'}
                    </p>
                </div>
            )}

            {/* Empty */}
            {!loading && !error && filtered.length === 0 && (
                <div className="card p-12 text-center">
                    <TrendingUp className="w-12 h-12 text-green-400 mx-auto mb-3" />
                    <p className="text-lg font-medium text-gray-700">No records match your filters</p>
                    <p className="text-sm text-gray-500 mt-1">Try changing the risk level or course filter.</p>
                </div>
            )}

            {/* Records */}
            {!loading && !error && filtered.length > 0 && (
                <div className="space-y-3">
                    {filtered.map((r, i) => {
                        const c = cfg(r.risk);
                        const isExpanded = expandedRow === i;
                        return (
                            <div key={i}
                                className={`card border-l-4 ${c.border} cursor-pointer hover:shadow-lg transition-all`}
                                onClick={() => setExpandedRow(isExpanded ? null : i)}
                            >
                                <div className="p-5">
                                    <div className="flex items-center justify-between flex-wrap gap-3">
                                        {/* Left: student + course */}
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${c.bg}`}>
                                                {c.icon}
                                            </div>
                                            <div>
                                                {!isStudent() && (
                                                    <div className="font-semibold text-gray-900">{r.student_name}
                                                        {r.roll_number && <span className="text-gray-400 text-sm ml-2">({r.roll_number})</span>}
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <BookOpen className="w-3 h-3" />
                                                    {r.course_code} — {r.course_name}
                                                </div>
                                                {!isStudent() && r.department && (
                                                    <div className="text-xs text-gray-400">{r.department} • Sem {r.semester}</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Right: percentage + badge */}
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <div className={`text-2xl font-bold ${c.text}`}>{r.attendance_pct}%</div>
                                                <div className="text-xs text-gray-500">{r.attended}/{r.total_classes} classes</div>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
                                                {c.label}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Progress bar */}
                                    <div className="mt-3">
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div className={`h-2 rounded-full transition-all ${c.bar}`}
                                                style={{ width: `${Math.min(r.attendance_pct, 100)}%` }} />
                                        </div>
                                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                                            <span>0%</span>
                                            <span className="text-red-500 font-medium">75% threshold</span>
                                            <span>100%</span>
                                        </div>
                                    </div>

                                    {/* Recommendation */}
                                    <div className={`mt-3 text-sm px-3 py-2 rounded-lg ${c.bg} ${c.text}`}>
                                        💡 {r.recommendation}
                                    </div>

                                    {/* Expanded details */}
                                    {isExpanded && (
                                        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div className="text-center p-3 bg-gray-50 rounded-lg">
                                                <div className="font-bold text-gray-800">{r.total_classes}</div>
                                                <div className="text-gray-500">Total Classes</div>
                                            </div>
                                            <div className="text-center p-3 bg-green-50 rounded-lg">
                                                <div className="font-bold text-green-700">{r.attended}</div>
                                                <div className="text-gray-500">Attended</div>
                                            </div>
                                            <div className="text-center p-3 bg-red-50 rounded-lg">
                                                <div className="font-bold text-red-700">{r.absences}</div>
                                                <div className="text-gray-500">Absences</div>
                                            </div>
                                            <div className="text-center p-3 bg-yellow-50 rounded-lg">
                                                <div className="font-bold text-yellow-700">{r.lates}</div>
                                                <div className="text-gray-500">Late</div>
                                            </div>
                                            {r.risk !== 'safe' && r.risk !== 'low' && (
                                                <div className="col-span-2 md:col-span-4 p-3 bg-orange-50 rounded-lg text-orange-800 text-center">
                                                    {r.risk === 'critical'
                                                        ? `⚠️ Need ${r.classes_needed_to_recover} consecutive attendance(s) to recover`
                                                        : `⚠️ Only ${r.classes_until_shortage} more absence(s) before shortage`
                                                    }
                                                </div>
                                            )}
                                            {r.last_seen && (
                                                <div className="col-span-2 md:col-span-4 text-center text-gray-400 text-xs">
                                                    Last attendance recorded: {r.last_seen}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AttendanceRisk;
