import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const navItems = [
    // ── Operations ──
    {
        path: '/admin',
        label: 'Dashboard',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
            </svg>
        ),
        end: true,
    },
    {
        path: '/admin/map',
        label: 'Live Map',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" />
            </svg>
        ),
    },
    {
        path: '/admin/alerts',
        label: 'Alerts',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
        ),
    },
    {
        path: '/admin/incidents',
        label: 'Incidents',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line>
            </svg>
        ),
    },
    {
        path: '/admin/guards',
        label: 'Guards',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
        ),
    },
    {
        path: '/admin/sites',
        label: 'Sites',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
            </svg>
        ),
    },
    {
        path: '/admin/schedule',
        label: 'Schedule',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
        ),
    },
    // ── Divider ──
    { divider: true, label: 'ADMIN' },
    // ── Admin Pages ──
    {
        path: '/admin/profile',
        label: 'Profile',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
        ),
    },
    {
        path: '/admin/organization',
        label: 'Organization',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
            </svg>
        ),
    },
    {
        path: '/admin/billing',
        label: 'Billing',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" />
            </svg>
        ),
    },
    {
        path: '/admin/settings',
        label: 'Settings',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
        ),
    },
    {
        path: '/admin/integrations',
        label: 'Integrations',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
            </svg>
        ),
    },
    {
        path: '/admin/api',
        label: 'API Keys',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.78 7.78 5.5 5.5 0 017.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
            </svg>
        ),
    },
    {
        path: '/admin/audit-logs',
        label: 'Audit Logs',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
            </svg>
        ),
    },
    { divider: true, label: 'SYSTEM' },
    {
        path: '/admin/download',
        label: 'Download App',
        icon: (
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
            </svg>
        ),
    },
] as any[];

