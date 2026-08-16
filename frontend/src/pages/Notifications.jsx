import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  Bell, Check, X, Trash2, Filter, Search, Calendar,
  Info, AlertCircle, ArrowLeft, Lock, Plus, Loader, RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const TYPE_STYLE = {
  warning: { color: 'text-yellow-600 bg-yellow-100', icon: AlertCircle },
  alert: { color: 'text-red-600 bg-red-100', icon: AlertCircle },
  success: { color: 'text-green-600 bg-green-100', icon: Check },
  attendance: { color: 'text-orange-600 bg-orange-100', icon: AlertCircle },
  info: { color: 'text-blue-600 bg-blue-100', icon: Info },
};
const typeStyle = (t) => TYPE_STYLE[t] || TYPE_STYLE.info;

const PRIORITY_COLOR = {
  high: 'text-red-600 bg-red-100',
  medium: 'text-yellow-600 bg-yellow-100',
  low: 'text-green-600 bg-green-100',
};

const Notifications = () => {
  const navigate = useNavigate();
  const { user, canSendNotifications } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '', message: '', type: 'info', priority: 'medium', target_semester: 'all'
  });

  // ── Load ────────────────────────────────────────────────────────────────
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/notifications');
      setNotifications(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const showSuccess = (msg) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000); };

  // ── Mark read ───────────────────────────────────────────────────────────
  const handleMarkRead = async (id) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: 1 } : n));
    } catch { /* ignore */ }
  };

  // ── Mark all read ──────────────────────────────────────────────────────
  const handleMarkAllRead = async () => {
    try {
      await api.put('/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: 1 })));
      showSuccess('All notifications marked as read');
    } catch { /* ignore */ }
  };

  // ── Delete ──────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notification?')) return;
    try {
      await api.delete(`/api/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch { /* ignore */ }
  };

  // Only admin/faculty can delete notifications
  const canDelete = canSendNotifications();

  // ── Send ────────────────────────────────────────────────────────────────
  const handleSend = async () => {
    if (!form.title || !form.message) { setError('Title and message are required.'); return; }
    try {
      setSaving(true);
      setError('');
      await api.post('/api/notifications', {
        title: form.title,
        message: form.message,
        type: form.type,
        priority: form.priority,
        target_semester: form.target_semester
      });
      setShowModal(false);
      setForm({ title: '', message: '', type: 'info', priority: 'medium', target_semester: 'all' });
      showSuccess('Notification sent and saved to database!');
      await fetchNotifications();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setSaving(false);
    }
  };

  // ── Filter ──────────────────────────────────────────────────────────────
  const filtered = notifications.filter(n => {
    if (selectedFilter === 'unread') return !n.read;
    if (selectedFilter === 'read') return n.read;
    if (selectedFilter === 'all') return true;
    return n.type === selectedFilter;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6 animate-fade-in h-full overflow-y-auto">

      {/* Toasts */}
      {successMsg && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
          {successMsg}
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
                  <Bell className="w-6 h-6" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </h2>
                <p className="text-white/80">System notifications — stored in database</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchNotifications} className="btn btn-secondary flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />Refresh
              </button>
              {canSendNotifications() ? (
                <button onClick={() => setShowModal(true)}
                  className="btn btn-accent flex items-center gap-2">
                  <Plus className="w-4 h-4" />New Notification
                </button>
              ) : (
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <Lock className="w-4 h-4" />View only
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#800020]">{notifications.length}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{unreadCount}</div>
            <div className="text-sm text-gray-600">Unread</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">
              {notifications.filter(n => n.priority === 'high').length}
            </div>
            <div className="text-sm text-gray-600">High Priority</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {notifications.filter(n => n.read).length}
            </div>
            <div className="text-sm text-gray-600">Read</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4 px-1">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select value={selectedFilter} onChange={e => setSelectedFilter(e.target.value)}
            className="form-input pl-9 w-48">
            <option value="all">All</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="warning">Warning</option>
            <option value="alert">Alert</option>
            <option value="info">Info</option>
            <option value="success">Success</option>
            <option value="attendance">Attendance</option>
          </select>
        </div>
        <span className="text-sm text-gray-500">{filtered.length} notifications</span>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead}
            className="ml-auto text-sm text-[#800020] hover:underline font-medium flex items-center gap-1">
            <Check className="w-4 h-4" />Mark all as read
          </button>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 animate-spin text-[#800020]" />
          <span className="ml-3 text-gray-600">Loading notifications...</span>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="card p-6 text-center">
          <AlertCircle className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
          <p className="text-gray-700">{error}</p>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 && (
        <div className="card p-12 text-center">
          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700">No notifications</p>
          <p className="text-sm text-gray-500 mt-1">
            {selectedFilter === 'all'
              ? 'No notifications yet. Admin or faculty can send one.'
              : 'No notifications match this filter.'}
          </p>
        </div>
      )}

      {/* List */}
      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map(n => {
            const ts = typeStyle(n.type);
            const Icon = ts.icon;
            const isUnread = !n.read;
            return (
              <div key={n.id}
                className={`card transition-all ${isUnread ? 'border-l-4 border-l-[#800020]' : ''}`}>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-2.5 rounded-full flex-shrink-0 ${ts.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-semibold text-gray-900">{n.title}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLOR[n.priority] || PRIORITY_COLOR.medium}`}>
                            {n.priority}
                          </span>
                          {isUnread && <span className="w-2 h-2 bg-[#800020] rounded-full" />}
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{n.message}</p>
                        <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(n.created_at).toLocaleString()}
                          </span>
                          {n.sender_name && <span>From: {n.sender_name}</span>}
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">{n.type}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {isUnread && (
                        <button onClick={() => handleMarkRead(n.id)}
                          title="Mark as read"
                          className="p-2 text-gray-400 hover:text-green-600 transition-colors">
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      {canDelete && (
                        <button onClick={() => handleDelete(n.id)}
                          title="Delete"
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Send Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-content max-h-[90vh] overflow-y-auto">
            <div className="card-header flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-white">Send Notification</h3>
                <p className="text-white/80 text-sm mt-1">Saved directly to the database</p>
              </div>
              <button onClick={() => setShowModal(false)}
                className="p-2 text-white/80 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="form-label">Type</label>
                <select className="form-input" value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="info">Information</option>
                  <option value="warning">Warning</option>
                  <option value="alert">Alert</option>
                  <option value="success">Success</option>
                  <option value="attendance">Attendance</option>
                </select>
              </div>
              <div>
                <label className="form-label">Title <span className="text-red-500">*</span></label>
                <input type="text" className="form-input" placeholder="Notification title"
                  value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Message <span className="text-red-500">*</span></label>
                <textarea className="form-input" rows="4" placeholder="Notification message..."
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Priority</label>
                  <select className="form-input" value={form.priority}
                    onChange={e => setForm({ ...form, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Target Semester</label>
                  <select className="form-input" value={form.target_semester}
                    onChange={e => setForm({ ...form, target_semester: e.target.value })}>
                    <option value="all">All Students (Broadcast)</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                      <option key={s} value={String(s)}>Semester {s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button onClick={() => { setShowModal(false); setError(''); }}
                  className="btn btn-secondary flex-1">Cancel</button>
                <button onClick={handleSend} disabled={saving}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
                  {saving ? 'Sending...' : 'Send & Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
