import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/client';

interface ShiftDetail {
    id: string;
    status: string;
    startTime: string;
    endTime: string | null;
    guard: { id: string; name: string; email: string };
    site: { id: string; name: string; address: string };
    checkins: { id: string; scannedAt: string; latitude: string; longitude: string; checkpoint: { id: string; name: string } }[];
    incidents: { id: string; description: string; photoPath: string | null; createdAt: string }[];
    missedCheckpoints: { id: string; name: string }[];
    completionPercentage: number;
    totalCheckpoints: number;
    scannedCheckpoints: number;
}

export default function ShiftDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [shift, setShift] = useState<ShiftDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchShift();
    }, [id]);

    const fetchShift = async () => {
        try {
            const { data } = await api.get(`/supervisor/shifts/${id}`);
            setShift(data.data);
        } catch {
            setError('Shift not found');
        } finally {
            setLoading(false);
        }
    };

    const downloadCSV = () => {
        window.open(`${api.defaults.baseURL}/supervisor/shifts/${id}/report?format=csv`, '_blank');
    };

    const formatDateTime = (iso: string) =>
        new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
            </div>
        );
    }

    if (error || !shift) {
        return (
            <div className="px-8 py-6">
                <div className="glass-card p-8 text-center text-danger-400">{error}</div>
            </div>
        );
    }

    // Merge checkins + incidents into a timeline
    const timeline = [
        ...shift.checkins.map((c) => ({
            type: 'checkin' as const,
            time: c.scannedAt,
            data: c,
        })),
        ...shift.incidents.map((i) => ({
            type: 'incident' as const,
            time: i.createdAt,
            data: i,
        })),
    ].sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

    return (
        <div className="px-8 py-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/supervisor')} className="rounded-lg p-2 text-slate-400 hover:text-white transition hover:bg-navy-800">
                        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold">Shift Detail</h1>
                        <p className="text-sm text-slate-400">{shift.guard.name} @ {shift.site.name}</p>
                    </div>
                </div>
                <button onClick={downloadCSV} className="btn btn-outline max-w-fit !py-2 !px-4 !min-h-0">
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Export CSV
                </button>
            </div>

            {/* Info cards */}
            <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="glass-card px-5 py-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Status</p>
                    <p className={`mt-1 text-lg font-bold capitalize ${shift.status === 'active' ? 'text-success-400' : 'text-slate-300'}`}>
                        {shift.status}
                    </p>
                </div>
                <div className="glass-card px-5 py-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Started</p>
                    <p className="mt-1 text-lg font-bold text-electric-400">{formatDateTime(shift.startTime)}</p>
                </div>
                <div className="glass-card px-5 py-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Completion</p>
                    <div className="mt-1 flex items-center gap-2">
                        <p className={`text-lg font-bold ${shift.completionPercentage === 100 ? 'text-success-400' : shift.completionPercentage >= 50 ? 'text-warning-400' : 'text-danger-400'
                            }`}>
                            {shift.completionPercentage}%
                        </p>
                        <span className="text-xs text-slate-500">{shift.scannedCheckpoints}/{shift.totalCheckpoints}</span>
                    </div>
                </div>
                <div className="glass-card px-5 py-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Incidents</p>
                    <p className={`mt-1 text-lg font-bold ${shift.incidents.length > 0 ? 'text-warning-400' : 'text-slate-400'}`}>
                        {shift.incidents.length}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
                {/* Timeline */}
                <div className="col-span-2">
                    <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">Activity Timeline</h2>

                    {timeline.length === 0 ? (
                        <div className="glass-card p-8 text-center text-slate-500">No activity recorded yet</div>
                    ) : (
                        <div className="relative space-y-0">
                            {/* Vertical line */}
                            <div className="absolute left-5 top-3 bottom-3 w-px bg-navy-600" />

                            {timeline.map((item, i) => (
                                <div key={`${item.type}-${i}`} className="relative flex gap-4 py-3">
                                    {/* Dot */}
                                    <div className={`relative z-10 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${item.type === 'checkin' ? 'bg-success-500/15' : 'bg-warning-500/15'
                                        }`}>
                                        {item.type === 'checkin' ? (
                                            <svg width="16" height="16" fill="none" stroke="#4ade80" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>
                                        ) : (
                                            <svg width="16" height="16" fill="none" stroke="#fbbf24" strokeWidth="2.5" viewBox="0 0 24 24">
                                                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
                                            </svg>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="glass-card flex-1 px-4 py-3">
                                        <div className="flex items-center justify-between">
                                            <p className="font-medium text-sm">
                                                {item.type === 'checkin'
                                                    ? `Checked in: ${(item.data as any).checkpoint.name}`
                                                    : 'Incident Reported'}
                                            </p>
                                            <span className="text-xs text-slate-500">{formatTime(item.time)}</span>
                                        </div>
                                        {item.type === 'incident' && (
                                            <p className="mt-1 text-sm text-slate-400">{(item.data as any).description}</p>
                                        )}
                                        {item.type === 'checkin' && (
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                GPS: {(item.data as any).latitude}, {(item.data as any).longitude}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Missed Checkpoints sidebar */}
                <div>
                    <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">Missed Checkpoints</h2>

                    {shift.missedCheckpoints.length === 0 ? (
                        <div className="glass-card p-6 text-center border-success-500/20">
                            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-success-500/15">
                                <svg width="20" height="20" fill="none" stroke="#4ade80" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>
                            </div>
                            <p className="text-sm font-medium text-success-400">All checkpoints scanned!</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {shift.missedCheckpoints.map((cp) => (
                                <div key={cp.id} className="glass-card flex items-center gap-3 px-4 py-3 border-danger-500/20">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-danger-500/15">
                                        <svg width="14" height="14" fill="none" stroke="#f87171" strokeWidth="2.5" viewBox="0 0 24 24">
                                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </div>
                                    <span className="text-sm font-medium text-danger-400">{cp.name}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Completion Progress */}
                    <div className="mt-6 glass-card p-5">
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Progress</p>
                        <div className="h-2 w-full rounded-full bg-navy-700 overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${shift.completionPercentage === 100
                                        ? 'bg-success-500'
                                        : shift.completionPercentage >= 50
                                            ? 'bg-warning-500'
                                            : 'bg-danger-500'
                                    }`}
                                style={{ width: `${shift.completionPercentage}%` }}
                            />
                        </div>
                        <p className="mt-2 text-center text-sm">
                            <span className="font-bold text-electric-400">{shift.scannedCheckpoints}</span>
                            <span className="text-slate-500"> / {shift.totalCheckpoints} checkpoints</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
