import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

interface Site {
    id: string;
    name: string;
    address: string;
}

export default function StartShiftPage() {
    const navigate = useNavigate();
    const [sites, setSites] = useState<Site[]>([]);
    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState(false);
    const [selectedSite, setSelectedSite] = useState<string | null>(null);

    useEffect(() => {
        fetchSites();
    }, []);

    const fetchSites = async () => {
        try {
            const { data } = await api.get('/shifts/sites');
            setSites(data.data || []);
        } catch {
            // Sites will be empty
        } finally {
            setLoading(false);
        }
    };

    const handleStart = async () => {
        if (!selectedSite) return;
        setStarting(true);
        try {
            await api.post('/shifts/start', { siteId: selectedSite });
            navigate('/dashboard');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to start shift');
            setStarting(false);
        }
    };

    return (
        <div className="flex min-h-dvh flex-col">
            {/* Header */}
            <header className="sticky top-0 z-40 border-b border-navy-700 bg-navy-950/90 backdrop-blur-lg px-5 py-4">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/dashboard')} className="rounded-lg p-2 text-slate-400 hover:text-white transition">
                        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>
                    </button>
                    <h1 className="text-lg font-bold">Start Shift</h1>
                </div>
            </header>

            <main className="flex-1 px-5 py-5">
                <p className="mb-5 text-sm text-slate-400">Select your assigned site to begin your shift.</p>

                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
                    </div>
                ) : sites.length === 0 ? (
                    <div className="glass-card p-8 text-center">
                        <p className="text-slate-400">No sites available. Contact your supervisor.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {sites.map((site) => (
                            <button
                                key={site.id}
                                onClick={() => setSelectedSite(site.id)}
                                className={`glass-card w-full p-4 text-left transition-all ${selectedSite === site.id
                                        ? 'border-electric-500/50 glow-blue'
                                        : 'hover:border-navy-500'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold">{site.name}</p>
                                        <p className="mt-0.5 text-sm text-slate-400">{site.address}</p>
                                    </div>
                                    <div
                                        className={`h-5 w-5 rounded-full border-2 transition ${selectedSite === site.id
                                                ? 'border-electric-400 bg-electric-500'
                                                : 'border-navy-500'
                                            }`}
                                    />
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </main>

            {/* Fixed Bottom Action */}
            <div className="sticky bottom-0 border-t border-navy-700 bg-navy-950/90 backdrop-blur-lg px-5 py-4 safe-area-bottom">
                <button
                    onClick={handleStart}
                    disabled={!selectedSite || starting}
                    className={`btn btn-primary ${!selectedSite ? 'opacity-40 cursor-not-allowed' : ''}`}
                >
                    {starting ? (
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                        'Begin Shift'
                    )}
                </button>
            </div>
        </div>
    );
}
