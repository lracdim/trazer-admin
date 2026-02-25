import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../stores/authStore';
import { registerSchema, type RegisterForm } from '../lib/validators';

export default function RegisterPage() {
    const navigate = useNavigate();
    const registerUser = useAuthStore((s) => s.register);
    const isLoading = useAuthStore((s) => s.isLoading);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit = async (data: RegisterForm) => {
        try {
            setError('');
            await registerUser(data.name, data.email, data.password);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed.');
        }
    };

    return (
        <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-12">
            <div className="mb-8 text-center animate-slide-up">
                <h1 className="text-2xl font-extrabold">
                    Create <span className="text-gradient">Account</span>
                </h1>
                <p className="mt-1 text-sm text-slate-400">Join your security team</p>
            </div>

            <div className="glass-card w-full max-w-sm p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                {success ? (
                    <div className="py-8 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success-500/20">
                            <svg width="28" height="28" fill="none" stroke="#4ade80" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>
                        </div>
                        <h3 className="text-lg font-bold text-success-400">Account Created!</h3>
                        <p className="mt-1 text-sm text-slate-400">Redirecting to login...</p>
                    </div>
                ) : (
                    <>
                        {error && (
                            <div className="mb-4 rounded-lg bg-danger-500/15 border border-danger-500/30 px-4 py-3 text-sm text-danger-400">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Full Name</label>
                                <input {...register('name')} type="text" placeholder="John Doe" className="input-field" autoComplete="name" />
                                {errors.name && <p className="mt-1 text-xs text-danger-400">{errors.name.message}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
                                <input {...register('email')} type="email" placeholder="you@company.com" className="input-field" autoComplete="email" />
                                {errors.email && <p className="mt-1 text-xs text-danger-400">{errors.email.message}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
                                <input {...register('password')} type="password" placeholder="Min 8 characters" className="input-field" autoComplete="new-password" />
                                {errors.password && <p className="mt-1 text-xs text-danger-400">{errors.password.message}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-300">Confirm Password</label>
                                <input {...register('confirmPassword')} type="password" placeholder="Repeat password" className="input-field" autoComplete="new-password" />
                                {errors.confirmPassword && <p className="mt-1 text-xs text-danger-400">{errors.confirmPassword.message}</p>}
                            </div>

                            <button type="submit" disabled={isLoading} className="btn btn-primary mt-2">
                                {isLoading ? (
                                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                ) : (
                                    'Create Account'
                                )}
                            </button>
                        </form>
                    </>
                )}

                {!success && (
                    <p className="mt-5 text-center text-sm text-slate-400">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-electric-400 hover:text-electric-300">
                            Sign In
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
}
