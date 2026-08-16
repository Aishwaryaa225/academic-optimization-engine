import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import {
    Shield, Search, Filter, Trash2, RefreshCw, ArrowLeft,
    Loader, ChevronLeft, ChevronRight, BarChart2, Clock,
    User, Database, AlertTriangle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Colour coding per action type
const ACTION_STYLE = {
    CREATE: 'bg-green-100 text-green-700',
    UPDATE: 'bg-blue-100 text-blue-700',
    DELETE: 'bg-red-100 text-red-700',
    MARK_ATTENDANCE: 'bg-purple-100 text-purple-700',
    GENERATE_TIMETABLE: 'bg-indigo-100 text-indigo-700',
    SAVE_TIMETABLE: 'bg-indigo-100 text-indigo-700',
    FIND_SUBSTITUTE: 'bg-teal-100 text-teal-700',
    LOGIN: 'bg-gray-100 text-gray-600',
    REGISTER: 'bg-yellow-100 text-yellow-700',
};

const ENTITY_ICON = {
    Student: '👤',
    Course: '📚',
    Faculty: '🎓',
    Attendance: '📋',
    Room: '🚪',
    Notification: '🔔',
    Timetable: '📅',
    Auth: '🔑',
    Database: '🗄️',
};

const actionStyle = (action) => ACTION_STYLE[action] || 'bg-gray-100 text-gray-600';
const entityIcon = (entity) => ENTITY_ICON[entity] || '📄';

const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
};

