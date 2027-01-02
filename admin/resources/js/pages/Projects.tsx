import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApiError, api } from '../lib/api';
import type { Project } from '../lib/types';
import {
    EmptyState,
    Field,
    Modal,
    dangerButtonClass,
    inputClass,
    mediaUrl,
    primaryButtonClass,
    secondaryButtonClass,
} from '../components/ui';
import { PageHeader } from './Placeholder';
import { ImageInput } from '../components/ImageInput';

type ProjectForm = {
    name: string;
    description: string;
    problem: string;
    solution: string;
    result: string;
    language: string;
    demo: string;
    download_url: string;
    platform: 'web' | 'android' | 'desktop';
    repo: string;
    featured: boolean;
    sort_order: string;
    thumbnail: string | null;
};

const emptyForm: ProjectForm = {
    name: '',
    description: '',
    problem: '',
    solution: '',
    result: '',
    language: '',
    demo: '',
    download_url: '',
    platform: 'web',
    repo: '',
    featured: false,
    sort_order: '0',
    thumbnail: null,
};

function toForm(p: Project): ProjectForm {
    return {
        name: p.name ?? '',
        description: p.description ?? '',
        problem: p.problem ?? '',
        solution: p.solution ?? '',
        result: p.result ?? '',
        language: p.language ?? '',
        demo: p.demo ?? '',
        download_url: p.download_url ?? '',
        platform: p.platform ?? 'web',
        repo: p.repo ?? '',
        featured: p.featured,
        sort_order: String(p.sort_order ?? 0),
        thumbnail: p.thumbnail,
    };
}

