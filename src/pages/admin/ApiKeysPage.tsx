import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function ApiKeysPage() {
    const [keys, setKeys] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [newKey, setNewKey] = useState<string | null>(null);

    useEffect(() => { api.get('/admin/api-keys').then(r => setKeys(r.data.data)).finally(() => setLoading(false)); }, []);

    const handleGenerate = async () => {
        if (!name.trim()) return;
        try {
            const r = await api.post('/admin/api-keys', { name });
            setNewKey(r.data.data.key);
            setKeys([{ id: r.data.data.id, name: r.data.data.name, keyPrefix: r.data.data.key.substring(0, 12) + '...', createdAt: r.data.data.createdAt, isActive: true }, ...keys]);
            setName('');
        } catch { }
    };

    const handleRevoke = async (id: string) => {
        if (!confirm('Revoke this API key? This action cannot be undone.')) return;
        try { await api.delete(`/admin/api-keys/${id}`); setKeys(keys.map(k => k.id === id ? { ...k, isActive: false, revokedAt: new Date().toISOString() } : k)); } catch { }
    };

    if (loading) return <div className="flex items-center justify-center py-20"><span className="h-8 w-8 animate-spin rounded-full border-3 border-purple-500/30 border-t-purple-400" /></div>;

    return (
        <div className="px-8 py-6">
            <h1 className="text-2xl font-bold mb-6">API Keys</h1>

            {newKey && (
                <div className="glass-card p-4 mb-6 border-success-500">
                    <p className="text-sm text-success-400 font-bold mb-2">🔑 New API Key Created — Copy it now. It won't be shown again.</p>
                    <code className="block bg-navy-800 rounded-lg p-3 text-sm font-mono text-slate-200 break-all select-all">{newKey}</code>
                    <button onClick={() => setNewKey(null)} className="mt-2 text-xs text-slate-400">Dismiss</button>
                </div>
            )}

            <div className="glass-card p-6 mb-6">
                <div className="flex gap-3">
                    <input className="flex-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" placeholder="Key name (e.g. Production API)" value={name} onChange={e => setName(e.target.value)} />
                    <button onClick={handleGenerate} className="btn btn-primary">Generate</button>
                </div>
            </div>

            <div className="space-y-3">
                {keys.length === 0 ? <p className="text-slate-400 text-sm text-center py-8">No API keys generated.</p> : keys.map(key => (
                    <div key={key.id} className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <p className="font-semibold">{key.name}</p>
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${key.isActive ? 'bg-success-500/20 text-success-400' : 'bg-danger-500/20 text-danger-400'}`}>{key.isActive ? 'Active' : 'Revoked'}</span>
                            </div>
                            <p className="text-xs text-slate-500 font-mono mt-1">{key.keyPrefix} · Created {new Date(key.createdAt).toLocaleDateString()}</p>
                        </div>
                        {key.isActive && <button onClick={() => handleRevoke(key.id)} className="text-xs text-danger-400 hover:text-danger-300 font-medium">Revoke</button>}
                    </div>
                ))}
            </div>
        </div>
    );
}
