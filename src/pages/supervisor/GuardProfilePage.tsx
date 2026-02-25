import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Shift {
    id: string;
    siteName: string;
    startTime: string;
    endTime: string | null;
    status: string;
    timeInConfirmed: string | null;
}

interface GuardProfile {
    id: string;
    name: string;
    badgeId: string | null;
    phone: string | null;
    createdAt: string;
    shifts: Shift[];
}

export default function GuardProfilePage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<GuardProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState<string | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await api.get(`/supervisor/guards/${id}`);
                setProfile(data.data);
            } catch {
                navigate('/supervisor/guards');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchProfile();
    }, [id, navigate]);

    const downloadReport = async (shift: Shift) => {
        setDownloading(shift.id);
        try {
            const { data } = await api.get(`/supervisor/shifts/${shift.id}/report`);
            const reportData = data.data;

            const doc = new jsPDF();

            // Header
            doc.setFontSize(20);
            doc.setTextColor(30, 58, 138); // navy
            doc.text('SECURITY SHIFT REPORT', 14, 22);

            doc.setFontSize(11);
            doc.setTextColor(71, 85, 105); // slate-600

            const startY = 35;
            doc.text(`Guard: ${reportData.data.guard.name} (Badge: ${reportData.data.guard.badgeId || 'N/A'})`, 14, startY);
            doc.text(`Site: ${reportData.data.site?.name || 'Unknown'}`, 14, startY + 7);
            doc.text(`Route: ${reportData.data.site?.addressFrom || 'N/A'} to ${reportData.data.site?.addressTo || 'N/A'}`, 14, startY + 14);
            doc.text(`Date: ${new Date(reportData.data.startTime).toLocaleDateString()}`, 14, startY + 21);

            let currentY = startY + 35;

            // Time In/Out
            doc.setFontSize(12);
            doc.setTextColor(15, 23, 42); // slate-900
            doc.text('Shift Summary', 14, currentY);
            currentY += 8;

            doc.setFontSize(10);
            doc.setTextColor(71, 85, 105);
            doc.text(`Time In: ${new Date(reportData.data.startTime).toLocaleTimeString()}`, 14, currentY);
            if (reportData.data.timeInConfirmed) {
                doc.setTextColor(22, 163, 74); // green
                doc.text(` (GPS Confirmed at site: ${new Date(reportData.data.timeInConfirmed).toLocaleTimeString()})`, 65, currentY);
            }
            currentY += 7;

            doc.setTextColor(71, 85, 105);
            if (reportData.data.endTime) {
                doc.text(`Time Out: ${new Date(reportData.data.endTime).toLocaleTimeString()}`, 14, currentY);
                currentY += 7;

                const diffMs = new Date(reportData.data.endTime).getTime() - new Date(reportData.data.startTime).getTime();
                const hours = Math.floor(diffMs / 3600000);
                const mins = Math.floor((diffMs % 3600000) / 60000);
                doc.setTextColor(15, 23, 42); // slate-900 (make it stand out a bit)
                doc.text(`Total Time Works: ${hours}h ${mins}m`, 14, currentY);
            } else {
                doc.text(`Status: Active (Ongoing)`, 14, currentY);
            }
            currentY += 15;

            // Time Breakdown
            if (reportData.data.startTime && reportData.data.endTime) {
                doc.setFontSize(12);
                doc.setTextColor(15, 23, 42);
                doc.text('Breakdown', 14, currentY);

                const startTime = new Date(reportData.data.startTime).getTime();
                const endTime = new Date(reportData.data.endTime).getTime();
                const intervalMs = 20 * 60 * 1000; // 20 minutes

                const tableData: string[][] = [];
                for (let t = startTime; t < endTime; t += intervalMs) {
                    const chunkStart = new Date(t);
                    const chunkEnd = new Date(Math.min(t + intervalMs, endTime));

                    const timeRange = `${chunkStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} - ${chunkEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}`;

                    // Find a location ping within this chunk
                    const locsInChunk = (reportData.data.locationLog || []).filter((l: any) => {
                        const rec = new Date(l.recordedAt).getTime();
                        return rec >= t && Math.abs(rec - chunkEnd.getTime()) <= intervalMs; // just grab any in this basic window
                    });

                    let locStr = "No GPS Data";
                    if (locsInChunk.length > 0) {
                        const l = locsInChunk[0]; // Just take first point in this chunk
                        locStr = `${parseFloat(l.lat).toFixed(5)}, ${parseFloat(l.lng).toFixed(5)}`;
                    }

                    tableData.push([timeRange, locStr]);
                }

                autoTable(doc, {
                    startY: currentY + 5,
                    head: [['Time', 'Location']],
                    body: tableData,
                    theme: 'striped',
                    headStyles: { fillColor: [30, 58, 138] },
                    styles: { fontSize: 9, cellPadding: 3 },
                    columnStyles: {
                        0: { cellWidth: 40 },
                        1: { cellWidth: 'auto' }
                    }
                });

                currentY = (doc as any).lastAutoTable.finalY + 15;
            }

            // Incidents
            if (reportData.data.incidents && reportData.data.incidents.length > 0) {
                doc.setFontSize(12);
                doc.setTextColor(15, 23, 42);
                doc.text(`Incidents Reported (${reportData.data.incidents.length})`, 14, currentY);

                const incidentData = reportData.data.incidents.map((inc: any) => [
                    new Date(inc.createdAt).toLocaleTimeString(),
                    inc.description
                ]);

                autoTable(doc, {
                    startY: currentY + 5,
                    head: [['Time', 'Description']],
                    body: incidentData,
                    theme: 'grid',
                    headStyles: { fillColor: [220, 38, 38] }, // red
                    styles: { fontSize: 9 },
                });
            }

            doc.save(`Shift_Report_${profile?.name.replace(/\s+/g, '_')}_${new Date(shift.startTime).toISOString().split('T')[0]}.pdf`);
        } catch (err: any) {
            console.error('PDF Generation Error:', err);
            alert(`Failed to generate report: ${err.message || 'Unknown error'}`);
        } finally {
            setDownloading(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" />
            </div>
        );
    }

    if (!profile) return null;

    return (
        <div className="px-8 py-6">
            <button onClick={() => navigate(-1)} className="mb-6 text-sm text-slate-400 hover:text-white flex items-center gap-2 transition">
                ← Back to Guards
            </button>

            <div className="glass-card mb-6 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-3">
                        {profile.name}
                        <span className="text-sm font-mono bg-navy-800 text-electric-400 px-2 py-1 rounded-md">
                            {profile.badgeId || 'NO BADGE'}
                        </span>
                    </h1>
                    <div className="mt-2 text-sm text-slate-400 flex items-center gap-4">
                        <span>📱 {profile.phone || 'No phone'}</span>
                        <span>📅 Joined {new Date(profile.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            <div className="glass-card p-6">
                <h2 className="text-xl font-bold mb-6">Shift History & Reports</h2>

                {profile.shifts.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 border border-dashed border-navy-700 rounded-lg">
                        No shift history available for this guard.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {profile.shifts.map((shift) => (
                            <div key={shift.id} className="bg-navy-800/50 rounded-lg p-5 flex flex-col md:flex-row items-start md:items-center justify-between border border-navy-700 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-lg font-semibold text-slate-200">{shift.siteName}</h3>
                                        {shift.status === 'active' ? (
                                            <span className="text-[10px] font-bold uppercase tracking-wider bg-success-500/20 text-success-400 px-2 py-1 rounded-full">
                                                Ongoing
                                            </span>
                                        ) : (
                                            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-500/20 text-slate-400 px-2 py-1 rounded-full">
                                                Completed
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-sm text-slate-400 flex flex-wrap gap-x-6 gap-y-1">
                                        <p>📅 Date: {new Date(shift.startTime).toLocaleDateString()}</p>
                                        <p>🕒 Time In: {new Date(shift.startTime).toLocaleTimeString()} {shift.timeInConfirmed && '(GPS Confirmed)'}</p>
                                        <p>🚪 Time Out: {shift.endTime ? new Date(shift.endTime).toLocaleTimeString() : '—'}</p>
                                        {shift.endTime && (
                                            <p className="font-semibold text-electric-400">
                                                ⏱️ Total Time of Work: {
                                                    (() => {
                                                        const diffMs = new Date(shift.endTime).getTime() - new Date(shift.startTime).getTime();
                                                        const hours = Math.floor(diffMs / 3600000);
                                                        const mins = Math.floor((diffMs % 3600000) / 60000);
                                                        return `${hours}h ${mins}m`;
                                                    })()
                                                }
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={() => downloadReport(shift)}
                                    disabled={downloading === shift.id}
                                    className="btn btn-secondary text-sm flex items-center gap-2 px-4 py-2 shrink-0"
                                    title="Download PDF Report"
                                >
                                    {downloading === shift.id ? (
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-white" />
                                    ) : (
                                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                            <polyline points="7 10 12 15 17 10" />
                                            <line x1="12" y1="15" x2="12" y2="3" />
                                        </svg>
                                    )}
                                    Export PDF
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
