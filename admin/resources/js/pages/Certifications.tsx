import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApiError, api } from '../lib/api';
import type { Certification } from '../lib/types';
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

type CertForm = {
    title: string;
    issuer: string;
    year: string;
    category: string;
    link: string;
    image: string | null;
    sort_order: string;
};

const emptyForm: CertForm = {
    title: '',
    issuer: '',
    year: '',
    category: '',
    link: '',
    image: null,
    sort_order: '0',
};

function toForm(c: Certification): CertForm {
    return {
        title: c.title ?? '',
        issuer: c.issuer ?? '',
        year: c.year ?? '',
        category: c.category ?? '',
        link: c.link ?? '',
        image: c.image,
        sort_order: String(c.sort_order ?? 0),
    };
}

export function Certifications() {
    const [items, setItems] = useState<Certification[]>([]);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState<string | null>(null);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Certification | null>(null);
    const [form, setForm] = useState<CertForm>(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setListError(null);
        try {
            const res = await api<{ data: Certification[] }>('/api/admin/certifications');
            setItems(res.data);
        } catch (err) {
            setListError(err instanceof Error ? err.message : 'Gagal memuat sertifikasi.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    function set<K extends keyof CertForm>(key: K, value: CertForm[K]) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    function openCreate() {
        setEditing(null);
        setForm({ ...emptyForm, sort_order: String(items.length) });
        setErrors({});
        setFormError(null);
        setModalOpen(true);
    }

    function openEdit(c: Certification) {
        setEditing(c);
        setForm(toForm(c));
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
                await api(`/api/admin/certifications/${editing.id}`, { method: 'PUT', body: payload });
            } else {
                await api('/api/admin/certifications', { method: 'POST', body: payload });
            }
            setModalOpen(false);
            await load();
        } catch (err) {
            if (err instanceof ApiError) setErrors(err.errors);
            setFormError(err instanceof Error ? err.message : 'Gagal menyimpan sertifikat.');
        } finally {
            setSaving(false);
        }
    }

    async function onDelete(c: Certification) {
        if (!window.confirm(`Hapus sertifikat "${c.title}"?`)) return;
        try {
            await api(`/api/admin/certifications/${c.id}`, { method: 'DELETE' });
            await load();
        } catch (err) {
            setListError(err instanceof Error ? err.message : 'Gagal menghapus sertifikat.');
        }
    }

    return (
        <div className="max-w-6xl">
            <div className="flex items-start justify-between gap-4">
                <PageHeader title="Sertifikasi" description="Sertifikat dan training yang tampil di portofolio." />
                <button type="button" onClick={openCreate} className={primaryButtonClass}>
                    + Tambah sertifikat
                </button>
            </div>

            {listError && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{listError}</p>}

            {loading ? (
                <p className="text-sm text-ink-500">Memuat sertifikasi…</p>
            ) : items.length === 0 ? (
                <EmptyState>Belum ada sertifikat.</EmptyState>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-ink-900/8 bg-surface text-xs uppercase tracking-wide text-ink-500">
                            <tr>
                                <th className="px-4 py-3 font-medium">Sertifikat</th>
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 font-medium">Tahun</th>
                                <th className="px-4 py-3 font-medium">Urutan</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-ink-900/6">
                            {items.map((c) => {
                                const img = mediaUrl(c.image);
                                return (
                                    <tr key={c.id} className="align-middle">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-ink-900/8 bg-surface text-[9px] text-ink-500">
                                                    {img ? (
                                                        <img src={img} alt="" className="size-full object-cover" />
                                                    ) : c.image ? (
                                                        'webp'
                                                    ) : (
                                                        '—'
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="font-medium">{c.title}</div>
                                                    <div className="text-xs text-ink-500">{c.issuer || '—'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-ink-700">{c.category || '—'}</td>
                                        <td className="px-4 py-3 text-ink-700">{c.year || '—'}</td>
                                        <td className="px-4 py-3 text-ink-700">{c.sort_order}</td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <button type="button" onClick={() => openEdit(c)} className={`${secondaryButtonClass} mr-2 !px-3 !py-1.5`}>
                                                Edit
                                            </button>
                                            <button type="button" onClick={() => onDelete(c)} className={dangerButtonClass}>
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

            <Modal open={modalOpen} title={editing ? `Edit sertifikat — ${editing.title}` : 'Tambah sertifikat'} onClose={() => setModalOpen(false)}>
                <form onSubmit={onSubmit} className="space-y-5">
                    <Field label="Judul" htmlFor="cert-title" error={errors.title?.[0]}>
                        <input id="cert-title" className={inputClass} value={form.title} onChange={(e) => set('title', e.target.value)} />
                    </Field>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Penerbit" htmlFor="cert-issuer" error={errors.issuer?.[0]}>
                            <input id="cert-issuer" className={inputClass} value={form.issuer} onChange={(e) => set('issuer', e.target.value)} />
                        </Field>
                        <Field label="Tahun" htmlFor="cert-year" error={errors.year?.[0]}>
                            <input id="cert-year" className={inputClass} value={form.year} onChange={(e) => set('year', e.target.value)} />
                        </Field>
                        <Field label="Kategori" htmlFor="cert-category" error={errors.category?.[0]}>
                            <input id="cert-category" className={inputClass} value={form.category} onChange={(e) => set('category', e.target.value)} />
                        </Field>
                        <Field label="Urutan" htmlFor="cert-order" error={errors.sort_order?.[0]}>
                            <input id="cert-order" type="number" min={0} className={inputClass} value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
                        </Field>
                    </div>

                    <Field label="Link verifikasi" htmlFor="cert-link" error={errors.link?.[0]}>
                        <input id="cert-link" className={inputClass} value={form.link} onChange={(e) => set('link', e.target.value)} placeholder="https://…" />
                    </Field>

                    <ImageInput label="Gambar sertifikat" value={form.image} onChange={(v) => set('image', v)} />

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
