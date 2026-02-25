import { useNavigate } from 'react-router-dom';

export default function ShiftSummaryPage() {
    const navigate = useNavigate();

    return (
        <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-12">
            <div className="text-center animate-slide-up">
                {/* Success Animation */}
                <div className="relative mx-auto mb-6">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-24 w-24 rounded-full bg-success-500/10 pulse-ring" />
                    </div>
                    <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-success-500 to-success-400">
                        <svg width="36" height="36" fill="none" stroke="white" strokeWidth="3" viewBox="0 0 24 24">
                            <path d="M20 6L9 17l-5-5" />
                        </svg>
                    </div>
                </div>

                <h1 className="text-2xl font-extrabold">Shift Completed</h1>
                <p className="mt-2 text-slate-400">Your shift has been logged successfully.</p>
                <p className="mt-1 text-sm text-slate-500">All check-ins and incidents have been recorded.</p>

                <div className="mt-8 space-y-3 max-w-xs mx-auto">
                    <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
                        Back to Dashboard
                    </button>
                    <button onClick={() => navigate('/start-shift')} className="btn btn-outline">
                        Start New Shift
                    </button>
                </div>
            </div>
        </div>
    );
}
