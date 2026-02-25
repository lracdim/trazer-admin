interface StatusBadgeProps {
    status: 'active' | 'completed' | 'pending';
    size?: 'sm' | 'md';
}

const styles = {
    active: 'bg-success-500/20 text-success-400 border-success-500/30',
    completed: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    pending: 'bg-warning-500/20 text-warning-400 border-warning-500/30',
};

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border font-medium capitalize ${styles[status]} ${size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
                }`}
        >
            {status === 'active' && (
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success-400" />
            )}
            {status}
        </span>
    );
}
