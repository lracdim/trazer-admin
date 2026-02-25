import { useState, useEffect } from 'react';
import api, { API_URL } from '../../api/client';

export default function IncidentReportsPage() {
    const [incidents, setIncidents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchIncidents = async () => {
            try {
                const { data } = await api.get('/supervisor/incidents');
                setIncidents(data.data);
            } catch (err: any) {
                console.error(err);
                setError('Failed to load incident reports.');
            } finally {
                setLoading(false);
            }
        };

        fetchIncidents();
    }, []);

    const [selectedMedia, setSelectedMedia] = useState<{ type: 'photo' | 'video', url: string } | null>(null);

    return (
        <div className="p-8 pb-20 max-w-7xl mx-auto animate-fade-in">
            <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Incident Reports</h1>
                    <p className="text-slate-400">Review incidents reported by guards during active shifts.</p>
                </div>
            </header>

            {error && (
                <div className="mb-6 rounded-xl bg-danger-500/10 border border-danger-500/20 p-4 text-danger-400">
                    <p>{error}</p>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center p-12">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500/30 border-t-primary-500" />
                </div>
            ) : incidents.length === 0 ? (
                <div className="glass-card flex flex-col items-center justify-center p-12 text-center">
                    <div className="mb-4 rounded-full bg-navy-800/50 p-4 text-slate-500">
                        <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                            <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
                            <circle cx="9" cy="9" r="2" />
                            <path d="M20 14L15 9l-5 5" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-slate-200">No Incident Reports</h3>
                    <p className="mt-2 max-w-md text-slate-400">There are currently no incidents reported by active guards.</p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {incidents.map((incident) => (
                        <div key={incident.id} className="glass-card hover-glow flex flex-col group transition-all">
                            <div className="relative aspect-video w-full overflow-hidden rounded-t-xl bg-navy-900 border-b border-navy-700">
                                {incident.videoPath ? (
                                    <div
                                        className="absolute inset-0 cursor-pointer flex items-center justify-center group-hover:scale-105 transition-transform"
                                        onClick={() => setSelectedMedia({ type: 'video', url: `${API_URL}${incident.videoPath}` })}
                                    >
                                        <video
                                            className="h-full w-full object-cover"
                                            src={`${API_URL}${incident.videoPath}#t=0.1`}
                                            muted
                                        />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                            <div className="h-12 w-12 rounded-full bg-black/60 border border-white/20 flex items-center justify-center backdrop-blur-sm">
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                                            </div>
                                        </div>
                                    </div>
                                ) : incident.photoPath ? (
                                    <img
                                        src={`${API_URL}${incident.photoPath}`}
                                        alt="Incident"
                                        className="h-full w-full object-cover cursor-pointer group-hover:scale-105 transition-transform"
                                        onClick={() => setSelectedMedia({ type: 'photo', url: `${API_URL}${incident.photoPath}` })}
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-slate-600">
                                        <div className="text-center">
                                            <svg className="mx-auto mb-2 opacity-50" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span className="text-sm">No Media Uploaded</span>
                                        </div>
                                    </div>
                                )}

                                <div className="absolute top-3 right-3 rounded-full bg-navy-950/80 backdrop-blur-md px-2.5 py-1 text-xs font-medium border border-navy-700/50 shadow-sm text-slate-300">
                                    {new Date(incident.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>

                            <div className="p-5 flex-1 flex flex-col">
                                <div className="mb-4">
                                    <p className="text-sm font-medium text-slate-200 line-clamp-3 leading-relaxed">
                                        "{incident.description}"
                                    </p>
                                </div>

                                <div className="mt-auto pt-4 border-t border-navy-700/50 grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-medium tracking-wider text-slate-500 uppercase mb-1">Reported By</p>
                                        <p className="text-sm text-slate-300 font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                                            {incident.guardName}
                                        </p>
                                        {incident.guardBadgeId && (
                                            <p className="text-xs text-slate-500 uppercase tracking-widest mt-0.5">#{incident.guardBadgeId}</p>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium tracking-wider text-slate-500 uppercase mb-1">Location</p>
                                        <p className="text-sm text-slate-300 font-medium whitespace-nowrap overflow-hidden text-ellipsis flex items-center gap-1.5">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-500"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                                            {incident.siteName}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedMedia && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl animate-fade-in">
                    <div className="absolute inset-0 cursor-pointer" onClick={() => setSelectedMedia(null)} />

                    <button
                        onClick={() => setSelectedMedia(null)}
                        className="absolute right-6 top-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 hover:text-danger-400"
                    >
                        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>

                    <div className="relative z-0 max-h-[90vh] max-w-5xl rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10 border-none bg-black">
                        {selectedMedia.type === 'photo' ? (
                            <img
                                src={selectedMedia.url}
                                alt="Incident"
                                className="max-h-[90vh] w-full object-contain"
                            />
                        ) : (
                            <video
                                src={selectedMedia.url}
                                controls
                                autoPlay
                                className="max-h-[90vh] w-full"
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
