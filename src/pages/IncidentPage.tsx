import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../api/client';
import { incidentSchema, type IncidentForm } from '../lib/validators';
import BottomNav from '../components/BottomNav';

export default function IncidentPage() {
    const navigate = useNavigate();
    const [shiftId, setShiftId] = useState<string | null>(null);
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<IncidentForm>({
        resolver: zodResolver(incidentSchema),
    });

    useEffect(() => {
        api.get('/shifts/active').then(({ data }) => {
            if (data.data) setShiftId(data.data.id);
        }).catch(() => { });
    }, []);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const removePhoto = () => {
        setPhoto(null);
        setPhotoPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const onSubmit = async (data: IncidentForm) => {
        if (!shiftId) {
            setError('No active shift');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('shiftId', shiftId);
            formData.append('description', data.description);
            if (photo) formData.append('photo', photo);

            await api.post('/incidents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setSuccess(true);
            reset();
            removePhoto();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to submit incident report');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-dvh flex-col pb-24">
            <header className="sticky top-0 z-40 border-b border-navy-700 bg-navy-950/90 backdrop-blur-lg px-5 py-4">
                <h1 className="text-lg font-bold">Report Incident</h1>
            </header>

            <main className="flex-1 px-5 py-5">
                {!shiftId ? (
                    <div className="glass-card p-5 text-center border-warning-500/30">
                        <p className="text-warning-400 font-medium">No active shift</p>
                        <p className="mt-1 text-sm text-slate-400">Start a shift before reporting incidents.</p>
                        <button onClick={() => navigate('/start-shift')} className="btn btn-primary mt-4 max-w-xs mx-auto">
                            Start Shift
                        </button>
                    </div>
                ) : success ? (
                    <div className="glass-card p-8 text-center animate-slide-up border-success-500/30">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success-500/20">
                            <svg width="32" height="32" fill="none" stroke="#4ade80" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>
                        </div>
                        <h3 className="text-xl font-bold text-success-400">Report Submitted</h3>
                        <p className="mt-2 text-sm text-slate-400">Your incident has been logged successfully.</p>
                        <button onClick={() => setSuccess(false)} className="btn btn-primary mt-6 max-w-xs mx-auto">
                            Report Another
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 animate-slide-up">
                        {error && (
                            <div className="rounded-lg bg-danger-500/15 border border-danger-500/30 px-4 py-3 text-sm text-danger-400">
                                {error}
                            </div>
                        )}

                        {/* Description */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-300">What happened?</label>
                            <textarea
                                {...register('description')}
                                rows={5}
                                placeholder="Describe the incident in detail..."
                                className="input-field resize-none"
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-danger-400">{errors.description.message}</p>
                            )}
                        </div>

                        {/* Photo Upload */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-300">Photo Evidence (optional)</label>

                            {photoPreview ? (
                                <div className="relative rounded-xl overflow-hidden border border-navy-600">
                                    <img src={photoPreview} alt="Preview" className="w-full max-h-64 object-cover" />
                                    <button
                                        type="button"
                                        onClick={removePhoto}
                                        className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-navy-900/80 text-danger-400 hover:bg-danger-500/20 transition"
                                    >
                                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full rounded-xl border-2 border-dashed border-navy-600 py-10 text-center transition hover:border-electric-500/30 hover:bg-navy-800/30"
                                >
                                    <svg width="32" height="32" fill="none" stroke="#64748b" strokeWidth="1.5" viewBox="0 0 24 24" className="mx-auto mb-2">
                                        <rect x="3" y="3" width="18" height="18" rx="2" />
                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                        <path d="M21 15l-5-5L5 21" />
                                    </svg>
                                    <p className="text-sm text-slate-400">Tap to take or upload a photo</p>
                                </button>
                            )}

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                capture="environment"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                        </div>

                        {/* Submit */}
                        <button type="submit" disabled={submitting} className="btn btn-danger">
                            {submitting ? (
                                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            ) : (
                                <>
                                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                        <line x1="12" y1="9" x2="12" y2="13" />
                                        <line x1="12" y1="17" x2="12.01" y2="17" />
                                    </svg>
                                    Submit Report
                                </>
                            )}
                        </button>
                    </form>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
