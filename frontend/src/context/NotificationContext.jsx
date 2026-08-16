import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

const POLL_INTERVAL = 15000; // 15 seconds

// Icon/colour per notification type
const TYPE_META = {
    warning: { bg: 'bg-yellow-500', border: 'border-yellow-400' },
    alert: { bg: 'bg-red-600', border: 'border-red-500' },
    success: { bg: 'bg-green-500', border: 'border-green-400' },
    attendance: { bg: 'bg-orange-500', border: 'border-orange-400' },
    info: { bg: 'bg-blue-500', border: 'border-blue-400' },
};
const meta = (t) => TYPE_META[t] || TYPE_META.info;

export const NotificationProvider = ({ children }) => {
    const { user } = useAuth();

    // DB notifications (for unread badge)
    const [unreadCount, setUnreadCount] = useState(0);

    // Live pop-up toasts (in-memory only)
    const [toasts, setToasts] = useState([]);
    const lastSeenIdRef = useRef(null);
    const pollRef = useRef(null);

    // ── Dismiss a toast ────────────────────────────────────────────────────
    const dismissToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    // ── Show a manual toast (used by other parts of the app) ───────────────
    const showToast = useCallback((title, message, type = 'info') => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, title, message, type }]);
        setTimeout(() => dismissToast(id), 6000);
    }, [dismissToast]);

    // ── Poll backend for new notifications ─────────────────────────────────
    const poll = useCallback(async () => {
        if (!user) return;
        try {
            const res = await api.get('/api/notifications');
            const all = res.data.data || [];

            // Unread badge count
            setUnreadCount(all.filter(n => !n.read).length);

            // Find notifications newer than what we've already shown
            if (all.length === 0) return;
            const newestId = all[0].id; // ordered DESC by created_at

            if (lastSeenIdRef.current === null) {
                // First load — just record the current newest, don't pop anything
                lastSeenIdRef.current = newestId;
                return;
            }

            // Show toasts for every notification newer than lastSeen
            const fresh = all.filter(n => n.id > lastSeenIdRef.current);
            if (fresh.length > 0) {
                lastSeenIdRef.current = fresh[0].id; // fresh[0] is the newest
                fresh.reverse().forEach(n => {       // show oldest first
                    const id = `notif-${n.id}`;
                    setToasts(prev => [...prev, { id, title: n.title, message: n.message, type: n.type }]);
                    setTimeout(() => dismissToast(id), 7000);
                });
            }
        } catch {
            // silently ignore poll errors
        }
    }, [user, dismissToast]);

    // ── Start / stop polling when user logs in/out ─────────────────────────
    useEffect(() => {
        if (!user) {
            clearInterval(pollRef.current);
            setToasts([]);
            setUnreadCount(0);
            lastSeenIdRef.current = null;
            return;
        }
        poll(); // immediate first fetch
        pollRef.current = setInterval(poll, POLL_INTERVAL);
        return () => clearInterval(pollRef.current);
    }, [user, poll]);

    return (
        <NotificationContext.Provider value={{ unreadCount, showToast, dismissToast }}>
            {children}

            {/* ── Toast stack (bottom-right) ─────────────────────────────────── */}
            <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
                {toasts.map(toast => {
                    const m = meta(toast.type);
                    return (
                        <div
                            key={toast.id}
                            className={`pointer-events-auto flex items-start gap-3 bg-white rounded-xl shadow-2xl border-l-4 ${m.border} p-4 animate-fade-in`}
                        >
                            {/* Colour dot */}
                            <div className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${m.bg}`} />

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 leading-tight">{toast.title}</p>
                                <p className="text-xs text-gray-600 mt-0.5 leading-snug">{toast.message}</p>
                            </div>

                            {/* Dismiss */}
                            <button
                                onClick={() => dismissToast(toast.id)}
                                className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    );
                })}
            </div>
        </NotificationContext.Provider>
    );
};
