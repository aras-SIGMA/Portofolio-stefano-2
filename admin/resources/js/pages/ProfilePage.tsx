import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, api } from '../lib/api';
import type { Profile } from '../lib/types';
import { Field, inputClass, primaryButtonClass } from '../components/ui';
import { PageHeader } from './Placeholder';
import { ImageInput } from '../components/ImageInput';

type FormState = {
    name: string;
    username: string;
    roles: string;
    tagline: string;
    location: string;
    status: string;
    about: string;
    email: string;
    github: string;
    linkedin: string;
    whatsapp: string;
    photo: string | null;
};

const emptyForm: FormState = {
    name: '',
    username: '',
    roles: '',
    tagline: '',
    location: '',
    status: '',
    about: '',
    email: '',
    github: '',
    linkedin: '',
    whatsapp: '',
    photo: null,
};

function toForm(p: Profile): FormState {
    return {
        name: p.name ?? '',
        username: p.username ?? '',
        roles: (p.roles ?? []).join(', '),
        tagline: p.tagline ?? '',
        location: p.location ?? '',
        status: p.status ?? '',
        about: (p.about ?? []).join('\n\n'),
        email: p.email ?? '',
        github: p.github ?? '',
        linkedin: p.linkedin ?? '',
        whatsapp: p.whatsapp ?? '',
        photo: p.photo,
    };
}

export function ProfilePage() {
    const [form, setForm] = useState<FormState>(emptyForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

    useEffect(() => {
        api<{ data: Profile }>('/api/admin/profile')
            .then((res) => setForm(toForm(res.data)))
            .catch((err) => setMessage({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal memuat profil.' }))
            .finally(() => setLoading(false));
    }, []);

    function set<K extends keyof FormState>(key: K, value: FormState[K]) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setSaving(true);
        setErrors({});
        setMessage(null);
        try {
            const payload = {
                ...form,
                username: form.username || null,
                tagline: form.tagline || null,
                location: form.location || null,
                status: form.status || null,
                email: form.email || null,
                github: form.github || null,
                linkedin: form.linkedin || null,
                whatsapp: form.whatsapp || null,
                roles: form.roles.split(',').map((r) => r.trim()).filter(Boolean),
                about: form.about.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
            };
            const res = await api<{ data: Profile }>('/api/admin/profile', { method: 'PUT', body: payload });
            setForm(toForm(res.data));
            setMessage({ kind: 'ok', text: 'Profil tersimpan.' });
        } catch (err) {
            if (err instanceof ApiError) setErrors(err.errors);
            setMessage({ kind: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan.' });
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <p className="text-sm text-ink-500">Memuat profil…</p>;

    return (
        <div className="max-w-3xl">
            <PageHeader title="Profil" description="Nama, role, lokasi, status, tentang, dan kontak." />

            <form onSubmit={onSubmit} className="space-y-6 rounded-2xl border border-ink-900/8 bg-white p-6">
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Nama" htmlFor="name" error={errors.name?.[0]}>
                        <input id="name" className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} />
                    </Field>
                    <Field label="Username" htmlFor="username" error={errors.username?.[0]}>
                        <input id="username" className={inputClass} value={form.username} onChange={(e) => set('username', e.target.value)} />
                    </Field>
                </div>

                <Field label="Role" htmlFor="roles" hint="Pisahkan dengan koma." error={errors.roles?.[0] ?? errors['roles.0']?.[0]}>
                    <input id="roles" className={inputClass} value={form.roles} onChange={(e) => set('roles', e.target.value)} />
                </Field>

                <Field label="Tagline" htmlFor="tagline" error={errors.tagline?.[0]}>
                    <textarea id="tagline" rows={2} className={inputClass} value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Lokasi" htmlFor="location" error={errors.location?.[0]}>
                        <input id="location" className={inputClass} value={form.location} onChange={(e) => set('location', e.target.value)} />
                    </Field>
                    <Field label="Status" htmlFor="status" error={errors.status?.[0]}>
                        <input id="status" className={inputClass} value={form.status} onChange={(e) => set('status', e.target.value)} />
                    </Field>
                </div>

                <Field label="Tentang (About)" htmlFor="about" hint="Pisahkan paragraf dengan baris kosong." error={errors.about?.[0] ?? errors['about.0']?.[0]}>
                    <textarea id="about" rows={7} className={inputClass} value={form.about} onChange={(e) => set('about', e.target.value)} />
                </Field>

                <ImageInput label="Foto profil" value={form.photo} onChange={(v) => set('photo', v)} />

                <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Email" htmlFor="email" error={errors.email?.[0]}>
                        <input id="email" type="email" className={inputClass} value={form.email} onChange={(e) => set('email', e.target.value)} />
                    </Field>
                    <Field label="GitHub URL" htmlFor="github" error={errors.github?.[0]}>
                        <input id="github" className={inputClass} value={form.github} onChange={(e) => set('github', e.target.value)} />
                    </Field>
                    <Field label="LinkedIn URL" htmlFor="linkedin" error={errors.linkedin?.[0]}>
                        <input id="linkedin" className={inputClass} value={form.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
                    </Field>
                    <Field label="WhatsApp URL" htmlFor="whatsapp" error={errors.whatsapp?.[0]}>
                        <input id="whatsapp" className={inputClass} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
                    </Field>
                </div>

                <div className="flex items-center gap-4 border-t border-ink-900/8 pt-5">
                    <button type="submit" disabled={saving} className={primaryButtonClass}>
                        {saving ? 'Menyimpan…' : 'Simpan profil'}
                    </button>
                    {message && (
                        <p role="status" className={message.kind === 'ok' ? 'text-sm text-emerald-700' : 'text-sm text-red-600'}>
                            {message.text}
                        </p>
                    )}
                </div>
            </form>
        </div>
    );
}
