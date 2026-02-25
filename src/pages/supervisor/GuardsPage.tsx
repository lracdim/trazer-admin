import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';

interface Guard {
    id: string;
    name: string;
    email: string;
    badgeId: string | null;
    phone: string | null;
    createdAt: string;
    activeShift: { id: string; siteName: string; startTime: string } | null;
}

export default function GuardsPage() {
    const [guards, setGuards] = useState<Guard[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        password: '',
        badgeId: '',
        phone: '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchGuards();
    }, []);

    const fetchGuards = async () => {
        try {
            const { data } = await api.get('/supervisor/guards');
            setGuards(data.data);
        } catch {
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!form.name || !form.password || !form.badgeId) {
            setError('Name, Password, and Badge/ID are required');
            return;
        }
        setSaving(true);
        setError('');
        try {
            await api.post('/supervisor/guards', form);
            setShowModal(false);
            setForm({ name: '', password: '', badgeId: '', phone: '' });
            fetchGuards();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create guard');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Remove guard "${name}"? This cannot be undone.`)) return;
        try {
            await api.delete(`/supervisor/guards/${id}`);
            setGuards((prev: Guard[]) => prev.filter((g: Guard) => g.id !== id));
        } catch {
        }
    };

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });

    return (
        <div className="px-8 py-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Guards</h1>
                    <p className="text-sm text-slate-400 mt-1">{guards.length} registered guard(s)</p>
                </div>
                <button onClick={() => setShowModal(true)} className="btn btn-primary flex items-center gap-2">
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Guard
                </button>
            </div>

            {/* Guards Table */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
                </div>
            ) : guards.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <p className="text-lg font-medium text-slate-300">No guards registered</p>
                    <p className="text-sm text-slate-500 mt-1">Add your first security guard to get started</p>
                </div>
            ) : (
                <div className="glass-card overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-navy-700">
                                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Guard</th>
                                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Badge/ID</th>
                                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Joined</th>
                                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-navy-800">
                            {guards.map((guard: Guard) => (
                                <tr key={guard.id} className="hover:bg-navy-800/50 transition">
                                    <td className="px-5 py-3">
                                        <div>
                                            <p className="text-sm font-medium">{guard.name}</p>
                                            <p className="text-xs text-slate-500">{guard.email}</p>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className="text-sm font-mono text-electric-400">{guard.badgeId || '—'}</span>
                                    </td>
                                    <td className="px-5 py-3">
                                        {guard.activeShift ? (
                                            <div className="flex items-center gap-1.5">
                                                <span className="h-2 w-2 rounded-full bg-success-400 animate-pulse" />
                                                <span className="text-xs text-success-400 font-medium">On Shift</span>
                                                <span className="text-xs text-slate-500 ml-1">— {guard.activeShift.siteName}</span>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-500">Off Duty</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3 text-xs text-slate-400">{formatDate(guard.createdAt)}</td>
                                    <td className="px-5 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => {
                                                    const basePath = window.location.pathname.startsWith('/admin') ? '/admin' : '/supervisor';
                                                    navigate(`${basePath}/guards/${guard.id}`);
                                                }}
                                                className="text-xs text-electric-400 hover:text-electric-300 font-medium"
                                            >
                                                Profile
                                            </button>
                                            <button
                                                onClick={() => handleDelete(guard.id, guard.name)}
                                                className="text-xs text-slate-500 hover:text-danger-400"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add Guard Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-md p-6 mx-4 animate-slide-up">
                        <h2 className="text-xl font-bold mb-6">Add New Guard</h2>

                        {error && (
                            <div className="mb-4 rounded-lg bg-danger-500/15 border border-danger-500/30 px-4 py-3 text-sm text-danger-400">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Full Name</label>
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Juan Dela Cruz"
                                    className="input-field"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Badge / Company ID</label>
                                <input
                                    value={form.badgeId}
                                    onChange={(e) => setForm({ ...form, badgeId: e.target.value })}
                                    placeholder="SSG-2024-001"
                                    className="input-field font-mono"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
                                <input
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    placeholder="Minimum 8 characters"
                                    className="input-field"
                                    type="password"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Phone (Optional)</label>
                                <input
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    placeholder="+63 917 123 4567"
                                    className="input-field"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => { setShowModal(false); setError(''); }}
                                className="flex-1 py-2.5 rounded-lg border border-navy-600 text-slate-400 hover:bg-navy-800 transition text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="btn btn-primary flex-1 disabled:opacity-40"
                            >
                                {saving ? 'Creating...' : 'Create Guard'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
