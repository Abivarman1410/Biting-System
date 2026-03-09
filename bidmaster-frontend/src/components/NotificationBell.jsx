import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showDropdown, setShowDropdown] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();
    // Assuming useSocket can be used for global notifications too or we create a new hook
    // For now, let's just fetch periodically or via a dedicated websocket topic

    const fetchNotifications = async () => {
        try {
            const [res, countRes] = await Promise.all([
                api.get('/user/notifications'),
                api.get('/user/notifications/unread-count')
            ]);
            setNotifications(res.data);
            setUnreadCount(countRes.data.count);
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000); // Poll every 30s as fallback
            return () => clearInterval(interval);
        }
    }, [user]);

    const markAsRead = async (id) => {
        try {
            await api.put(`/user/notifications/${id}/read`);
            fetchNotifications();
        } catch (err) { console.error(err); }
    };

    if (!user) return null;

    return (
        <div className="relative">
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="relative p-2 text-gray-400 hover:text-primary transition-colors bg-gray-100 dark:bg-dark border border-gray-200 dark:border-gray-800 rounded-xl"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white ring-2 ring-white dark:ring-darker animate-bounce">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)}></div>
                    <div className="absolute right-0 mt-4 w-80 bg-white dark:bg-dark border border-gray-200 dark:border-gray-800 rounded-[2rem] shadow-2xl z-50 overflow-hidden transform origin-top-right transition-all">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-darker/50 flex items-center justify-between">
                            <h3 className="font-black text-gray-900 dark:text-white uppercase tracking-widest text-xs">Notifications</h3>
                            <span className="text-[10px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase tracking-tighter">Real-time</span>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                            {notifications.length === 0 ? (
                                <div className="p-10 text-center">
                                    <p className="text-gray-400 text-sm font-medium">All caught up! 🎉</p>
                                </div>
                            ) : (
                                notifications.map(n => (
                                    <div
                                        key={n.id}
                                        className={`p-5 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-darker transition-colors cursor-pointer ${!n.read ? 'bg-primary/5 dark:bg-primary/5' : ''}`}
                                        onClick={() => {
                                            markAsRead(n.id);
                                            if (n.link) navigate(n.link);
                                            setShowDropdown(false);
                                        }}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="font-bold text-gray-900 dark:text-white text-sm">{n.title || 'Update'}</p>
                                            <span className="text-[10px] text-gray-400 font-mono">{new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{n.message}</p>
                                        {!n.read && (
                                            <div className="mt-2 flex items-center gap-1">
                                                <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                                                <span className="text-[10px] text-primary font-black uppercase">New Alert</span>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                        <Link
                            to="/dashboard"
                            className="block p-4 text-center text-[10px] font-black text-gray-400 hover:text-primary border-t border-gray-100 dark:border-gray-800 uppercase tracking-[0.2em] bg-gray-50/30 dark:bg-darker/30 transition-all"
                            onClick={() => setShowDropdown(false)}
                        >
                            View All History
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}
