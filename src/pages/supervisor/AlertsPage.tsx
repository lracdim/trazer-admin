import { useEffect, useState } from 'react';
import api from '../../api/client';

interface Alert {
    id: string;
    type: string;
    message: string;
    createdAt: string;
    resolvedAt: string | null;
    shift: {
        id: string;
        guardName: string;
        siteName: string;
    };
}

const TYPE_CONFIG: Record<string, { color: string; icon: string; label: string }> = {
    sos: { color: '#EF4444', icon: '🆘', label: 'SOS Alert' },
    out_of_bounds: { color: '#F97316', icon: '🚨', label: 'Out of Bounds' },
    idle: { color: '#FBBF24', icon: '⏸️', label: 'Idle' },
    signal_lost: { color: '#6B7280', icon: '📡', label: 'Signal Lost' },
};

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');
    const [showResolved, setShowResolved] = useState(false);

    useEffect(() => {
        fetchAlerts();
        const interval = setInterval(fetchAlerts, 10000);
        return () => clearInterval(interval);
    }, [filter, showResolved]);

    const fetchAlerts = async () => {
        try {
            const params: any = {};
            if (filter !== 'all') params.type = filter;
            if (!showResolved) params.resolved = 'false';
            const { data } = await api.get('/alerts', { params });
            setAlerts(data.data);
        } catch {
            // Ignore
        } finally {
            setLoading(false);
        }
    };

    const handleResolve = async (alertId: string) => {
        try {
            await api.patch(`/alerts/${alertId}/resolve`);
            setAlerts((prev) =>
                prev.map((a) =>
                    a.id === alertId ? { ...a, resolvedAt: new Date().toISOString() } : a
                )
            );
        } catch {
            // Ignore
        }
    };

    const getElapsed = (iso: string) => {
        const ms = Date.now() - new Date(iso).getTime();
        const mins = Math.floor(ms / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        return `${hrs}h ${mins % 60}m ago`;
    };

    return (
        <div className="px-8 py-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Alerts</h1>
                    <p className="text-sm text-slate-400 mt-1">
                        {alerts.filter((a) => !a.resolvedAt).length} unresolved alerts
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3 mb-6">
                {['all', 'sos', 'out_of_bounds', 'idle', 'signal_lost'].map((type) => (
                    <button
                        key={type}
                        onClick={() => setFilter(type)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filter === type
                            ? 'bg-electric-500/15 text-electric-400 border border-electric-500/30'
                            : 'bg-navy-800 text-slate-400 border border-navy-700 hover:bg-navy-700'
                            }`}
                    >
                        {type === 'all'
                            ? 'All'
                            : TYPE_CONFIG[type]?.label || type}
                    </button>
                ))}

                <div className="ml-auto">
                    <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={showResolved}
                            onChange={(e) => setShowResolved(e.target.checked)}
                            className="rounded"
                        />
                        Show resolved
                    </label>
                </div>
            </div>

            {/* Alert list */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
                </div>
            ) : alerts.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <p className="text-lg font-medium text-slate-300">No alerts</p>
                    <p className="text-sm text-slate-500 mt-1">All clear — no security events detected</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {alerts.map((alert) => {
                        const config = TYPE_CONFIG[alert.type] || { color: '#6B7280', icon: '⚠️', label: alert.type };
                        return (
                            <div
                                key={alert.id}
                                className={`glass-card px-5 py-4 flex items-center gap-4 ${alert.resolvedAt ? 'opacity-50' : ''
                                    }`}
                                style={{ borderLeftWidth: 3, borderLeftColor: config.color }}
                            >
                                <span className="text-2xl">{config.icon}</span>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="text-xs font-bold uppercase px-2 py-0.5 rounded"
                                            style={{
                                                backgroundColor: `${config.color}20`,
                                                color: config.color,
                                            }}
                                        >
                                            {config.label}
                                        </span>
                                        <span className="text-xs text-slate-500">{getElapsed(alert.createdAt)}</span>
                                    </div>
                                    <p className="text-sm mt-1">{alert.message}</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {alert.shift.guardName} • {alert.shift.siteName}
                                    </p>
                                </div>

                                {alert.resolvedAt ? (
                                    <span className="text-xs text-success-400 font-medium px-3 py-1.5 rounded-lg bg-success-500/10">
                                        Resolved
                                    </span>
                                ) : (
                                    <button
                                        onClick={() => handleResolve(alert.id)}
                                        className="text-xs font-medium text-electric-400 px-3 py-1.5 rounded-lg border border-electric-500/30 hover:bg-electric-500/10 transition"
                                    >
                                        Resolve
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