const AuditTrail = () => {
    const navigate = useNavigate();

    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('logs'); // 'logs' | 'stats'
    const [expandedRow, setExpandedRow] = useState(null);

    // Pagination
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [total, setTotal] = useState(0);
    const LIMIT = 50;

    // Filters
    const [search, setSearch] = useState('');
    const [entityFilter, setEntity] = useState('');
    const [actionFilter, setAction] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const fetchLogs = useCallback(async (p = 1) => {
        try {
            setLoading(true);
            setError('');
            const params = new URLSearchParams({
                page: p, limit: LIMIT,
                ...(search && { search }),
                ...(entityFilter && { entity: entityFilter }),
                ...(actionFilter && { action: actionFilter }),
                ...(fromDate && { from: fromDate }),
                ...(toDate && { to: toDate }),
            });
            const res = await api.get(`/api/audit?${params}`);
            setLogs(res.data.data || []);
            setPage(res.data.page || 1);
            setPages(res.data.pages || 1);
            setTotal(res.data.total || 0);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load audit log');
        } finally {
            setLoading(false);
        }
    }, [search, entityFilter, actionFilter, fromDate, toDate]);

    const fetchStats = async () => {
        try {
            const res = await api.get('/api/audit/stats');
            setStats(res.data.data);
        } catch { /* ignore */ }
    };

    useEffect(() => { fetchLogs(1); fetchStats(); }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchLogs(1);
    };

    const handleClear = async () => {
        if (!window.confirm('Permanently delete all audit log entries? This cannot be undone.')) return;
        try {
            await api.delete('/api/audit');
            setLogs([]);
            setTotal(0);
            setStats(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to clear audit log');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in h-full overflow-y-auto">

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
                                    <Shield className="w-6 h-6" />Audit Trail
                                </h2>
                                <p className="text-white/80">Complete log of every data change in the system</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => { fetchLogs(page); fetchStats(); }}
                                className="btn btn-accent flex items-center gap-2">
                                <RefreshCw className="w-4 h-4" />Refresh
                            </button>
                            <button onClick={handleClear}
                                className="btn btn-secondary flex items-center gap-2 text-red-400 hover:text-red-300">
                                <Trash2 className="w-4 h-4" />Clear Log
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats bar */}
                {stats && (
                    <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-[#800020]">{stats.total}</div>
                            <div className="text-sm text-gray-600">Total Events</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-green-600">
                                {stats.by_action?.find(a => a.action === 'CREATE')?.count || 0}
                            </div>
                            <div className="text-sm text-gray-600">Creates</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">
                                {stats.by_action?.find(a => a.action === 'UPDATE')?.count || 0}
                            </div>
                            <div className="text-sm text-gray-600">Updates</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-red-600">
                                {stats.by_action?.find(a => a.action === 'DELETE')?.count || 0}
                            </div>
                            <div className="text-sm text-gray-600">Deletes</div>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="px-6 pb-0 flex gap-1 border-b border-white/20">
                    {[
                        { key: 'logs', label: 'Event Log', icon: Clock },
                        { key: 'stats', label: 'Statistics', icon: BarChart2 },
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

            {/* ── LOGS TAB ─────────────────────────────────────────────────────── */}
            {activeTab === 'logs' && (
                <>
                    {/* Filters */}
                    <form onSubmit={handleSearch} className="card p-4">
                        <div className="flex flex-wrap items-end gap-3">
                            <div className="relative flex-1 min-w-[200px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input type="text" placeholder="Search user, path, entity..."
                                    value={search} onChange={e => setSearch(e.target.value)}
                                    className="form-input pl-9 w-full" />
                            </div>
                            <select value={entityFilter} onChange={e => setEntity(e.target.value)} className="form-input w-36">
                                <option value="">All Entities</option>
                                {['Student', 'Course', 'Faculty', 'Attendance', 'Room', 'Notification', 'Timetable', 'Auth', 'Database'].map(e => (
                                    <option key={e} value={e}>{e}</option>
                                ))}
                            </select>
                            <select value={actionFilter} onChange={e => setAction(e.target.value)} className="form-input w-36">
                                <option value="">All Actions</option>
                                {['CREATE', 'UPDATE', 'DELETE', 'MARK_ATTENDANCE', 'GENERATE_TIMETABLE', 'SAVE_TIMETABLE', 'LOGIN', 'REGISTER'].map(a => (
                                    <option key={a} value={a}>{a}</option>
                                ))}
                            </select>
                            <div className="flex items-center gap-2">
                                <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                                    className="form-input w-36" placeholder="From" />
                                <span className="text-gray-400">–</span>
                                <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                                    className="form-input w-36" placeholder="To" />
                            </div>
                            <button type="submit" className="btn btn-primary flex items-center gap-2">
                                <Filter className="w-4 h-4" />Filter
                            </button>
                            <button type="button" onClick={() => {
                                setSearch(''); setEntity(''); setAction(''); setFromDate(''); setToDate('');
                                setTimeout(() => fetchLogs(1), 0);
                            }} className="btn btn-secondary text-sm">Reset</button>
                        </div>
                        <div className="mt-2 text-sm text-gray-500">{total} events found</div>
                    </form>

                    {/* Error */}
                    {error && (
                        <div className="card p-4 border-l-4 border-red-400 flex items-center gap-3">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                            <p className="text-red-700">{error}</p>
                        </div>
                    )}

                    {/* Loading */}
                    {loading && (
                        <div className="flex items-center justify-center py-16">
                            <Loader className="w-7 h-7 animate-spin text-[#800020]" />
                            <span className="ml-3 text-gray-600">Loading audit log...</span>
                        </div>
                    )}

                    {/* Log entries */}
                    {!loading && logs.length === 0 && (
                        <div className="card p-12 text-center">
                            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-lg font-medium text-gray-700">No audit events yet</p>
                            <p className="text-sm text-gray-500 mt-1">Events are recorded automatically when data is created, updated, or deleted.</p>
                        </div>
                    )}

                    {!loading && logs.length > 0 && (
                        <div className="space-y-2">
                            {logs.map((log, i) => (
                                <div key={log.id}
                                    className="card cursor-pointer hover:shadow-md transition-all"
                                    onClick={() => setExpandedRow(expandedRow === i ? null : i)}>
                                    <div className="p-4">
                                        <div className="flex items-center justify-between flex-wrap gap-2">
                                            {/* Left */}
                                            <div className="flex items-center gap-3">
                                                <span className="text-xl">{entityIcon(log.entity)}</span>
                                                <div>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${actionStyle(log.action)}`}>
                                                            {log.action}
                                                        </span>
                                                        <span className="text-sm font-medium text-gray-800">{log.entity}</span>
                                                        {log.entity_id && (
                                                            <span className="text-xs text-gray-400">#{log.entity_id}</span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <User className="w-3 h-3" />{log.user_name}
                                                            <span className="capitalize text-gray-400">({log.user_role})</span>
                                                        </span>
                                                        <span className="font-mono text-gray-400">{log.method} {log.path}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Right */}
                                            <div className="text-right">
                                                <div className="text-xs text-gray-400">{timeAgo(log.created_at)}</div>
                                                <div className="text-xs text-gray-300">
                                                    {new Date(log.created_at).toLocaleString()}
                                                </div>
                                                <span className={`text-xs font-medium ${log.status_code >= 400 ? 'text-red-500' : 'text-green-600'
                                                    }`}>
                                                    HTTP {log.status_code}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Expanded payload */}
                                        {expandedRow === i && log.payload && (
                                            <div className="mt-3 pt-3 border-t border-gray-100">
                                                <p className="text-xs font-medium text-gray-500 mb-1">Payload</p>
                                                <pre className="text-xs bg-gray-50 rounded p-3 overflow-x-auto text-gray-700 max-h-40">
                                                    {(() => {
                                                        try { return JSON.stringify(JSON.parse(log.payload), null, 2); }
                                                        catch { return log.payload; }
                                                    })()}
                                                </pre>
                                                {log.ip_address && (
                                                    <p className="text-xs text-gray-400 mt-1">IP: {log.ip_address}</p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {pages > 1 && (
                        <div className="flex items-center justify-center gap-4 py-4">
                            <button onClick={() => fetchLogs(page - 1)} disabled={page <= 1}
                                className="btn btn-secondary flex items-center gap-1 disabled:opacity-40">
                                <ChevronLeft className="w-4 h-4" />Prev
                            </button>
                            <span className="text-sm text-gray-600">Page {page} of {pages}</span>
                            <button onClick={() => fetchLogs(page + 1)} disabled={page >= pages}
                                className="btn btn-secondary flex items-center gap-1 disabled:opacity-40">
                                Next<ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* ── STATS TAB ────────────────────────────────────────────────────── */}
            {activeTab === 'stats' && stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* By Entity */}
                    <div className="card">
                        <div className="card-header">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Database className="w-4 h-4" />Events by Entity
                            </h3>
                        </div>
                        <div className="p-5 space-y-3">
                            {stats.by_entity.map(e => (
                                <div key={e.entity} className="flex items-center gap-3">
                                    <span className="text-lg w-6">{entityIcon(e.entity)}</span>
                                    <span className="text-sm font-medium text-gray-700 w-28">{e.entity}</span>
                                    <div className="flex-1 bg-gray-100 rounded-full h-3">
                                        <div className="h-3 rounded-full bg-[#800020]"
                                            style={{ width: `${Math.min((e.count / (stats.total || 1)) * 100, 100)}%` }} />
                                    </div>
                                    <span className="text-sm font-bold text-gray-600 w-10 text-right">{e.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* By Action */}
                    <div className="card">
                        <div className="card-header">
                            <h3 className="font-semibold flex items-center gap-2">
                                <BarChart2 className="w-4 h-4" />Events by Action
                            </h3>
                        </div>
                        <div className="p-5 space-y-3">
                            {stats.by_action.map(a => (
                                <div key={a.action} className="flex items-center gap-3">
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold w-36 text-center ${actionStyle(a.action)}`}>
                                        {a.action}
                                    </span>
                                    <div className="flex-1 bg-gray-100 rounded-full h-3">
                                        <div className="h-3 rounded-full bg-blue-500"
                                            style={{ width: `${Math.min((a.count / (stats.total || 1)) * 100, 100)}%` }} />
                                    </div>
                                    <span className="text-sm font-bold text-gray-600 w-10 text-right">{a.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Users */}
                    <div className="card">
                        <div className="card-header">
                            <h3 className="font-semibold flex items-center gap-2">
                                <User className="w-4 h-4" />Most Active Users
                            </h3>
                        </div>
                        <div className="p-5 space-y-3">
                            {stats.top_users.length === 0 ? (
                                <p className="text-gray-400 text-sm text-center py-4">No user activity yet</p>
                            ) : stats.top_users.map((u, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-7 h-7 rounded-full bg-[#800020] text-white text-xs flex items-center justify-center font-bold">
                                        {i + 1}
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-gray-800">{u.user_name}</div>
                                        <div className="text-xs text-gray-400 capitalize">{u.user_role}</div>
                                    </div>
                                    <span className="text-sm font-bold text-[#800020]">{u.count} events</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent events */}
                    <div className="card">
                        <div className="card-header">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Clock className="w-4 h-4" />Recent Events
                            </h3>
                        </div>
                        <div className="p-5 space-y-2">
                            {stats.recent.map(log => (
                                <div key={log.id} className="flex items-center gap-2 text-sm">
                                    <span className="text-base">{entityIcon(log.entity)}</span>
                                    <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${actionStyle(log.action)}`}>
                                        {log.action}
                                    </span>
                                    <span className="text-gray-700 flex-1">{log.entity} by {log.user_name}</span>
                                    <span className="text-gray-400 text-xs whitespace-nowrap">{timeAgo(log.created_at)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'stats' && !stats && (
                <div className="card p-12 text-center">
                    <BarChart2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No statistics available yet.</p>
                </div>
            )}
        </div>
    );
};

export default AuditTrail;
