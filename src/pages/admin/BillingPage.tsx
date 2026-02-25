import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function BillingPage() {
    const [billing, setBilling] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        api.get('/admin/billing').then(r => setBilling(r.data.data)).finally(() => setLoading(false));
    }, []);

    const handleCheckout = async () => {
        setProcessing(true);
        try {
            const { data } = await api.post('/admin/billing/checkout', {
                returnUrl: window.location.href
            });
            if (data?.data?.url) {
                window.location.href = data.data.url;
            }
        } catch (error) {
            console.error(error);
            alert("Failed to initialize checkout");
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="flex items-center justify-center py-20"><span className="h-8 w-8 animate-spin rounded-full border-3 border-purple-500/30 border-t-purple-400" /></div>;

    const renderHeader = () => {
        if (!billing) return null;
        const now = new Date();

        if (billing.planId === 'free' && billing.trialEndsAt) {
            const end = new Date(billing.trialEndsAt);
            const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
            return (
                <div className="bg-purple-500/10 border border-purple-500/20 p-4 rounded-xl mb-6">
                    <p className="text-purple-400 font-medium">You are on the 7-Day Free Trial.</p>
                    <p className="text-sm mt-1 text-slate-300">You have <span className="text-white font-bold">{daysLeft > 0 ? daysLeft : 0} days left</span> before your trial expires.</p>
                </div>
            );
        }

        if (billing.planId === 'promo' && billing.promoEndsAt) {
            const end = new Date(billing.promoEndsAt);
            const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
            return (
                <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl mb-6">
                    <p className="text-blue-400 font-medium">Founding Promo Active</p>
                    <p className="text-sm mt-1 text-slate-300">You have <span className="text-white font-bold">{daysLeft > 0 ? daysLeft : 0} days left</span> before the promo ends (renews at $109/mo).</p>
                </div>
            );
        }

        if (billing.currentPeriodEnd) {
            return (
                <div className="bg-slate-800/50 border border-slate-700/50 p-4 rounded-xl mb-6">
                    <p className="text-slate-300 font-medium">Standard Plan</p>
                    <p className="text-sm mt-1 text-slate-400">Next billing period starts on {new Date(billing.currentPeriodEnd).toLocaleDateString()}</p>
                </div>
            );
        }
        return null;
    };

    // Calculate Percentages
    const guardsPct = Math.min(100, (billing?.guards?.used / billing?.guards?.limit) * 100) || 0;
    const storagePct = Math.min(100, (billing?.storage?.used / billing?.storage?.limit) * 100) || 0;

    return (
        <div className="px-8 py-6 max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Billing & Usage</h1>

            {renderHeader()}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* GUARDS USAGE */}
                <div className="glass-card p-6">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <p className="text-sm text-slate-400 uppercase tracking-wider font-semibold">Guards Limit</p>
                            <p className="text-3xl font-bold mt-1">{billing?.guards?.used} <span className="text-lg text-slate-500 font-normal">/ {billing?.guards?.limit}</span></p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-medium text-slate-300">{billing?.guards?.limit - billing?.guards?.used} seats left</p>
                        </div>
                    </div>
                    <div className="w-full bg-navy-800 rounded-full h-2 mb-2">
                        <div className={`h-2 rounded-full transition-all ${guardsPct > 90 ? 'bg-red-500' : 'bg-electric-500'}`} style={{ width: `${guardsPct}%` }} />
                    </div>
                </div>

                {/* STORAGE USAGE */}
                <div className="glass-card p-6">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <p className="text-sm text-slate-400 uppercase tracking-wider font-semibold">Storage Used</p>
                            <p className="text-3xl font-bold mt-1">{billing?.storage?.used} <span className="text-lg text-slate-500 font-normal">GB / {billing?.storage?.limit} GB</span></p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-medium text-slate-300">{(billing?.storage?.limit - billing?.storage?.used).toFixed(1)} GB left</p>
                        </div>
                    </div>
                    <div className="w-full bg-navy-800 rounded-full h-2 mb-2">
                        <div className={`h-2 rounded-full transition-all ${storagePct > 90 ? 'bg-red-500' : 'bg-cyan-500'}`} style={{ width: `${storagePct}%` }} />
                    </div>
                </div>
            </div>

            <h2 className="text-xl font-bold mb-4">Manage Subscription & Add-ons</h2>
            <div className="glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                    <h3 className="font-bold text-lg mb-2">Expand Your Limits</h3>
                    <ul className="text-sm text-slate-400 space-y-1 mb-4">
                        <li>• Extra Guards: <strong className="text-slate-200">$3/mo</strong> per guard</li>
                        <li>• Extra Admins: <strong className="text-slate-200">$7/mo</strong> per admin</li>
                        <li>• Extra Storage: <strong className="text-slate-200">$10/mo</strong> per 10GB</li>
                    </ul>
                    <p className="text-xs text-slate-500 max-w-md">
                        {billing?.planId === 'free'
                            ? "Upgrade to the Founding Promo to unlock more limits and purchase add-ons."
                            : "Click below to securely manage your payment methods, download invoices, or purchase additional resource add-ons via Stripe."}
                    </p>
                </div>

                <button
                    onClick={handleCheckout}
                    disabled={processing}
                    className="btn btn-primary whitespace-nowrap px-8"
                >
                    {processing ? "Loading..." : (billing?.planId === 'free' ? "Upgrade to Promo" : "Manage Billing & Add-ons")}
                </button>
            </div>
        </div>
    );
}
