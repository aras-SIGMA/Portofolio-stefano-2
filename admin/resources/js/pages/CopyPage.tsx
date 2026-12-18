import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import type { CopyEntry } from '../lib/types';
import { inputClass, primaryButtonClass } from '../components/ui';
import { PageHeader } from './Placeholder';

type Draft = { id_text: string; en_text: string };

export function CopyPage() {
    const [entries, setEntries] = useState<CopyEntry[]>([]);
    const [drafts, setDrafts] = useState<Record<number, Draft>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [group, setGroup] = useState<string>('all');
    const [query, setQuery] = useState('');
    const [savingId, setSavingId] = useState<number | null>(null);
    const [savedId, setSavedId] = useState<number | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api<{ data: CopyEntry[] }>('/api/admin/copy');
            setEntries(res.data);
            setDrafts({});
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal memuat copy.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    const groups = useMemo(() => Array.from(new Set(entries.map((e) => e.group))), [entries]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return entries.filter((e) => {
            if (group !== 'all' && e.group !== group) return false;
            if (!q) return true;
            const d = drafts[e.id];
            const idText = d?.id_text ?? e.id_text;
            const enText = d?.en_text ?? e.en_text;
            return e.key.toLowerCase().includes(q) || idText.toLowerCase().includes(q) || enText.toLowerCase().includes(q);
        });
    }, [entries, drafts, group, query]);

    function valueOf(e: CopyEntry): Draft {
        return drafts[e.id] ?? { id_text: e.id_text, en_text: e.en_text };
    }

    function isDirty(e: CopyEntry): boolean {
        const d = drafts[e.id];
        return !!d && (d.id_text !== e.id_text || d.en_text !== e.en_text);
    }

    function edit(e: CopyEntry, patch: Partial<Draft>) {
        setDrafts((prev) => ({ ...prev, [e.id]: { ...valueOf(e), ...patch } }));
        setSavedId(null);
    }

    function reset(e: CopyEntry) {
        setDrafts((prev) => {
            const next = { ...prev };
            delete next[e.id];
            return next;
        });
    }

    async function save(e: CopyEntry) {
        const d = valueOf(e);
        setSavingId(e.id);
        setError(null);
        try {
            const res = await api<{ data: CopyEntry }>(`/api/admin/copy/${e.id}`, { method: 'PUT', body: d });
            setEntries((prev) => prev.map((x) => (x.id === e.id ? res.data : x)));
            reset(e);
            setSavedId(e.id);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal menyimpan teks.');
        } finally {
            setSavingId(null);
        }
    }

    return (
        <div className="max-w-5xl">
            <PageHeader title="Copy i18n" description="Teks antarmuka portofolio versi Indonesia (ID) dan Inggris (EN)." />

            <div className="mb-5 flex flex-wrap items-center gap-3">
                <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari key atau teks…"
                    className={`${inputClass} max-w-xs`}
                    aria-label="Cari copy"
                />
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Grup copy">
                    {['all', ...groups].map((g) => (
                        <button
                            key={g}
                            type="button"
                            role="tab"
                            aria-selected={group === g}
                            onClick={() => setGroup(g)}
                            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                                group === g ? 'bg-brand-500 text-white' : 'bg-white text-ink-700 hover:bg-brand-50'
                            }`}
                        >
                            {g === 'all' ? 'Semua' : g}
                        </button>
                    ))}
                </div>
            </div>

            {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {loading ? (
                <p className="text-sm text-ink-500">Memuat copy…</p>
            ) : (
                <div className="space-y-3">
                    <p className="text-xs text-ink-500">
                        Menampilkan {filtered.length} dari {entries.length} teks.
                    </p>
                    {filtered.map((e) => {
                        const v = valueOf(e);
                        const dirty = isDirty(e);
                        return (
                            <div key={e.id} className="rounded-2xl border border-ink-900/8 bg-white p-4">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <code className="rounded bg-surface px-2 py-0.5 text-xs font-medium text-ink-700">{e.key}</code>
                                    <div className="flex items-center gap-2">
                                        {savedId === e.id && !dirty && <span className="text-xs text-emerald-700">Tersimpan</span>}
                                        {dirty && (
                                            <button
                                                type="button"
                                                onClick={() => reset(e)}
                                                className="rounded-lg px-2.5 py-1 text-xs font-medium text-ink-500 transition hover:bg-surface"
                                            >
                                                Batalkan
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            disabled={!dirty || savingId === e.id}
                                            onClick={() => save(e)}
                                            className={`${primaryButtonClass} !px-3 !py-1.5 text-xs`}
                                        >
                                            {savingId === e.id ? 'Menyimpan…' : 'Simpan'}
                                        </button>
                                    </div>
                                </div>
                                <div className="grid gap-3 md:grid-cols-2">
                                    <label className="block text-xs font-medium text-ink-500">
                                        ID
                                        <textarea
                                            rows={2}
                                            value={v.id_text}
                                            onChange={(ev) => edit(e, { id_text: ev.target.value })}
                                            className={`${inputClass} mt-1`}
                                        />
                                    </label>
                                    <label className="block text-xs font-medium text-ink-500">
                                        EN
                                        <textarea
                                            rows={2}
                                            value={v.en_text}
                                            onChange={(ev) => edit(e, { en_text: ev.target.value })}
                                            className={`${inputClass} mt-1`}
                                        />
                                    </label>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
