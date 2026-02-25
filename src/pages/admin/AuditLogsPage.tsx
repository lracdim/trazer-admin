import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [actionFilter, setActionFilter] = useState('');
    const [page, setPage] = useState(1);

    const fetchLogs = async (p: number, action: string) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page: String(p), limit: '20' });
            if (action) params.append('action', action);
            const r = await api.get(`/admin/audit-logs?${params}`);
            setLogs(r.data.data.data);
            setPagination(r.data.data.pagination);
        } catch { }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchLogs(page, actionFilter); }, [page, actionFilter]);

    return (
        <div className="px-8 py-6">
            <h1 className="text-2xl font-bold mb-6">Audit Logs</h1>

            <div className="glass-card p-4 mb-6">
                <div className="flex gap-3 items-center">
                    <input className="flex-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" placeholder="Filter by action (e.g. billing.plan_change)" value={actionFilter} onChange={e => { setActionFilter(e.target.value); setPage(1); }} />
                    <span className="text-sm text-slate-500">{pagination.total} total</span>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12"><span className="h-8 w-8 animate-spin rounded-full border-3 border-purple-500/30 border-t-purple-400" /></div>
            ) : logs.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-12">No audit logs found.</p>
            ) : (
                <div className="glass-card overflow-hidden">
                    <table className="w-full text-sm">
                        <thead><tr className="border-b border-navy-700 bg-navy-800/50">
                            <th className="px-4 py-3 text-left text-slate-400 font-medium">Timestamp</th>
                            <th className="px-4 py-3 text-left text-slate-400 font-medium">Action</th>
                            <th className="px-4 py-3 text-left text-slate-400 font-medium">User</th>
                            <th className="px-4 py-3 text-left text-slate-400 font-medium">Entity</th>
                            <th className="px-4 py-3 text-left text-slate-400 font-medium">IP</th>
                        </tr></thead>
                        <tbody className="divide-y divide-navy-800">
                            {logs.map(log => (
                                <tr key={log.id} className="hover:bg-navy-800/50 transition">
                                    <td className="px-4 py-3 text-slate-400">{new Date(log.createdAt).toLocaleString()}</td>
                                    <td className="px-4 py-3"><span className="bg-purple-500/10 text-purple-400 text-xs font-mono px-2 py-1 rounded">{log.action}</span></td>
                                    <td className="px-4 py-3">{log.userName}</td>
                                    <td className="px-4 py-3 text-slate-400">{log.entityType || '—'}</td>
                                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{log.ipAddress || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-6">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-secondary text-sm px-4 py-2 disabled:opacity-30">← Prev</button>
                    <span className="text-sm text-slate-400">Page {page} of {pagination.totalPages}</span>
                    <button onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))} disabled={page === pagination.totalPages} className="btn btn-secondary text-sm px-4 py-2 disabled:opacity-30">Next →</button>
                </div>
            )}
        </div>
    );
}
