import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0]; // Monday (1) to Sunday (0)
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const getWeekDates = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));

    return WEEK_DAYS.map((d, i) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        return {
            dayOfWeek: d,
            name: DAY_NAMES[d],
            dateString: date.toISOString().split('T')[0]
        };
    });
};

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [billing, sites, schedules, activeShifts, incidents, guards] = await Promise.all([
                    api.get('/admin/billing'),
                    api.get('/supervisor/sites'),
                    api.get('/supervisor/schedules'),
                    api.get('/supervisor/shifts/active'),
                    api.get('/supervisor/incidents'),
                    api.get('/supervisor/guards'),
                ]);
                setStats({
                    billing: billing.data.data,
                    sites: sites.data.data.slice(0, 5), // Max 5
                    allSites: sites.data.data, // Need all for calendar grouping
                    schedules: schedules.data.data, // Full schedule for calendar
                    activeGuards: activeShifts.data.data.slice(0, 5), // Max 5
                    incidents: incidents.data.data.slice(0, 3), // Keep 3 for incidents
                    guardsCount: guards.data.data.length,
                });
            } catch (err) {
                console.error("Dashboard error:", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return <div className="flex items-center justify-center py-20"><span className="h-8 w-8 animate-spin rounded-full border-3 border-electric-500/30 border-t-electric-400" /></div>;

    const weekDates = getWeekDates();

    // Group schedules by site for calendar, max 3 sites for dashboard preview
    const schedulesBySite = (stats?.allSites || []).slice(0, 3).map((site: any) => {
        return {
            site,
            schedules: (stats?.schedules || []).filter((s: any) => s.siteId === site.id)
        };
    });

    return (
        <div className="px-8 py-6 pb-20 animate-fade-in">
            <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

            {/* Row 1: 3-col Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="glass-card p-6 border-l-4 border-l-electric-500">
                    <p className="text-sm text-slate-400 mb-1 font-medium tracking-wide">Current Plan</p>
                    <div className="flex items-end justify-between">
                        <p className="text-2xl font-bold text-electric-400 uppercase tracking-wider">{stats?.billing?.planId || 'Free'}</p>
                        {(stats?.billing?.planId === 'free' || !stats?.billing?.planId) && stats?.billing?.trialEndsAt && (
                            <span className="text-xs bg-navy-800 text-slate-300 px-2 py-1 rounded border border-navy-600 shadow-inner">
                                {Math.max(0, Math.ceil((new Date(stats.billing.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} Days Left
                            </span>
                        )}
                    </div>
                </div>
                <div className="glass-card p-6 border-l-4 border-l-slate-700">
                    <p className="text-sm text-slate-400 mb-1 font-medium tracking-wide">Guards</p>
                    <p className="text-2xl font-bold">{stats?.guardsCount || 0} <span className="text-sm text-slate-500">/ {stats?.billing?.guards?.limit || 5}</span></p>
                </div>
                <div className="glass-card p-6 border-l-4 border-l-success-500">
                    <p className="text-sm text-slate-400 mb-1 font-medium tracking-wide">Storage Left</p>
                    <p className="text-2xl font-bold text-success-400">
                        {Math.max(0, (stats?.billing?.storage?.limit || 5) - (stats?.billing?.storage?.used || 0)).toFixed(4)} GB
                        <span className="text-sm text-slate-500 ml-2">/ {stats?.billing?.storage?.limit || 5} GB</span>
                    </p>
                </div>
            </div>

            {/* Row 2: 1-col Calendar Schedule */}
            <div className="glass-card p-0 flex flex-col mb-8 overflow-hidden border border-navy-700">
                <div className="p-6 border-b border-navy-700 flex justify-between items-center bg-navy-800/50">
                    <div>
                        <h2 className="text-lg font-bold">This Week's Schedule</h2>
                        <p className="text-xs text-slate-400 mt-1">Showing top 3 sites. See all schedules in the Schedule tab.</p>
                    </div>
                    <Link to="/admin/schedule" className="btn btn-secondary text-xs px-4 py-2 hover:bg-navy-700">View Full Schedule →</Link>
                </div>

                <div className="overflow-x-auto bg-navy-900 scrollbar-thin scrollbar-thumb-navy-600 pb-2">
                    <table className="w-full min-w-[1000px] border-collapse text-sm">
                        <thead>
                            <tr>
                                {weekDates.map((dateObj, i) => (
                                    <th key={i} className="bg-[#004e8a] text-white py-3 px-2 text-center border-l border-r border-[#003b6d] w-1/7 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
                                        <div className="font-bold text-[13px] tracking-wide">{dateObj.dateString}</div>
                                        <div className="font-medium text-[10px] text-blue-200 mt-0.5 uppercase tracking-widest">{dateObj.name}</div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {schedulesBySite.map((siteGroup: any) => (
                                <tr key={siteGroup.site.id}>
                                    {weekDates.map((dateObj, colIndex) => {
                                        const daySchedules = siteGroup.schedules.filter((s: any) => s.dayOfWeek === dateObj.dayOfWeek);

                                        return (
                                            <td key={colIndex} className="align-top border border-navy-700 p-2 min-w-[140px] bg-navy-800/30">
                                                <div className="font-bold text-[10px] uppercase text-slate-400 mb-2 tracking-wider truncate" title={siteGroup.site.name}>
                                                    {siteGroup.site.name}
                                                </div>
                                                {daySchedules.length > 0 ? (
                                                    <div className="space-y-1.5">
                                                        {daySchedules.map((schedule: any) => (
                                                            <div key={schedule.id} className="bg-navy-900 rounded p-2 border border-navy-600 border-l-2 border-l-electric-500 relative overflow-hidden">
                                                                <div className="font-medium text-slate-200 text-xs truncate" title={schedule.guardName}>{schedule.guardName}</div>
                                                                <div className="font-mono text-[10px] text-electric-300 mt-1">{schedule.startTime} - {schedule.endTime}</div>
                                                                {schedule.isActive && <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-success-500 animate-pulse"></div>}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="h-8 flex items-center justify-center border border-dashed border-navy-600 rounded">
                                                        <span className="text-[9px] text-slate-600 uppercase tracking-widest">Off</span>
                                                    </div>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                            {schedulesBySite.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-center p-8 bg-navy-800/30 border border-navy-700">
                                        <p className="text-sm font-semibold text-slate-400">No schedules configured</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Row 3: 2-col Sites & Active Guards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Sites */}
                <div className="glass-card p-6 flex flex-col border border-navy-700">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold">Sites</h2>
                        <Link to="/admin/sites" className="text-xs text-electric-400 hover:text-electric-300 transition px-3 py-1.5 rounded-lg hover:bg-electric-500/10">View All →</Link>
                    </div>
                    {stats?.sites?.length === 0 ? (
                        <p className="text-slate-400 text-sm mt-auto mb-auto text-center py-4 bg-navy-800/30 rounded-lg border border-dashed border-navy-600">No sites configured.</p>
                    ) : (
                        <ul className="space-y-3">
                            {stats?.sites?.map((site: any) => (
                                <li key={site.id} className="bg-navy-800/50 rounded-lg px-4 py-3 border border-navy-700 flex justify-between items-center hover:border-navy-500 transition-colors group">
                                    <span className="font-medium text-slate-200 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-navy-700 flex items-center justify-center text-electric-300 group-hover:bg-electric-500/20 group-hover:text-electric-400 transition-colors">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                                        </div>
                                        {site.name}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Active Guards */}
                <div className="glass-card p-6 flex flex-col border border-navy-700">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold">Active Guards</h2>
                        <Link to="/admin/guards" className="text-xs text-electric-400 hover:text-electric-300 transition px-3 py-1.5 rounded-lg hover:bg-electric-500/10">View All →</Link>
                    </div>
                    {stats?.activeGuards?.length === 0 ? (
                        <p className="text-slate-400 text-sm mt-auto mb-auto text-center py-4 bg-navy-800/30 rounded-lg border border-dashed border-navy-600">No guards currently on shift.</p>
                    ) : (
                        <ul className="space-y-3">
                            {stats?.activeGuards?.map((shift: any) => (
                                <li key={shift.id} className="bg-navy-800/50 rounded-lg px-4 py-3 border border-navy-700 flex justify-between items-center hover:border-navy-500 transition-colors group">
                                    <span className="font-medium text-slate-200 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-navy-700 flex items-center justify-center text-success-400 group-hover:bg-success-500/20 transition-colors">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                                        </div>
                                        <div>
                                            <div className="text-sm">{shift.guard.name}</div>
                                            <div className="text-[10px] text-slate-400">{shift.site.name}</div>
                                        </div>
                                    </span>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-success-400 bg-success-500/10 border border-success-500/20 px-2 py-1 rounded-full flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-success-400 animate-pulse"></span>
                                        Active
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Row 4: 1-col Incidents */}
            <div className="glass-card p-6 flex flex-col border border-navy-700">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-danger-400"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                        Recent Incidents
                    </h2>
                    <Link to="/admin/incidents" className="text-xs text-electric-400 hover:text-electric-300 transition px-3 py-1.5 rounded-lg hover:bg-electric-500/10">View All →</Link>
                </div>
                {stats?.incidents?.length === 0 ? (
                    <p className="text-slate-400 text-sm mt-auto mb-auto text-center py-8 bg-navy-800/30 rounded-lg border border-dashed border-navy-600">No recent incidents. Everything is secure.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {stats?.incidents?.map((incident: any) => (
                            <Link key={incident.id} to="/admin/incidents" className="bg-navy-800/50 rounded-xl p-4 border border-navy-700 hover:border-danger-500/50 hover:bg-navy-800 transition-all group flex flex-col h-full">
                                <div className="flex justify-between items-start mb-3">
                                    <span className="text-[10px] font-bold text-slate-400 bg-navy-900 px-2 py-1 rounded border border-navy-600">
                                        {new Date(incident.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    <div className="w-8 h-8 rounded-full bg-danger-500/10 flex items-center justify-center text-danger-400 group-hover:scale-110 transition-transform">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                                    </div>
                                </div>
                                <p className="font-medium text-slate-200 group-hover:text-danger-300 transition-colors line-clamp-2 mb-4 text-sm flex-1">{incident.description}</p>
                                <div className="mt-auto flex items-center gap-2 pt-3 border-t border-navy-700/50">
                                    <div className="w-6 h-6 rounded-full bg-navy-700 border border-navy-600 flex items-center justify-center text-[10px] font-bold text-slate-300 uppercase">
                                        {incident.guardName?.charAt(0) || 'G'}
                                    </div>
                                    <div className="text-[10px] text-slate-400 w-full overflow-hidden">
                                        <div className="truncate text-slate-300">{incident.guardName || 'Unknown Guard'}</div>
                                        <div className="truncate flex items-center gap-1 mt-0.5">
                                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500 min-w-[10px]"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                                            <span className="truncate">{incident.siteName || 'Unknown Site'}</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
