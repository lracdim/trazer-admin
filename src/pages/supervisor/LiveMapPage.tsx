import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import { io, Socket } from 'socket.io-client';
import api from '../../api/client';
import 'leaflet/dist/leaflet.css';

interface GuardLocation {
    guardId: string;
    guardName: string;
    shiftId: string;
    siteName: string;
    status: 'normal' | 'out_of_bounds' | 'idle' | 'offline';
    location: { lat: number; lng: number; recordedAt: string } | null;
}

const STATUS_COLORS: Record<string, string> = {
    normal: '#4ADE80',
    out_of_bounds: '#EF4444',
    idle: '#FBBF24',
    offline: '#6B7280',
};

const STATUS_LABELS: Record<string, string> = {
    normal: 'On Patrol',
    out_of_bounds: 'OUT OF BOUNDS',
    idle: 'Idle',
    offline: 'Offline',
};

function createMarkerIcon(status: string) {
    const color = STATUS_COLORS[status] || '#6B7280';
    return L.divIcon({
        className: 'custom-marker',
        html: `<div style="
      width: 32px; height: 32px; border-radius: 50%;
      background: ${color}; border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      display: flex; align-items: center; justify-content: center;
      ${status !== 'offline' ? 'animation: pulse 1.5s infinite;' : ''}
    "><div style="width:8px;height:8px;border-radius:50%;background:white;"></div></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });
}

// Component to handle map auto-fitting
function FitBounds({ guards, sites }: { guards: GuardLocation[], sites: any[] }) {
    const map = useMap();
    useEffect(() => {
        const bounds = L.latLngBounds([]);

        const withLocation = guards.filter((g) => g.location);
        withLocation.forEach((g) => {
            if (g.location) {
                bounds.extend([g.location.lat, g.location.lng]);
            }
        });

        sites.forEach((s) => {
            if (s.latFrom && s.lngFrom) bounds.extend([s.latFrom, s.lngFrom]);
            if (s.latTo && s.lngTo) bounds.extend([s.latTo, s.lngTo]);
        });

        if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
        }
    }, [guards.length, sites.length]);
    return null;
}

export default function LiveMapPage() {
    const [guards, setGuards] = useState<GuardLocation[]>([]);
    const [sites, setSites] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        // Fetch initial positions
        fetchAllData();

        // Auto-refresh every 15s via REST
        const interval = setInterval(fetchGuardLocations, 15000);

        // Connect WebSocket for real-time updates
        const token = localStorage.getItem('accessToken');
        if (token) {
            const baseUrl = api.defaults.baseURL?.replace('/api', '') || 'http://localhost:3001';
            const socket = io(baseUrl, { auth: { token }, transports: ['websocket'] });

            socket.on('guard:location', (data: any) => {
                setGuards((prev) =>
                    prev.map((g) =>
                        g.guardId === data.guardId
                            ? {
                                ...g,
                                location: {
                                    lat: data.lat,
                                    lng: data.lng,
                                    recordedAt: data.recordedAt || new Date().toISOString(),
                                },
                                status: 'normal',
                            }
                            : g
                    )
                );
            });

            socket.on('alert:new', (alert: any) => {
                // Update guard status based on alert
                setGuards((prev) =>
                    prev.map((g) =>
                        g.shiftId === alert.shiftId
                            ? { ...g, status: alert.type as GuardLocation['status'] }
                            : g
                    )
                );
            });

            socketRef.current = socket;
        }

        return () => {
            clearInterval(interval);
            socketRef.current?.disconnect();
        };
    }, []);

    const fetchAllData = async () => {
        try {
            const [locRes, siteRes] = await Promise.all([
                api.get('/locations/active'),
                api.get('/supervisor/sites')
            ]);
            setGuards(locRes.data.data);
            setSites(siteRes.data.data);
        } catch {
            // Ignore
        } finally {
            setLoading(false);
        }
    };

    const fetchGuardLocations = async () => {
        try {
            const { data } = await api.get('/locations/active');
            setGuards(data.data);
        } catch { }
    };

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-navy-700 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold">Live Map</h1>
                    <p className="text-xs text-slate-400 mt-0.5">{guards.length} active guard(s)</p>
                </div>

                {/* Legend */}
                <div className="flex items-center gap-4 text-xs">
                    {Object.entries(STATUS_COLORS).map(([status, color]) => (
                        <div key={status} className="flex items-center gap-1.5">
                            <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
                            <span className="text-slate-400 capitalize">{status.replace('_', ' ')}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Map */}
            <div className="flex-1 relative">
                {loading ? (
                    <div className="flex items-center justify-center h-full bg-navy-900">
                        <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
                    </div>
                ) : (
                    <MapContainer
                        center={[14.555, 121.045]}
                        zoom={14}
                        style={{ height: '100%', width: '100%' }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        <FitBounds guards={guards} sites={sites} />

                        {/* Sites Boundaries */}
                        {sites.map((site) => (
                            site.boundaryGeojson && (
                                <GeoJSON
                                    key={site.id}
                                    data={site.boundaryGeojson}
                                    style={{
                                        color: '#3B82F6',
                                        weight: 2,
                                        opacity: 0.6,
                                        fillColor: '#3B82F6',
                                        fillOpacity: 0.1,
                                    }}
                                />
                            )
                        ))}

                        {guards.map((guard) =>
                            guard.location ? (
                                <Marker
                                    key={guard.guardId}
                                    position={[guard.location.lat, guard.location.lng]}
                                    icon={createMarkerIcon(guard.status)}
                                >
                                    <Popup>
                                        <div style={{ minWidth: 180 }}>
                                            <strong style={{ fontSize: 14 }}>{guard.guardName}</strong>
                                            <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                                                {guard.siteName}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    color: STATUS_COLORS[guard.status],
                                                    marginTop: 6,
                                                }}
                                            >
                                                {STATUS_LABELS[guard.status]}
                                            </div>
                                            <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>
                                                Last update: {formatTime(guard.location.recordedAt)}
                                            </div>
                                        </div>
                                    </Popup>
                                </Marker>
                            ) : null
                        )}
                    </MapContainer>
                )}

                {/* Guard sidebar overlay */}
                <div className="absolute top-4 right-4 w-72 max-h-[calc(100%-2rem)] overflow-y-auto space-y-2 z-[1000]">
                    {guards.map((g) => (
                        <div
                            key={g.guardId}
                            className="glass-card px-4 py-3 flex items-center gap-3"
                            style={{ borderLeftWidth: 3, borderLeftColor: STATUS_COLORS[g.status] }}
                        >
                            <div>
                                <p className="text-sm font-medium">{g.guardName}</p>
                                <p className="text-xs text-slate-500">{g.siteName}</p>
                            </div>
                            <span
                                className="ml-auto text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                                style={{
                                    backgroundColor: `${STATUS_COLORS[g.status]}20`,
                                    color: STATUS_COLORS[g.status],
                                }}
                            >
                                {STATUS_LABELS[g.status]}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