export default function AdminLayout() {
    const user = useAuthStore((s) => s.user);
    const token = useAuthStore((s) => s.accessToken);
    const logout = useAuthStore((s) => s.logout);
    const navigate = useNavigate();

    const [sosActive, setSosActive] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState<{ id: string, title: string, message: string, type: string, createdAt: Date }[]>([]);

    useEffect(() => {
        if (!token) return;

        const socket: Socket = io(API_URL, {
            auth: { token },
            withCredentials: true,
            transports: ['websocket'],
        });

        socket.on('connect', () => {
            console.log('🔌 Connected to Command Center Real-time feed', socket.id);
            toast.success('Connected to Live Security Feed', { position: 'bottom-right' });
        });

        socket.on('connect_error', (error) => {
            console.error('Socket Connection Error:', error);
            toast.error('Real-time feed disconnected: ' + error.message, { id: 'socket-err', position: 'bottom-right' });
        });

        socket.on('notification:new', (data: { title: string; message: string; type: 'info' | 'warning' | 'error' | 'success' }) => {
            console.log("🔔 Received notification:", data);

            setNotifications(prev => [{
                id: Math.random().toString(),
                title: data.title,
                message: data.message,
                type: data.type,
                createdAt: new Date()
            }, ...prev].slice(0, 50)); // Keep max 50

            if (data.type === 'error') {
                toast.error(`${data.title}: ${data.message}`, { duration: 8000 });
            } else if (data.type === 'warning') {
                toast(`${data.title}: ${data.message}`, { icon: '⚠️', duration: 6000 });
            } else {
                toast.success(`${data.title}: ${data.message}`);
            }
        });

        socket.on('alert:new', (alert) => {
            console.log("🚨 Received alert:", alert);

            setNotifications(prev => [{
                id: alert.id || Math.random().toString(),
                title: `🚨 ${alert.type.toUpperCase()} ALERT`,
                message: alert.message || `Alert Triggered by ${alert.shift?.guardName} at ${alert.shift?.siteName || 'Unknown Site'}`,
                type: 'error',
                createdAt: new Date(alert.createdAt || Date.now())
            }, ...prev].slice(0, 50));

            if (alert.type === 'sos') {
                setSosActive(true);
                toast.error(`SOS TRIGGERED by ${alert.shift?.guardName} at ${alert.shift?.siteName}!`, {
                    duration: 15000,
                    style: { background: '#EF4444', color: '#fff', fontWeight: 'bold' }
                });
            } else {
                toast(`New Alert: ${alert.type.toUpperCase()}`, { icon: '🚨' });
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [token]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex min-h-dvh">
            {/* Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-navy-700 bg-navy-900">
                {/* Brand */}
                <div className="flex items-center gap-3 border-b border-navy-700 px-5 py-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500">
                        <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                    </div>
                    <div>
                        <h1 className="text-base font-bold text-gradient">Spade Security</h1>
                        <p className="text-xs text-slate-500">Admin Control Center</p>
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
                    {navItems.map((item, idx) =>
                        item.divider ? (
                            <div key={idx} className="pt-4 pb-2 px-3">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600">{item.label}</p>
                            </div>
                        ) : (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                onClick={() => { if (item.path === '/admin/alerts') setSosActive(false); }}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${item.path === '/admin/alerts' && sosActive
                                        ? 'bg-red-500/20 text-red-400 border border-red-500 animate-pulse'
                                        : isActive
                                            ? 'bg-purple-500/10 text-purple-400'
                                            : 'text-slate-400 hover:bg-navy-800 hover:text-slate-200'
                                    }`
                                }
                            >
                                {item.icon}
                                {item.label}
                                {item.path === '/admin/alerts' && sosActive && (
                                    <span className="ml-auto w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                                )}
                            </NavLink>
                        )
                    )}
                </nav>

                {/* User Info */}
                <div className="border-t border-navy-700 px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{user?.name}</p>
                            <p className="truncate text-xs text-purple-400 capitalize">{user?.role}</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-navy-800 hover:text-danger-400"
                            title="Sign Out"
                        >
                            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="ml-64 flex-1 flex flex-col min-h-screen bg-navy-950">
                {/* Top Header */}
                <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-navy-700 bg-navy-900/90 px-8 backdrop-blur-md">
                    <div></div> {/* Spacer */}

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="relative rounded-full p-2 text-slate-400 hover:bg-navy-800 hover:text-slate-200 transition-colors"
                            >
                                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                </svg>
                                {/* Unread Indicator */}
                                {notifications.length > 0 && (
                                    <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow shadow-red-500/50">
                                        {notifications.length > 9 ? '9+' : notifications.length}
                                    </span>
                                )}
                            </button>

                            {/* Dropdown panel */}
                            {showNotifications && (
                                <div className="absolute right-0 mt-3 w-80 rounded-xl border border-navy-700 bg-navy-800 shadow-2xl glass-card overflow-hidden z-50">
                                    <div className="border-b border-navy-700 px-4 py-3 flex items-center justify-between bg-navy-900/50">
                                        <h3 className="font-semibold text-slate-200">Notifications</h3>
                                        {notifications.length > 0 && (
                                            <button
                                                onClick={() => setNotifications([])}
                                                className="text-xs text-slate-400 hover:text-slate-200 transition"
                                            >
                                                Clear all
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-96 overflow-y-auto p-2 space-y-1">
                                        {notifications.length === 0 ? (
                                            <div className="p-6 text-center text-sm text-slate-500">
                                                No new notifications
                                            </div>
                                        ) : notifications.map(notif => (
                                            <div key={notif.id} className="rounded-lg p-3 hover:bg-navy-700 transition cursor-default group" onClick={() => setShowNotifications(false)}>
                                                <div className="flex gap-3">
                                                    <div className="text-xl mt-0.5">
                                                        {notif.type === 'error' ? '🚨' : notif.type === 'warning' ? '⚠️' : 'ℹ️'}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-200 group-hover:text-white transition">{notif.title}</p>
                                                        <p className="text-xs text-slate-400 mt-1 leading-snug">{notif.message}</p>
                                                        <p className="text-[10px] text-slate-500 mt-2 font-medium">
                                                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Download App Button */}
                        <button
                            onClick={() => navigate('/admin/download')}
                            className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-purple-500/20 transition-all hover:bg-purple-700 hover:shadow-purple-500/40 active:scale-95"
                        >
                            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            <span className="hidden sm:inline">Download Trazer Mobile</span>
                        </button>
                    </div>
                </header>

                <div className="flex-1">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
