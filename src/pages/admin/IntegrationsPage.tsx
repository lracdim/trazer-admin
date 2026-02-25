import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function IntegrationsPage() {
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');

    useEffect(() => { api.get('/admin/integrations').then(r => setItems(r.data.data)).finally(() => setLoading(false)); }, []);

    const handleConnect = async () => {
        if (!name.trim()) return;
        try { const r = await api.post('/admin/integrations', { name }); setItems([r.data.data, ...items]); setName(''); } catch { }
    };

    const handleDisconnect = async (id: string) => {
        if (!confirm('Disconnect this integration?')) return;
        try { await api.delete(`/admin/integrations/${id}`); setItems(items.filter(i => i.id !== id)); } catch { }
    };

    if (loading) return <div className="flex items-center justify-center py-20"><span className="h-8 w-8 animate-spin rounded-full border-3 border-purple-500/30 border-t-purple-400" /></div>;

    return (
        <div className="px-8 py-6">
            <h1 className="text-2xl font-bold mb-6">Integrations</h1>

            <div className="glass-card p-6 mb-6">
                <div className="flex gap-3">
                    <input className="flex-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" placeholder="Integration name (e.g. Slack, Xero)" value={name} onChange={e => setName(e.target.value)} />
                    <button onClick={handleConnect} className="btn btn-primary">Connect</button>
                </div>
            </div>

            <div className="space-y-3">
                {items.length === 0 ? <p className="text-slate-400 text-sm text-center py-8">No integrations connected.</p> : items.map(item => (
                    <div key={item.id} className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="font-semibold">{item.name}</p>
                            <p className="text-xs text-slate-500 capitalize">{item.status} · {new Date(item.createdAt).toLocaleDateString()}</p>
                        </div>
                        <button onClick={() => handleDisconnect(item.id)} className="text-xs text-danger-400 hover:text-danger-300 font-medium">Disconnect</button>
                    </div>
                ))}
            </div>
        </div>
    );
}
