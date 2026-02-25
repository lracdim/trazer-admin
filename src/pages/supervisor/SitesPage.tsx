import { useEffect, useState } from 'react';
import api from '../../api/client';

interface Site {
    id: string;
    name: string;
    addressFrom: string;
    addressTo: string;
    bufferMeters: number;
    createdAt: string;
    activeGuards: { id: string; name: string }[];
}

interface GeoResult {
    lat: string;
    lon: string;
    display_name: string;
}

export default function SitesPage() {
    const [sites, setSites] = useState<Site[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
        name: '',
        addressFrom: '',
        addressTo: '',
        bufferMeters: 100,
    });
    const [geoFrom, setGeoFrom] = useState<GeoResult | null>(null);
    const [geoTo, setGeoTo] = useState<GeoResult | null>(null);
    const [geocoding, setGeocoding] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchSites();
    }, []);

    const fetchSites = async () => {
        try {
            const { data } = await api.get('/supervisor/sites');
            setSites(data.data);
        } catch {
        } finally {
            setLoading(false);
        }
    };

    const geocodeAddress = async (address: string): Promise<GeoResult | null> => {
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
                { headers: { 'User-Agent': 'TrazerSecurityApp/1.0' } }
            );
            const results = await res.json();
            return results.length > 0 ? results[0] : null;
        } catch {
            return null;
        }
    };

    const handleGeocode = async () => {
        if (!form.addressFrom || !form.addressTo) {
            setError('Please enter both From and To addresses');
            return;
        }
        setGeocoding(true);
        setError('');

        const [from, to] = await Promise.all([
            geocodeAddress(form.addressFrom),
            geocodeAddress(form.addressTo),
        ]);

        if (!from) setError('Could not find "From" address. Try a more specific address.');
        else setGeoFrom(from);

        if (!to) setError((prev) => prev + (prev ? ' ' : '') + 'Could not find "To" address. Try a more specific address.');
        else setGeoTo(to);

        setGeocoding(false);
    };

    const handleSubmit = async () => {
        if (!geoFrom || !geoTo) {
            setError('Please verify both addresses first');
            return;
        }
        setSaving(true);
        setError('');
        try {
            await api.post('/supervisor/sites', {
                name: form.name,
                addressFrom: geoFrom.display_name,
                addressTo: geoTo.display_name,
                latFrom: parseFloat(geoFrom.lat),
                lngFrom: parseFloat(geoFrom.lon),
                latTo: parseFloat(geoTo.lat),
                lngTo: parseFloat(geoTo.lon),
                bufferMeters: form.bufferMeters,
            });
            setShowModal(false);
            setForm({ name: '', addressFrom: '', addressTo: '', bufferMeters: 100 });
            setGeoFrom(null);
            setGeoTo(null);
            fetchSites();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create site');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Delete "${name}"? This will remove all shift data for this site.`)) return;
        try {
            await api.delete(`/supervisor/sites/${id}`);
            setSites((prev) => prev.filter((s) => s.id !== id));
        } catch {
        }
    };

    return (
        <div className="px-8 py-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Sites</h1>
                    <p className="text-sm text-slate-400 mt-1">Manage patrol locations and geo-fence boundaries</p>
                </div>
                <button onClick={() => setShowModal(true)} className="btn btn-primary w-auto px-6 py-2.5 flex items-center gap-2 shadow-lg shadow-electric-500/20">
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Site
                </button>
            </div>

            {/* Sites Grid */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
                </div>
            ) : sites.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <p className="text-lg font-medium text-slate-300">No sites yet</p>
                    <p className="text-sm text-slate-500 mt-1">Add your first patrol site to get started</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sites.map((site) => (
                        <div key={site.id} className="glass-card p-5 group relative">
                            <div className="flex items-start justify-between">
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-lg font-bold truncate">{site.name}</h3>
                                    <div className="mt-2 space-y-1">
                                        <p className="text-xs text-slate-400 flex items-center gap-1.5">
                                            <span className="text-success-400">●</span> From: {site.addressFrom}
                                        </p>
                                        <p className="text-xs text-slate-400 flex items-center gap-1.5">
                                            <span className="text-danger-400">●</span> To: {site.addressTo}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(site.id, site.name)}
                                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-danger-400 transition"
                                    title="Delete site"
                                >
                                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                </button>
                            </div>

                            <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                                <span>Buffer: {site.bufferMeters}m</span>
                                <span>
                                    {site.activeGuards.length > 0
                                        ? `${site.activeGuards.length} active guard(s)`
                                        : 'No active guards'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add Site Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-lg p-6 mx-4 animate-slide-up">
                        <h2 className="text-xl font-bold mb-6">Add New Site</h2>

                        {error && (
                            <div className="mb-4 rounded-lg bg-danger-500/15 border border-danger-500/30 px-4 py-3 text-sm text-danger-400">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Site Name</label>
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="e.g., Makati Tower A"
                                    className="input-field"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Address From (Start Point)</label>
                                <input
                                    value={form.addressFrom}
                                    onChange={(e) => { setForm({ ...form, addressFrom: e.target.value }); setGeoFrom(null); }}
                                    placeholder="e.g., 123 Ayala Ave, Makati City"
                                    className="input-field"
                                />
                                {geoFrom && (
                                    <p className="mt-1 text-xs text-success-400">
                                        ✅ Found: {parseFloat(geoFrom.lat).toFixed(5)}, {parseFloat(geoFrom.lon).toFixed(5)}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Address To (End Point)</label>
                                <input
                                    value={form.addressTo}
                                    onChange={(e) => { setForm({ ...form, addressTo: e.target.value }); setGeoTo(null); }}
                                    placeholder="e.g., Parking Gate, 32nd Street, BGC"
                                    className="input-field"
                                />
                                {geoTo && (
                                    <p className="mt-1 text-xs text-success-400">
                                        ✅ Found: {parseFloat(geoTo.lat).toFixed(5)}, {parseFloat(geoTo.lon).toFixed(5)}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Buffer Distance (meters)</label>
                                <input
                                    type="number"
                                    value={form.bufferMeters}
                                    onChange={(e) => setForm({ ...form, bufferMeters: parseInt(e.target.value) || 100 })}
                                    className="input-field"
                                    min={50}
                                    max={1000}
                                />
                                <p className="mt-1 text-xs text-slate-500">Guards will be flagged if they go beyond this distance from the patrol route</p>
                            </div>

                            {/* Verify button */}
                            <button
                                onClick={handleGeocode}
                                disabled={geocoding || !form.addressFrom || !form.addressTo}
                                className="w-full py-2.5 rounded-lg border border-electric-500/30 text-electric-400 hover:bg-electric-500/10 transition text-sm font-medium disabled:opacity-40"
                            >
                                {geocoding ? 'Verifying...' : '📍 Verify Addresses'}
                            </button>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => { setShowModal(false); setError(''); setGeoFrom(null); setGeoTo(null); }}
                                className="flex-1 py-2.5 rounded-lg border border-navy-600 text-slate-400 hover:bg-navy-800 transition text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={saving || !form.name || !geoFrom || !geoTo}
                                className="btn btn-primary flex-1 disabled:opacity-40"
                            >
                                {saving ? 'Creating...' : 'Create Site'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
