import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function ProfilePage() {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ name: '', phone: '' });
    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
    const [msg, setMsg] = useState('');

    useEffect(() => {
        api.get('/admin/profile').then(r => { setProfile(r.data.data); setForm({ name: r.data.data.name, phone: r.data.data.phone || '' }); }).finally(() => setLoading(false));
    }, []);

    const handleSave = async () => { setSaving(true); setMsg(''); try { await api.put('/admin/profile', form); setMsg('Profile updated'); } catch { setMsg('Error'); } finally { setSaving(false); } };
    const handlePw = async () => { setSaving(true); setMsg(''); try { await api.put('/admin/profile/password', pwForm); setMsg('Password changed'); setPwForm({ currentPassword: '', newPassword: '' }); } catch (e: any) { setMsg(e.response?.data?.message || 'Error'); } finally { setSaving(false); } };

    if (loading) return <div className="flex items-center justify-center py-20"><span className="h-8 w-8 animate-spin rounded-full border-3 border-purple-500/30 border-t-purple-400" /></div>;

    return (
        <div className="px-8 py-6 max-w-2xl">
            <h1 className="text-2xl font-bold mb-6">Profile</h1>
            {msg && <div className="mb-4 p-3 rounded-lg bg-purple-500/10 text-purple-400 text-sm">{msg}</div>}

            <div className="glass-card p-6 mb-6">
                <h2 className="text-lg font-bold mb-4">Basic Info</h2>
                <div className="space-y-4">
                    <div><label className="text-sm text-slate-400">Name</label><input className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                    <div><label className="text-sm text-slate-400">Email</label><input className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm text-slate-500" value={profile?.email || ''} disabled /></div>
                    <div><label className="text-sm text-slate-400">Phone</label><input className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                    <div><label className="text-sm text-slate-400">Role</label><input className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm text-purple-400 capitalize" value={profile?.role || ''} disabled /></div>
                    <button onClick={handleSave} disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
                </div>
            </div>

            <div className="glass-card p-6">
                <h2 className="text-lg font-bold mb-4">Change Password</h2>
                <div className="space-y-4">
                    <div><label className="text-sm text-slate-400">Current Password</label><input type="password" className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} /></div>
                    <div><label className="text-sm text-slate-400">New Password</label><input type="password" className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} /></div>
                    <button onClick={handlePw} disabled={saving} className="btn btn-secondary">{saving ? 'Changing...' : 'Change Password'}</button>
                </div>
            </div>
        </div>
    );
}