export function Projects() {
    const [items, setItems] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState<string | null>(null);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Project | null>(null);
    const [form, setForm] = useState<ProjectForm>(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setListError(null);
        try {
            const res = await api<{ data: Project[] }>('/api/admin/projects');
            setItems(res.data);
        } catch (err) {
            setListError(err instanceof Error ? err.message : 'Gagal memuat project.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    function set<K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    function openCreate() {
        setEditing(null);
        setForm({ ...emptyForm, sort_order: String(items.length) });
        setErrors({});
        setFormError(null);
        setModalOpen(true);
    }

    function openEdit(p: Project) {
        setEditing(p);
        setForm(toForm(p));
        setErrors({});
        setFormError(null);
        setModalOpen(true);
    }

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setSaving(true);
        setErrors({});
        setFormError(null);
        try {
            const payload = { ...form, sort_order: Number(form.sort_order) || 0 };
            if (editing) {
                await api(`/api/admin/projects/${editing.id}`, { method: 'PUT', body: payload });
            } else {
                await api('/api/admin/projects', { method: 'POST', body: payload });
            }
            setModalOpen(false);
            await load();
        } catch (err) {
            if (err instanceof ApiError) setErrors(err.errors);
            setFormError(err instanceof Error ? err.message : 'Gagal menyimpan project.');
        } finally {
            setSaving(false);
        }
    }

    async function onDelete(p: Project) {
        if (!window.confirm(`Hapus project "${p.name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
        try {
            await api(`/api/admin/projects/${p.id}`, { method: 'DELETE' });
            await load();
        } catch (err) {
            setListError(err instanceof Error ? err.message : 'Gagal menghapus project.');
        }
    }

    return (
        <div className="max-w-5xl">
            <div className="flex items-start justify-between gap-4">
                <PageHeader title="Projects" description="Project yang tampil di portofolio. Urutan kecil tampil lebih dulu." />
                <button type="button" onClick={openCreate} className={primaryButtonClass}>
                    + Tambah project
                </button>
            </div>

            {listError && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{listError}</p>}

            {loading ? (
                <p className="text-sm text-ink-500">Memuat project…</p>
            ) : items.length === 0 ? (
                <EmptyState>Belum ada project. Klik “Tambah project” untuk membuat yang pertama.</EmptyState>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-ink-900/8 bg-surface text-xs uppercase tracking-wide text-ink-500">
                            <tr>
                                <th className="px-4 py-3 font-medium">Project</th>
                                <th className="px-4 py-3 font-medium">Bahasa</th>
                                <th className="px-4 py-3 font-medium">Urutan</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-ink-900/6">
                            {items.map((p) => {
                                const thumb = mediaUrl(p.thumbnail);
                                return (
                                    <tr key={p.id} className="align-top">
                                        <td className="px-4 py-3">
                                            <div className="flex items-start gap-3">
                                                <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-ink-900/8 bg-surface text-[10px] text-ink-500">
                                                    {thumb ? <img src={thumb} alt="" className="size-full object-cover" /> : '—'}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2 font-medium">
                                                        {p.name}
                                                        {p.featured && (
                                                            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                                                                Featured
                                                            </span>
                                                        )}
                                                    </div>
                                                    {p.description && (
                                                        <p className="mt-0.5 line-clamp-2 max-w-md text-xs text-ink-500">{p.description}</p>
                                                    )}
                                                    {(p.demo || p.download_url || p.repo) && (
                                                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-ink-500">
                                                            {p.demo && <span className="rounded bg-brand-50 px-1.5 py-0.5 text-brand-700">Online</span>}
                                                            {p.download_url && (
                                                                <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-700">
                                                                    Download {p.platform === 'android' ? 'APK' : p.platform === 'desktop' ? 'EXE' : ''}
                                                                </span>
                                                            )}
                                                            {p.repo && <span className="rounded bg-surface px-1.5 py-0.5">Repo</span>}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-ink-700">{p.language || '—'}</td>
                                        <td className="px-4 py-3 text-ink-700">{p.sort_order}</td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <button type="button" onClick={() => openEdit(p)} className={`${secondaryButtonClass} mr-2 !px-3 !py-1.5`}>
                                                Edit
                                            </button>
                                            <button type="button" onClick={() => onDelete(p)} className={dangerButtonClass}>
                                                Hapus
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal
                open={modalOpen}
                title={editing ? `Edit project — ${editing.name}` : 'Tambah project'}
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={onSubmit} className="space-y-5">
                    <Field label="Nama" htmlFor="project-name" error={errors.name?.[0]}>
                        <input id="project-name" className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} />
                    </Field>

                    <Field label="Deskripsi" htmlFor="project-description" error={errors.description?.[0]}>
                        <textarea id="project-description" rows={3} className={inputClass} value={form.description} onChange={(e) => set('description', e.target.value)} />
                    </Field>

                    <div className="space-y-4 rounded-xl border border-ink-900/8 bg-surface p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                            Studi kasus — Masalah → Dibangun → Hasil
                        </p>
                        <Field label="Masalah" htmlFor="project-problem" error={errors.problem?.[0]}>
                            <textarea id="project-problem" rows={2} className={inputClass} value={form.problem} onChange={(e) => set('problem', e.target.value)} placeholder="Masalah nyata yang diatasi…" />
                        </Field>
                        <Field label="Dibangun / Solusi" htmlFor="project-solution" error={errors.solution?.[0]}>
                            <textarea id="project-solution" rows={2} className={inputClass} value={form.solution} onChange={(e) => set('solution', e.target.value)} placeholder="Apa yang dibangun dan bagaimana…" />
                        </Field>
                        <Field label="Hasil" htmlFor="project-result" error={errors.result?.[0]}>
                            <textarea id="project-result" rows={2} className={inputClass} value={form.result} onChange={(e) => set('result', e.target.value)} placeholder="Dampak atau hasil yang bisa dibuktikan…" />
                        </Field>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Bahasa / Tech" htmlFor="project-language" error={errors.language?.[0]}>
                            <input id="project-language" className={inputClass} value={form.language} onChange={(e) => set('language', e.target.value)} />
                        </Field>
                        <Field label="Urutan" htmlFor="project-order" error={errors.sort_order?.[0]}>
                            <input id="project-order" type="number" min={0} className={inputClass} value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
                        </Field>
                        <Field label="Platform" htmlFor="project-platform" error={errors.platform?.[0]}>
                            <select
                                id="project-platform"
                                className={inputClass}
                                value={form.platform}
                                onChange={(e) => set('platform', e.target.value as ProjectForm['platform'])}
                            >
                                <option value="web">Web</option>
                                <option value="android">Android (APK)</option>
                                <option value="desktop">Desktop (EXE)</option>
                            </select>
                        </Field>
                        <Field label="Link Online (Web)" htmlFor="project-demo" error={errors.demo?.[0]}>
                            <input id="project-demo" className={inputClass} value={form.demo} onChange={(e) => set('demo', e.target.value)} placeholder="https://…" />
                        </Field>
                        <Field label="Link Download (APK / EXE)" htmlFor="project-download" error={errors.download_url?.[0]}>
                            <input id="project-download" className={inputClass} value={form.download_url} onChange={(e) => set('download_url', e.target.value)} placeholder="https://…" />
                        </Field>
                        <Field label="Repo URL" htmlFor="project-repo" error={errors.repo?.[0]}>
                            <input id="project-repo" className={inputClass} value={form.repo} onChange={(e) => set('repo', e.target.value)} placeholder="https://github.com/…" />
                        </Field>
                    </div>

                    <ImageInput
                        label="Screenshot utama (tampilan aplikasi)"
                        hint="Tampil tajam di kartu project. JPG, PNG, WebP, atau GIF. Maks 5 MB."
                        value={form.thumbnail}
                        onChange={(v) => set('thumbnail', v)}
                    />

                    <label className="flex items-center gap-2 text-sm font-medium text-ink-700">
                        <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} className="size-4 accent-[#1560bd]" />
                        Tampilkan sebagai Featured
                    </label>

                    {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}

                    <div className="flex justify-end gap-2 border-t border-ink-900/8 pt-5">
                        <button type="button" onClick={() => setModalOpen(false)} className={secondaryButtonClass}>
                            Batal
                        </button>
                        <button type="submit" disabled={saving} className={primaryButtonClass}>
                            {saving ? 'Menyimpan…' : 'Simpan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
