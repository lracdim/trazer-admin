import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuthStore } from '../stores/authStore';
import StatusBadge from '../components/StatusBadge';
import BottomNav from '../components/BottomNav';

interface Shift {
    id: string;
    status: string;
    startTime: string;
    endTime: string | null;
    site: { id: string; name: string; address: string };
    checkins: { id: string; scannedAt: string; checkpoint: { name: string } }[];
    incidents: { id: string; description: string; createdAt: string }[];
}

export default function DashboardPage() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);
    const [shift, setShift] = useState<Shift | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchActiveShift();
    }, []);

    const fetchActiveShift = async () => {
        try {
            const { data } = await api.get('/shifts/active');
            setShift(data.data);
        } catch {
            setShift(null);
        } finally {
            setLoading(false);
        }
    };

    const handleEndShift = async () => {
        if (!shift) return;
        if (!confirm('Are you sure you want to end your shift?')) return;

        try {
            await api.post('/shifts/end', { shiftId: shift.id });
            navigate('/summary', { state: { shiftId: shift.id } });
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to end shift');
        }
    };

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const getElapsed = (start: string) => {
        const diff = Date.now() - new Date(start).getTime();
        const hrs = Math.floor(diff / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        return `${hrs}h ${mins}m`;
    };

    return (
        <div className="flex min-h-dvh flex-col pb-24">
            {/* Header */}
            <header className="sticky top-0 z-40 border-b border-navy-700 bg-navy-950/90 backdrop-blur-lg px-5 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-400">Welcome back,</p>
                        <h1 className="text-lg font-bold">{user?.name || 'Guard'}</h1>
                    </div>
                    <button
                        onClick={logout}
                        className="rounded-lg border border-navy-600 px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-danger-500/50 hover:text-danger-400"
                    >
                        Sign Out
                    </button>
                </div>
            </header>

            <main className="flex-1 px-5 py-5 space-y-5">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
                    </div>
                ) : shift ? (
                    /* ===== ACTIVE SHIFT VIEW ===== */
                    <>
                        {/* Shift Status Card */}
                        <div className="glass-card p-5 glow-blue animate-slide-up">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Active Shift</h2>
                                <StatusBadge status="active" />
                            </div>
                            <p className="text-xl font-bold">{shift.site.name}</p>
                            <p className="mt-0.5 text-sm text-slate-400">{shift.site.address}</p>
                            <div className="mt-4 flex gap-6 text-sm">
                                <div>
                                    <p className="text-xs text-slate-500">Started</p>
                                    <p className="font-semibold text-electric-400">{formatTime(shift.startTime)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Elapsed</p>
                                    <p className="font-semibold text-cyan-400">{getElapsed(shift.startTime)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Stats Row */}
                        <div className="grid grid-cols-2 gap-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                            <div className="glass-card p-4 text-center">
                                <p className="text-2xl font-bold text-electric-400">{shift.checkins.length}</p>
                                <p className="text-xs text-slate-400 mt-1">Check-ins</p>
                            </div>
                            <div className="glass-card p-4 text-center">
                                <p className="text-2xl font-bold text-warning-400">{shift.incidents.length}</p>
                                <p className="text-xs text-slate-400 mt-1">Incidents</p>
                            </div>
                        </div>

                        {/* Recent Check-ins */}
                        {shift.checkins.length > 0 && (
                            <div className="animate-slide-up" style={{ animationDelay: '0.15s' }}>
                                <h3 className="mb-3 text-sm font-semibold text-slate-300 uppercase tracking-wider">Recent Check-ins</h3>
                                <div className="space-y-2">
                                    {shift.checkins.slice(-3).reverse().map((c) => (
                                        <div key={c.id} className="glass-card flex items-center justify-between px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-success-500/15">
                                                    <svg width="16" height="16" fill="none" stroke="#4ade80" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>
                                                </div>
                                                <span className="text-sm font-medium">{c.checkpoint.name}</span>
                                            </div>
                                            <span className="text-xs text-slate-500">{formatTime(c.scannedAt)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* End Shift Button */}
                        <div className="pt-2 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                            <button onClick={handleEndShift} className="btn btn-danger">
                                End Shift
                            </button>
                        </div>
                    </>
                ) : (
                    /* ===== NO ACTIVE SHIFT ===== */
                    <div className="flex flex-col items-center justify-center py-16 text-center animate-slide-up">
                        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-navy-800 border-2 border-navy-600">
                            <svg width="40" height="40" fill="none" stroke="#64748b" strokeWidth="1.5" viewBox="0 0 24 24">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-slate-200">No Active Shift</h2>
                        <p className="mt-2 text-sm text-slate-400 max-w-xs">
                            Start a new shift to begin tracking your patrol checkpoints.
                        </p>
                        <button onClick={() => navigate('/start-shift')} className="btn btn-primary mt-6 max-w-xs">
                            Start Shift
                        </button>
                    </div>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
