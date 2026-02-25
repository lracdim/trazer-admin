import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

interface ActiveShift {
    id: string;
    status: string;
    startTime: string;
    guard: { id: string; name: string; email: string };
    site: { id: string; name: string; address: string };
    checkinCount: number;
    incidentCount: number;
}

export default function SupervisorDashboard() {
    const navigate = useNavigate();
    const [shifts, setShifts] = useState<ActiveShift[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchActiveShifts();
        const interval = setInterval(fetchActiveShifts, 30000); // auto-refresh every 30s
        return () => clearInterval(interval);
    }, []);

    const fetchActiveShifts = async () => {
        try {
            const { data } = await api.get('/supervisor/shifts/active');
            setShifts(data.data);
            setError('');
        } catch {
            setError('Failed to load active shifts');
        } finally {
            setLoading(false);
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
        <div className="px-8 py-6">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Active Shifts</h1>
                <p className="text-sm text-slate-400 mt-1">Real-time monitoring of all active guard shifts</p>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="glass-card px-5 py-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Active Now</p>
                    <p className="text-3xl font-bold text-electric-400 mt-1">{shifts.length}</p>
                </div>
                <div className="glass-card px-5 py-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Total Check-ins</p>
                    <p className="text-3xl font-bold text-success-400 mt-1">{shifts.reduce((sum, s) => sum + s.checkinCount, 0)}</p>
                </div>
                <div className="glass-card px-5 py-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Incidents</p>
                    <p className="text-3xl font-bold text-warning-400 mt-1">{shifts.reduce((sum, s) => sum + s.incidentCount, 0)}</p>
                </div>
            </div>

            {/* Active Shifts Table */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
                </div>
            ) : error ? (
                <div className="glass-card p-6 text-center text-danger-400">{error}</div>
            ) : shifts.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <p className="text-lg font-medium text-slate-300">No active shifts right now</p>
                    <p className="text-sm text-slate-500 mt-1">Guards will appear here when they start their shifts</p>
                </div>
            ) : (
                <div className="glass-card overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-navy-700 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                                <th className="px-5 py-3">Guard</th>
                                <th className="px-5 py-3">Site</th>
                                <th className="px-5 py-3">Started</th>
                                <th className="px-5 py-3">Elapsed</th>
                                <th className="px-5 py-3 text-center">Check-ins</th>
                                <th className="px-5 py-3 text-center">Incidents</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-navy-700/50">
                            {shifts.map((shift) => (
                                <tr
                                    key={shift.id}
                                    className="transition hover:bg-navy-800/30 cursor-pointer"
                                    onClick={() => navigate(`/supervisor/shifts/${shift.id}`)}
                                >
                                    <td className="px-5 py-4">
                                        <p className="font-medium">{shift.guard.name}</p>
                                        <p className="text-xs text-slate-500">{shift.guard.email}</p>
                                    </td>
                                    <td className="px-5 py-4">
                                        <p className="text-sm">{shift.site.name}</p>
                                    </td>
                                    <td className="px-5 py-4 text-sm text-slate-300">{formatTime(shift.startTime)}</td>
                                    <td className="px-5 py-4 text-sm font-medium text-cyan-400">{getElapsed(shift.startTime)}</td>
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-success-500/15 px-2 text-xs font-bold text-success-400">
                                            {shift.checkinCount}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <span className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold ${shift.incidentCount > 0
                                                ? 'bg-warning-500/15 text-warning-400'
                                                : 'bg-navy-700/50 text-slate-500'
                                            }`}>
                                            {shift.incidentCount}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <StatusBadge status="active" />
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="text-xs text-electric-400 font-medium">View →</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
