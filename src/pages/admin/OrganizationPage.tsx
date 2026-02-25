import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function OrganizationPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ name: '', businessType: '', taxId: '', address: '', timezone: '' });
    const [msg, setMsg] = useState('');

    useEffect(() => {
        api.get('/admin/organization').then(r => {
            const d = r.data.data;
            setForm({ name: d.name || '', businessType: d.businessType || '', taxId: d.taxId || '', address: d.address || '', timezone: d.timezone || 'Asia/Manila' });
        }).finally(() => setLoading(false));
    }, []);

    const handleSave = async () => { setSaving(true); setMsg(''); try { await api.put('/admin/organization', form); setMsg('Organization updated'); } catch { setMsg('Error'); } finally { setSaving(false); } };

    if (loading) return <div className="flex items-center justify-center py-20"><span className="h-8 w-8 animate-spin rounded-full border-3 border-purple-500/30 border-t-purple-400" /></div>;

    return (
        <div className="px-8 py-6 max-w-2xl">
            <h1 className="text-2xl font-bold mb-6">Organization</h1>
            {msg && <div className="mb-4 p-3 rounded-lg bg-purple-500/10 text-purple-400 text-sm">{msg}</div>}

            <div className="glass-card p-6">
                <div className="space-y-4">
                    <div><label className="text-sm text-slate-400">Company Name</label><input className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                    <div><label className="text-sm text-slate-400">Business Type</label><input className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={form.businessType} onChange={e => setForm({ ...form, businessType: e.target.value })} placeholder="e.g. Security Services" /></div>
                    <div><label className="text-sm text-slate-400">Tax ID</label><input className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={form.taxId} onChange={e => setForm({ ...form, taxId: e.target.value })} /></div>
                    <div><label className="text-sm text-slate-400">Address</label><textarea className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none resize-none" rows={3} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
                    <div><label className="text-sm text-slate-400">Timezone</label><input className="w-full mt-1 rounded-lg bg-navy-800 border border-navy-700 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none" value={form.timezone} onChange={e => setForm({ ...form, timezone: e.target.value })} /></div>
                    <button onClick={handleSave} disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
                </div>
            </div>
        </div>
    );
}
