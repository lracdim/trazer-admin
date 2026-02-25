import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const ADMIN_ROLES = ['owner', 'admin', 'manager'];

export default function AdminRoute({ children }: { children: React.ReactNode }) {
    const user = useAuthStore((s) => s.user);
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!ADMIN_ROLES.includes(user?.role || '')) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
}
