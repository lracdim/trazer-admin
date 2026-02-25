import { useEffect, useState } from 'react';
import api from '../../api/client';
import { useThemeStore } from '../../stores/themeStore';

export default function SettingsPage() {
    const [settings, setSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const { setDarkMode } = useThemeStore();

    useEffect(() => { api.get('/admin/settings').then(r => setSettings(r.data.data)).finally(() => setLoading(false)); }, []);

    const toggle = (key: string) => {
        const newVal = !settings[key];
        setSettings({ ...settings, [key]: newVal });
        if (key === 'darkModeEnabled') {
            setDarkMode(newVal);
        }
    };

    const handleSave = async () => {
        setSaving(true); setMsg('');
        try {
            const { requireGps, requirePhotoIncident, allowOfflineCheckin, sessionTimeoutMinutes, darkModeEnabled } = settings;
            await api.put('/admin/settings', { requireGps, requirePhotoIncident, allowOfflineCheckin, sessionTimeoutMinutes, darkModeEnabled });
            setMsg('Settings saved');
        } catch { setMsg('Error'); }
        finally { setSaving(false); }
    };

    if (loading) return <div className="flex items-center justify-center py-20"><span className="h-8 w-8 animate-spin rounded-full border-3 border-purple-500/30 border-t-purple-400" /></div>;

    return (
        <div className="px-8 py-6 max-w-2xl">
            <h1 className="text-2xl font-bold mb-6">Admin Settings</h1>
            {msg && <div className="mb-4 p-3 rounded-lg bg-purple-500/10 text-purple-400 text-sm">{msg}</div>}

            <div className="glass-card p-6">
                <div className="space-y-6">
                    {[
                        { key: 'requireGps', label: 'Require GPS', desc: 'Guards must have GPS enabled during shifts' },
                        { key: 'requirePhotoIncident', label: 'Require Photo for Incidents', desc: 'Force photo attachment on incident reports' },
                        { key: 'allowOfflineCheckin', label: 'Allow Offline Check-in', desc: 'Guards can check in without internet connection' },
                        { key: 'darkModeEnabled', label: 'Dark Mode', desc: 'Enable dark mode across the platform' },
                    ].map(item => (
                        <div key={item.key} className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium">{item.label}</p>
                                <p className="text-xs text-slate-500">{item.desc}</p>
                            </div>
                            <button onClick={() => toggle(item.key)} className={`relative w-12 h-6 rounded-full transition ${settings?.[item.key] ? 'bg-purple-500' : 'bg-navy-700'}`}>
                                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${settings?.[item.key] ? 'left-7' : 'left-1'}`} />
                            </button>
                        </div>
                    ))}

                    <div>
                        <label className="text-sm text-slate-400">Session Timeout (minutes)</label>
                        <input type="number" min={5} max={480} className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={settings?.sessionTimeoutMinutes || 30} onChange={e => setSettings({ ...settings, sessionTimeoutMinutes: parseInt(e.target.value) || 30 })} />
                    </div>

                    <button onClick={handleSave} disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save Settings'}</button>
                </div>
            </div>
        </div>
    );
}
