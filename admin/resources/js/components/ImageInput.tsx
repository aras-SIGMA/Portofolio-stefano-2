import { useRef, useState } from 'react';
import { api } from '../lib/api';
import { mediaUrl } from './ui';

type Props = {
    label: string;
    value: string | null;
    onChange: (value: string | null) => void;
    hint?: string;
    accept?: string;
};

export function ImageInput({ label, value, onChange, hint, accept = 'image/jpeg,image/png,image/webp,image/gif' }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const preview = mediaUrl(value);

    async function onFile(file: File | undefined) {
        if (!file) return;
        setError(null);
        setUploading(true);
        try {
            const form = new FormData();
            form.append('file', file);
            const res = await api<{ data: { path: string } }>('/api/admin/uploads', {
                method: 'POST',
                body: form,
            });
            onChange(res.data.path);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Upload gagal.');
        } finally {
            setUploading(false);
            if (inputRef.current) inputRef.current.value = '';
        }
    }

    return (
        <div>
            <div className="text-sm font-medium text-ink-700">{label}</div>
            <div className="mt-1.5 flex items-start gap-4">
                <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-ink-900/10 bg-surface">
                    {preview ? (
                        <img src={preview} alt="Pratinjau" className="size-full object-cover" />
                    ) : value ? (
                        <span className="break-all px-2 text-center text-[10px] leading-tight text-ink-500">
                            {value}
                        </span>
                    ) : (
                        <span className="text-xs text-ink-500">Kosong</span>
                    )}
                </div>
                <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            disabled={uploading}
                            onClick={() => inputRef.current?.click()}
                            className="rounded-lg border border-ink-900/12 bg-white px-3 py-1.5 text-sm font-medium text-ink-700 transition hover:bg-surface disabled:opacity-60"
                        >
                            {uploading ? 'Mengunggah…' : value ? 'Ganti gambar' : 'Pilih gambar'}
                        </button>
                        {value && (
                            <button
                                type="button"
                                onClick={() => onChange(null)}
                                className="rounded-lg border border-ink-900/12 bg-white px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                                Hapus
                            </button>
                        )}
                    </div>
                    <p className="text-xs text-ink-500">{hint ?? 'JPG, PNG, WebP, atau GIF. Maks 5 MB.'}</p>
                    {error && <p className="text-xs text-red-600">{error}</p>}
                </div>
                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    className="hidden"
                    onChange={(e) => onFile(e.target.files?.[0])}
                />
            </div>
        </div>
    );
}
