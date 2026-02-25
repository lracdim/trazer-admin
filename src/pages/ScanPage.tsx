import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import api from '../api/client';
import { useGeolocation } from '../hooks/useGeolocation';
import BottomNav from '../components/BottomNav';

export default function ScanPage() {
    const navigate = useNavigate();
    const { latitude, longitude, error: geoError, isLoading: geoLoading, refresh: refreshGeo } = useGeolocation();

    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [shiftId, setShiftId] = useState<string | null>(null);
    const scannerRef = useRef<Html5Qrcode | null>(null);

    // Fetch active shift ID
    useEffect(() => {
        api.get('/shifts/active').then(({ data }) => {
            if (data.data) setShiftId(data.data.id);
        }).catch(() => { });
    }, []);

    const startScanner = async () => {
        if (!shiftId) {
            setResult({ success: false, message: 'No active shift. Start a shift first.' });
            return;
        }

        setResult(null);
        setScanning(true);

        try {
            const html5QrCode = new Html5Qrcode('qr-reader');
            scannerRef.current = html5QrCode;

            await html5QrCode.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: { width: 250, height: 250 } },
                async (decodedText) => {
                    // Stop scanning immediately
                    await html5QrCode.stop();
                    scannerRef.current = null;
                    setScanning(false);

                    // Refresh GPS position
                    refreshGeo();

                    // Submit check-in
                    await submitCheckin(decodedText);
                },
                () => { } // Ignore scan failures (noise)
            );
        } catch {
            setScanning(false);
            setResult({ success: false, message: 'Camera access denied. Please allow camera permissions.' });
        }
    };

    const stopScanner = async () => {
        if (scannerRef.current) {
            await scannerRef.current.stop();
            scannerRef.current = null;
        }
        setScanning(false);
    };

    const submitCheckin = async (qrCodeValue: string) => {
        if (!shiftId) return;

        setSubmitting(true);
        try {
            const { data } = await api.post('/checkins', {
                shiftId,
                qrCodeValue,
                latitude: latitude || 0,
                longitude: longitude || 0,
            });

            setResult({
                success: true,
                message: `Checked in at ${data.data.checkpoint?.name || 'checkpoint'}`,
            });
        } catch (err: any) {
            setResult({
                success: false,
                message: err.response?.data?.message || 'Check-in failed',
            });
        } finally {
            setSubmitting(false);
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (scannerRef.current) {
                scannerRef.current.stop().catch(() => { });
            }
        };
    }, []);

    return (
        <div className="flex min-h-dvh flex-col pb-24">
            <header className="sticky top-0 z-40 border-b border-navy-700 bg-navy-950/90 backdrop-blur-lg px-5 py-4">
                <h1 className="text-lg font-bold">Scan Checkpoint</h1>
            </header>

            <main className="flex-1 px-5 py-5 space-y-5">
                {/* GPS Status */}
                <div className="glass-card px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className={`h-2.5 w-2.5 rounded-full ${latitude ? 'bg-success-400 animate-pulse' : 'bg-danger-400'}`} />
                        <span className="text-sm text-slate-300">
                            {geoLoading
                                ? 'Getting location...'
                                : geoError
                                    ? geoError
                                    : `GPS: ${latitude?.toFixed(5)}, ${longitude?.toFixed(5)}`}
                        </span>
                    </div>
                    <button onClick={refreshGeo} className="text-xs text-electric-400 font-medium">
                        Refresh
                    </button>
                </div>

                {/* No active shift warning */}
                {!shiftId && (
                    <div className="glass-card p-5 text-center border-warning-500/30">
                        <p className="text-warning-400 font-medium">No active shift</p>
                        <p className="mt-1 text-sm text-slate-400">Start a shift before scanning checkpoints.</p>
                        <button onClick={() => navigate('/start-shift')} className="btn btn-primary mt-4 max-w-xs mx-auto">
                            Start Shift
                        </button>
                    </div>
                )}

                {/* Scanner Area */}
                {shiftId && (
                    <div className="animate-slide-up">
                        <div
                            id="qr-reader"
                            className={`mx-auto overflow-hidden rounded-2xl border-2 ${scanning ? 'border-electric-500/50' : 'border-navy-600'
                                } bg-navy-900`}
                            style={{ maxWidth: '400px', minHeight: scanning ? '300px' : '0px' }}
                        />

                        {!scanning && !result && (
                            <div className="mt-5 text-center">
                                <div className="relative mx-auto mb-5 flex h-28 w-28 items-center justify-center">
                                    <div className="absolute inset-0 rounded-full border-2 border-electric-500/30 pulse-ring" />
                                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-electric-500 to-cyan-500 glow-blue">
                                        <svg width="40" height="40" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                                            <rect x="3" y="3" width="7" height="7" />
                                            <rect x="14" y="3" width="7" height="7" />
                                            <rect x="3" y="14" width="7" height="7" />
                                            <rect x="14" y="14" width="7" height="7" />
                                        </svg>
                                    </div>
                                </div>
                                <button onClick={startScanner} className="btn btn-primary max-w-xs mx-auto">
                                    Start Scanning
                                </button>
                            </div>
                        )}

                        {scanning && (
                            <div className="mt-4 text-center">
                                <p className="text-sm text-slate-400 mb-3">Point camera at QR code...</p>
                                <button onClick={stopScanner} className="btn btn-outline max-w-xs mx-auto">
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Result */}
                {submitting && (
                    <div className="glass-card p-6 text-center">
                        <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400 mx-auto block" />
                        <p className="mt-3 text-sm text-slate-300">Submitting check-in...</p>
                    </div>
                )}

                {result && (
                    <div
                        className={`glass-card p-5 text-center animate-slide-up ${result.success ? 'border-success-500/30' : 'border-danger-500/30'
                            }`}
                    >
                        <div
                            className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full ${result.success ? 'bg-success-500/20' : 'bg-danger-500/20'
                                }`}
                        >
                            {result.success ? (
                                <svg width="28" height="28" fill="none" stroke="#4ade80" strokeWidth="2.5" viewBox="0 0 24 24">
                                    <path d="M20 6L9 17l-5-5" />
                                </svg>
                            ) : (
                                <svg width="28" height="28" fill="none" stroke="#f87171" strokeWidth="2.5" viewBox="0 0 24 24">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            )}
                        </div>
                        <p className={`font-semibold ${result.success ? 'text-success-400' : 'text-danger-400'}`}>
                            {result.success ? 'Check-in Successful!' : 'Check-in Failed'}
                        </p>
                        <p className="mt-1 text-sm text-slate-400">{result.message}</p>
                        <button
                            onClick={() => {
                                setResult(null);
                            }}
                            className="btn btn-primary mt-5 max-w-xs mx-auto"
                        >
                            Scan Another
                        </button>
                    </div>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
