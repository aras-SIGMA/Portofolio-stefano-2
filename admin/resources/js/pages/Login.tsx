import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth';

export function Login() {
    const { user, login } = useAuth();
    const [email, setEmail] = useState(() => localStorage.getItem('admin_last_email') ?? '');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    if (user) return <Navigate to="/" replace />;

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await login(email, password);
            localStorage.setItem('admin_last_email', email);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login gagal.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="grid min-h-screen place-items-center px-4">
            <div className="w-full max-w-sm rounded-2xl border border-ink-900/8 bg-white p-8 shadow-[0_20px_60px_-30px_rgba(13,21,36,0.35)]">
                <div className="mb-6">
                    <div className="mb-3 grid size-10 place-items-center rounded-xl bg-brand-500 text-base font-bold text-white">
                        S
                    </div>
                    <h1 className="text-xl font-semibold tracking-tight">Admin Portofolio</h1>
                    <p className="mt-1 text-sm text-ink-500">Masuk untuk mengelola konten.</p>
                </div>

                <form onSubmit={onSubmit} className="space-y-4" noValidate>
                    <label className="block text-sm font-medium">
                        Email
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        Password
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                        />
                    </label>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? 'Memproses…' : 'Masuk'}
                    </button>
                </form>
            </div>
        </div>
    );
}
