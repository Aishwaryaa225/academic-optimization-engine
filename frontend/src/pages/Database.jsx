import React, { useState, useEffect } from 'react';
import {
    Database, Users, BookOpen, DoorOpen, Calendar, RefreshCw,
    Download, ArrowLeft, CheckCircle, ChevronLeft, ChevronRight,
    Table, Link, Bell, Clock, Shield, Loader
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

// All tables in the database
const ALL_TABLES = [
    { key: 'users', label: 'Users', icon: Users, color: 'text-blue-600 bg-blue-100', desc: 'All user accounts (admin, faculty, student, parent)' },
    { key: 'courses', label: 'Courses', icon: BookOpen, color: 'text-green-600 bg-green-100', desc: 'Academic courses with faculty assignments' },
    { key: 'rooms', label: 'Rooms', icon: DoorOpen, color: 'text-purple-600 bg-purple-100', desc: 'Classrooms, labs, and other spaces' },
    { key: 'attendance', label: 'Attendance', icon: Calendar, color: 'text-orange-600 bg-orange-100', desc: 'Student attendance records per course' },
    { key: 'timetable', label: 'Timetable', icon: Clock, color: 'text-indigo-600 bg-indigo-100', desc: 'Generated weekly schedule entries' },
    { key: 'parent_student', label: 'Parent–Student', icon: Link, color: 'text-pink-600 bg-pink-100', desc: 'Links between parent accounts and students' },
    { key: 'notifications', label: 'Notifications', icon: Bell, color: 'text-yellow-600 bg-yellow-100', desc: 'System notifications sent to users' },
    { key: 'audit_log', label: 'Audit Log', icon: Shield, color: 'text-gray-600 bg-gray-100', desc: 'Full log of every data-changing API call' },
];

const PAGE_SIZE = 50;

const DatabasePage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(false);
    const [selectedTable, setSelectedTable] = useState(null);
    const [tableData, setTableData] = useState([]);
    const [tableTotal, setTableTotal] = useState(0);
    const [tablePage, setTablePage] = useState(0);
    const [tableLoading, setTableLoading] = useState(false);
    const [backupMsg, setBackupMsg] = useState('');

    // Auto-load stats on mount
    useEffect(() => { fetchStats(); }, []);

    const fetchStats = async () => {
        setStatsLoading(true);
        try {
            const res = await api.get('/api/database/stats');
            if (res.data.success) setStats(res.data.data);
        } catch {
            setStats(null);
        }
        setStatsLoading(false);
    };

    const browseTable = async (tableKey, page = 0) => {
        setSelectedTable(tableKey);
        setTablePage(page);
        setTableLoading(true);
        setTableData([]);
        try {
            const res = await api.get(`/api/database/browse/${tableKey}`, {
                params: { limit: PAGE_SIZE, offset: page * PAGE_SIZE }
            });
            setTableData(res.data.data || []);
            setTableTotal(res.data.total || 0);
        } catch {
            setTableData([]);
            setTableTotal(0);
        }
        setTableLoading(false);
    };

    const handleBackup = async () => {
        try {
            const res = await api.post('/api/database/backup');
            if (res.data.success) {
                setBackupMsg('✅ Backup created: ' + res.data.file);
            } else {
                setBackupMsg('Backup failed');
            }
        } catch {
            setBackupMsg('Backup failed — check backend logs');
        }
        setTimeout(() => setBackupMsg(''), 6000);
    };

    const handleDownloadBackup = async () => {
        try {
            // Trigger a download via the backup endpoint with download=true
            const res = await api.get('/api/database/backup/download', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement('a');
            a.href = url;
            a.download = `academic_engine_backup_${new Date().toISOString().split('T')[0]}.db`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            setBackupMsg('Download failed — try creating a backup first');
            setTimeout(() => setBackupMsg(''), 4000);
        }
    };

    const getCount = (tableKey) => {
        if (!stats) return '—';
        const s = stats[tableKey];
        if (!s) return '—';
        return typeof s === 'object' ? s.total ?? '—' : s;
    };

    const totalPages = Math.ceil(tableTotal / PAGE_SIZE);
    const columns = tableData.length > 0 ? Object.keys(tableData[0]) : [];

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
                                    <Database className="w-6 h-6" />Database Management
                                </h2>
                                <p className="text-white/80">Browse all tables and view live data</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={fetchStats} disabled={statsLoading}
                                className="btn btn-accent flex items-center gap-2">
                                <RefreshCw className={`w-4 h-4 ${statsLoading ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <button onClick={handleBackup} className="btn btn-secondary flex items-center gap-2">
                                <Download className="w-4 h-4" />Backup
                            </button>
                            <button onClick={handleDownloadBackup} className="btn btn-secondary flex items-center gap-2"
                                title="Download the database file">
                                <Download className="w-4 h-4" />Download DB
                            </button>
                        </div>
                    </div>
                </div>

                {/* Connection info */}
                <div className="p-4 flex flex-wrap items-center gap-6 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-gray-700 font-medium">SQLite Connected</span>
                        <span className="font-mono text-xs text-gray-500">academic_engine.db</span>
                    </div>
                    <div className="text-sm text-gray-500">
                        Logged in as <strong>{user?.name}</strong> ({user?.role})
                    </div>
                    {backupMsg && (
                        <div className="text-sm text-green-700 font-medium">{backupMsg}</div>
                    )}
                </div>
            </div>

            {/* Table cards grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {ALL_TABLES.map(t => {
                    const Icon = t.icon;
                    const count = getCount(t.key);
                    const isSelected = selectedTable === t.key;
                    return (
                        <button key={t.key}
                            onClick={() => browseTable(t.key, 0)}
                            className={`rounded-xl p-4 text-left transition-all border-2 hover:shadow-md ${isSelected
                                ? 'border-[#800020] bg-[#800020]/5 shadow-md'
                                : 'border-gray-200 bg-white hover:border-[#800020]/40'
                                }`}>
                            <div className={`inline-flex p-2 rounded-lg ${t.color} mb-3`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <div className="text-2xl font-bold text-gray-900 mb-0.5">
                                {statsLoading ? <span className="text-gray-300">...</span> : count}
                            </div>
                            <div className="font-semibold text-gray-800 text-sm">{t.label}</div>
                            <div className="text-xs text-gray-400 mt-1 leading-tight">{t.desc}</div>
                        </button>
                    );
                })}
            </div>

            {/* Detailed stats breakdown */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Users breakdown */}
                    <div className="card p-4">
                        <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Users className="w-4 h-4 text-blue-600" />Users by Role
                        </h4>
                        {[
                            { label: 'Admins', val: stats.users?.admins, color: 'text-purple-700' },
                            { label: 'Faculty', val: stats.users?.faculty, color: 'text-blue-700' },
                            { label: 'Students', val: stats.users?.students, color: 'text-green-700' },
                            { label: 'Parents', val: stats.users?.parents, color: 'text-pink-700' },
                        ].map(r => (
                            <div key={r.label} className="flex justify-between text-sm py-1 border-b border-gray-50 last:border-0">
                                <span className="text-gray-500">{r.label}</span>
                                <span className={`font-bold ${r.color}`}>{r.val ?? 0}</span>
                            </div>
                        ))}
                    </div>

                    {/* Attendance breakdown */}
                    <div className="card p-4">
                        <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-orange-600" />Attendance Status
                        </h4>
                        {[
                            { label: 'Present', val: stats.attendance?.present, color: 'text-green-700' },
                            { label: 'Absent', val: stats.attendance?.absent, color: 'text-red-700' },
                            { label: 'Late', val: stats.attendance?.late, color: 'text-yellow-700' },
                        ].map(r => (
                            <div key={r.label} className="flex justify-between text-sm py-1 border-b border-gray-50 last:border-0">
                                <span className="text-gray-500">{r.label}</span>
                                <span className={`font-bold ${r.color}`}>{r.val ?? 0}</span>
                            </div>
                        ))}
                    </div>

                    {/* Parent-Student links */}
                    <div className="card p-4">
                        <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Link className="w-4 h-4 text-pink-600" />Parent Links
                        </h4>
                        <div className="flex justify-between text-sm py-1">
                            <span className="text-gray-500">Total Links</span>
                            <span className="font-bold text-pink-700">{stats.parent_student?.total ?? 0}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1">
                            <span className="text-gray-500">Parent Accounts</span>
                            <span className="font-bold text-pink-700">{stats.users?.parents ?? 0}</span>
                        </div>
                    </div>

                    {/* Timetable */}
                    <div className="card p-4">
                        <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-indigo-600" />Timetable
                        </h4>
                        <div className="flex justify-between text-sm py-1">
                            <span className="text-gray-500">Scheduled Slots</span>
                            <span className="font-bold text-indigo-700">{stats.timetable?.total ?? 0}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1">
                            <span className="text-gray-500">Audit Entries</span>
                            <span className="font-bold text-gray-700">{stats.audit_log?.total ?? 0}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Table browser */}
            {selectedTable && (
                <div className="card">
                    <div className="card-header">
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Table className="w-5 h-5" />
                                {ALL_TABLES.find(t => t.key === selectedTable)?.label} Table
                                <span className="text-white/70 text-sm font-normal">({tableTotal} rows)</span>
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-white/80">
                                <button
                                    onClick={() => browseTable(selectedTable, tablePage - 1)}
                                    disabled={tablePage === 0}
                                    className="p-1 rounded hover:bg-white/20 disabled:opacity-30">
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <span>Page {tablePage + 1} / {Math.max(totalPages, 1)}</span>
                                <button
                                    onClick={() => browseTable(selectedTable, tablePage + 1)}
                                    disabled={tablePage >= totalPages - 1}
                                    className="p-1 rounded hover:bg-white/20 disabled:opacity-30">
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {tableLoading ? (
                        <div className="flex items-center justify-center py-16">
                            <Loader className="w-6 h-6 animate-spin text-[#800020]" />
                            <span className="ml-2 text-gray-600">Loading rows...</span>
                        </div>
                    ) : tableData.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">No rows found in this table.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead className="bg-gray-800 text-white">
                                    <tr>
                                        {columns.map(col => (
                                            <th key={col} className="px-3 py-2.5 text-left font-semibold whitespace-nowrap border-r border-gray-700 last:border-0">
                                                {col}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {tableData.map((row, ri) => (
                                        <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                            {columns.map(col => {
                                                const val = row[col];
                                                const display = val === null || val === undefined ? (
                                                    <span className="text-gray-300 italic">null</span>
                                                ) : typeof val === 'string' && val.length > 60 ? (
                                                    <span title={val}>{val.slice(0, 60)}…</span>
                                                ) : (
                                                    String(val)
                                                );
                                                // Colour-code role and status columns
                                                let cellClass = 'px-3 py-2 text-gray-800 whitespace-nowrap border-r border-gray-100 last:border-0';
                                                if (col === 'role') {
                                                    const roleColors = { admin: 'text-purple-700 font-semibold', faculty: 'text-blue-700 font-semibold', student: 'text-green-700 font-semibold', parent: 'text-pink-700 font-semibold' };
                                                    cellClass += ' ' + (roleColors[val] || '');
                                                }
                                                if (col === 'status') {
                                                    const statusColors = { present: 'text-green-700 font-semibold', absent: 'text-red-700 font-semibold', late: 'text-yellow-700 font-semibold' };
                                                    cellClass += ' ' + (statusColors[val] || '');
                                                }
                                                return <td key={col} className={cellClass}>{display}</td>;
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination footer */}
                    {totalPages > 1 && (
                        <div className="p-4 flex items-center justify-between border-t border-gray-100 text-sm text-gray-500">
                            <span>Showing {tablePage * PAGE_SIZE + 1}–{Math.min((tablePage + 1) * PAGE_SIZE, tableTotal)} of {tableTotal} rows</span>
                            <div className="flex gap-2">
                                <button onClick={() => browseTable(selectedTable, tablePage - 1)}
                                    disabled={tablePage === 0}
                                    className="btn btn-secondary py-1 px-3 text-xs disabled:opacity-40">
                                    Previous
                                </button>
                                <button onClick={() => browseTable(selectedTable, tablePage + 1)}
                                    disabled={tablePage >= totalPages - 1}
                                    className="btn btn-secondary py-1 px-3 text-xs disabled:opacity-40">
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Prompt to select a table */}
            {!selectedTable && (
                <div className="card p-10 text-center">
                    <Table className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">Click any table card above to browse its rows</p>
                    <p className="text-sm text-gray-400 mt-1">All 8 database tables are available</p>
                </div>
            )}
        </div>
    );
};

export default DatabasePage;
