import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../stores/authStore';
import { loginSchema, type LoginForm } from '../lib/validators';

export default function LoginPage() {
    const navigate = useNavigate();
    const login = useAuthStore((s) => s.login);
    const isLoading = useAuthStore((s) => s.isLoading);
    const [error, setError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginForm) => {
        try {
            setError('');
            await login(data.identifier, data.password);
            // Read the user from the store AFTER login completes
            const user = useAuthStore.getState().user;
            const adminRoles = ['owner', 'admin', 'manager'];
            if (adminRoles.includes(user?.role || '')) {
                navigate('/admin');
            } else if (user?.role === 'supervisor') {
                navigate('/supervisor');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-12">
            {/* Logo / Brand */}
            <div className="mb-10 text-center animate-slide-up">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-500 to-cyan-500 glow-blue">
                    <svg width="40" height="40" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight">
                    <span className="text-gradient">Trazer</span>
                </h1>
                <p className="mt-1 text-sm text-slate-400">Security Guard Tracker</p>
            </div>

            {/* Login Card */}
            <div className="glass-card w-full max-w-sm p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <h2 className="mb-6 text-xl font-bold text-center">Sign In</h2>

                {error && (
                    <div className="mb-4 rounded-lg bg-danger-500/15 border border-danger-500/30 px-4 py-3 text-sm text-danger-400">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-300">Badge ID / Email</label>
                        <input
                            {...register('identifier')}
                            type="text"
                            placeholder="Badge ID or email"
                            className="input-field"
                            autoComplete="username"
                        />
                        {errors.identifier && (
                            <p className="mt-1 text-xs text-danger-400">{errors.identifier.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
                        <input
                            {...register('password')}
                            type="password"
                            placeholder="••••••••"
                            className="input-field"
                            autoComplete="current-password"
                        />
                        {errors.password && (
                            <p className="mt-1 text-xs text-danger-400">{errors.password.message}</p>
                        )}
                    </div>

                    <button type="submit" disabled={isLoading} className="btn btn-primary mt-2">
                        {isLoading ? (
                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>
            </div>

            {/* Footer */}
            <p className="mt-8 text-xs text-slate-500">
                © {new Date().getFullYear()} Spade Security Services
            </p>
        </div>
    );
}
