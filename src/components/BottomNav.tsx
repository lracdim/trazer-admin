import { useLocation, useNavigate } from 'react-router-dom';

const navItems = [
    {
        path: '/dashboard',
        label: 'Home',
        icon: (
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
        ),
    },
    {
        path: '/scan',
        label: 'Scan',
        icon: (
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
            </svg>
        ),
    },
    {
        path: '/incident',
        label: 'Report',
        icon: (
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
        ),
    },
];

export default function BottomNav() {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-navy-700 bg-navy-900/95 backdrop-blur-lg safe-area-bottom">
            <div className="mx-auto flex max-w-lg items-center justify-around py-2">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`flex flex-col items-center gap-0.5 rounded-xl px-5 py-2 transition-all ${isActive
                                    ? 'text-electric-400'
                                    : 'text-slate-500 hover:text-slate-300'
                                }`}
                        >
                            {item.icon}
                            <span className="text-xs font-medium">{item.label}</span>
                            {isActive && (
                                <span className="mt-0.5 h-1 w-1 rounded-full bg-electric-400" />
                            )}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
