import type { ReactNode } from 'react';

export const inputClass =
    'w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100';

export const labelClass = 'block text-sm font-medium text-ink-700';

export const primaryButtonClass =
    'inline-flex items-center justify-center rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60';

export const secondaryButtonClass =
    'inline-flex items-center justify-center rounded-lg border border-ink-900/12 bg-white px-4 py-2 text-sm font-medium text-ink-700 transition hover:bg-surface';

export const dangerButtonClass =
    'inline-flex items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50';

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return <p className="mt-1 text-xs text-red-600">{message}</p>;
}

export function Field({
    label,
    htmlFor,
    error,
    hint,
    children,
}: {
    label: string;
    htmlFor?: string;
    error?: string;
    hint?: string;
    children: ReactNode;
}) {
    return (
        <div>
            <label htmlFor={htmlFor} className={labelClass}>
                {label}
            </label>
            <div className="mt-1.5">{children}</div>
            {hint && !error && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
            <FieldError message={error} />
        </div>
    );
}

export function Modal({
    open,
    title,
    onClose,
    children,
}: {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
}) {
    if (!open) return null;
    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center bg-ink-900/40 p-6"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-[0_30px_80px_-30px_rgba(13,21,36,0.5)]"
            >
                <div className="sticky top-0 flex items-center justify-between border-b border-ink-900/8 bg-white px-6 py-4">
                    <h2 className="text-base font-semibold">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="grid size-8 place-items-center rounded-lg text-ink-500 transition hover:bg-surface"
                    >
                        ✕
                    </button>
                </div>
                <div className="px-6 py-5">{children}</div>
            </div>
        </div>
    );
}

/** URL gambar dari path yang disimpan di DB. Null kalau gambar legacy (aset portofolio). */
export function mediaUrl(path: string | null | undefined): string | null {
    if (!path) return null;
    if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path;
    if (path.startsWith('uploads/')) return `/${path.replace(/^uploads\//, 'uploads/')}`;
    return null;
}

export function EmptyState({ children }: { children: ReactNode }) {
    return (
        <div className="rounded-xl border border-dashed border-ink-900/15 bg-white/60 px-6 py-10 text-center text-sm text-ink-500">
            {children}
        </div>
    );
}
