import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApiError, api } from '../lib/api';
import type { SkillGroup } from '../lib/types';
import {
    EmptyState,
    Field,
    Modal,
    dangerButtonClass,
    inputClass,
    primaryButtonClass,
    secondaryButtonClass,
} from '../components/ui';
import { PageHeader } from './Placeholder';

type SkillForm = {
    category: string;
    skills: string;
    sort_order: string;
};

const emptyForm: SkillForm = { category: '', skills: '', sort_order: '0' };

export function Skills() {
    const [items, setItems] = useState<SkillGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState<string | null>(null);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<SkillGroup | null>(null);
    const [form, setForm] = useState<SkillForm>(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setListError(null);
        try {
            const res = await api<{ data: SkillGroup[] }>('/api/admin/skills');
            setItems(res.data);
        } catch (err) {
            setListError(err instanceof Error ? err.message : 'Gagal memuat skill.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    function set<K extends keyof SkillForm>(key: K, value: SkillForm[K]) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    function openCreate() {
        setEditing(null);
        setForm({ ...emptyForm, sort_order: String(items.length) });
        setErrors({});
        setFormError(null);
        setModalOpen(true);
    }

    function openEdit(g: SkillGroup) {
        setEditing(g);
        setForm({ category: g.category, skills: g.skills.join(', '), sort_order: String(g.sort_order) });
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
            const payload = {
                category: form.category,
                skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
                sort_order: Number(form.sort_order) || 0,
            };
            if (editing) {
                await api(`/api/admin/skills/${editing.id}`, { method: 'PUT', body: payload });
            } else {
                await api('/api/admin/skills', { method: 'POST', body: payload });
            }
            setModalOpen(false);
            await load();
        } catch (err) {
            if (err instanceof ApiError) setErrors(err.errors);
            setFormError(err instanceof Error ? err.message : 'Gagal menyimpan kelompok skill.');
        } finally {
            setSaving(false);
        }
    }

    async function onDelete(g: SkillGroup) {
        if (!window.confirm(`Hapus kelompok skill "${g.category}"?`)) return;
        try {
            await api(`/api/admin/skills/${g.id}`, { method: 'DELETE' });
            await load();
        } catch (err) {
            setListError(err instanceof Error ? err.message : 'Gagal menghapus kelompok skill.');
        }
    }

    return (
        <div className="max-w-4xl">
            <div className="flex items-start justify-between gap-4">
                <PageHeader title="Skills" description="Kelompok keahlian yang tampil di section Skills." />
                <button type="button" onClick={openCreate} className={primaryButtonClass}>
                    + Tambah kelompok
                </button>
            </div>

            {listError && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{listError}</p>}

            {loading ? (
                <p className="text-sm text-ink-500">Memuat skill…</p>
            ) : items.length === 0 ? (
                <EmptyState>Belum ada kelompok skill.</EmptyState>
            ) : (
                <div className="space-y-3">
                    {items.map((g) => (
                        <div key={g.id} className="rounded-2xl border border-ink-900/8 bg-white p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="font-semibold">{g.category}</h2>
                                        <span className="text-xs text-ink-500">urutan {g.sort_order}</span>
                                    </div>
                                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                                        {g.skills.map((s) => (
                                            <span key={s} className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink-700">
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                    <button type="button" onClick={() => openEdit(g)} className={secondaryButtonClass}>
                                        Edit
                                    </button>
                                    <button type="button" onClick={() => onDelete(g)} className={dangerButtonClass}>
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal open={modalOpen} title={editing ? `Edit kelompok — ${editing.category}` : 'Tambah kelompok skill'} onClose={() => setModalOpen(false)}>
                <form onSubmit={onSubmit} className="space-y-5">
                    <Field label="Kategori" htmlFor="skill-category" error={errors.category?.[0]}>
                        <input id="skill-category" className={inputClass} value={form.category} onChange={(e) => set('category', e.target.value)} />
                    </Field>

                    <Field
                        label="Skill"
                        htmlFor="skill-list"
                        hint="Pisahkan dengan koma. Contoh: React, TypeScript, Tailwind CSS"
                        error={errors.skills?.[0] ?? errors['skills.0']?.[0]}
                    >
                        <textarea id="skill-list" rows={3} className={inputClass} value={form.skills} onChange={(e) => set('skills', e.target.value)} />
                    </Field>

                    <Field label="Urutan" htmlFor="skill-order" error={errors.sort_order?.[0]}>
                        <input id="skill-order" type="number" min={0} className={inputClass} value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
                    </Field>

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
