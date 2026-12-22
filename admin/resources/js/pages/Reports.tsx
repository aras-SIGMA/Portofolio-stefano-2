import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { MonthlyReportDetail, MonthlyReportSummary } from '../lib/types';
import { EmptyState, inputClass, primaryButtonClass, secondaryButtonClass } from '../components/ui';
import { PageHeader } from './Placeholder';

const numberFormat = new Intl.NumberFormat('id-ID');

function previousMonth(): string {
    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function Reports() {
    const [reports, setReports] = useState<MonthlyReportSummary[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [detail, setDetail] = useState<MonthlyReportDetail | null>(null);
    const [month, setMonth] = useState(previousMonth);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [listError, setListError] = useState<string | null>(null);

    const loadList = useCallback(async () => {
        setListError(null);
        try {
            const response = await api<{ data: MonthlyReportSummary[] }>('/api/admin/reports');
            setReports(response.data);
            setSelectedId((current) =>
                current !== null && response.data.some((r) => r.id === current)
                    ? current
                    : (response.data[0]?.id ?? null),
            );
        } catch (error) {
            setListError(error instanceof Error ? error.message : 'Gagal memuat laporan');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadList();
    }, [loadList]);

    useEffect(() => {
        setDetail(null);
        if (selectedId === null) return;
        let cancelled = false;
        void api<{ data: MonthlyReportDetail }>(`/api/admin/reports/${selectedId}`)
            .then((response) => {
                if (!cancelled) setDetail(response.data);
            })
            .catch((error) => {
                if (!cancelled) {
                    setListError(error instanceof Error ? error.message : 'Gagal memuat isi laporan');
                }
            });
        return () => {
            cancelled = true;
        };
    }, [selectedId]);

    async function generate() {
        setGenerating(true);
        setListError(null);
        try {
            const response = await api<{ data: MonthlyReportDetail }>('/api/admin/reports/generate', {
                method: 'POST',
                body: month ? { month } : {},
            });
            await loadList();
            setSelectedId(response.data.id);
            setDetail(response.data);
        } catch (error) {
            setListError(error instanceof Error ? error.message : 'Gagal membuat laporan');
        } finally {
            setGenerating(false);
        }
    }

    return (
        <div>
            <PageHeader
                title="Laporan Bulanan"
                description="Ringkasan otomatis traffic, klik, fallback, dan error per bulan (Markdown + CSV)."
            />

            <div className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-ink-900/8 bg-white p-4">
                <div>
                    <label htmlFor="report-month" className="block text-xs font-medium text-ink-500">
                        Bulan laporan
                    </label>
                    <input
                        id="report-month"
                        type="month"
                        value={month}
                        max={`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`}
                        onChange={(e) => setMonth(e.target.value)}
                        className={`${inputClass} mt-1 w-44`}
                    />
                </div>
                <button
                    type="button"
                    onClick={() => void generate()}
                    disabled={generating || !month}
                    className={primaryButtonClass}
                >
                    {generating ? 'Membuat…' : 'Buat / perbarui laporan'}
                </button>
                <p className="text-xs text-ink-500">
                    Terjadwal otomatis tiap tanggal 1 pukul 01:00; pembuatan ulang menimpa laporan bulan yang sama.
                </p>
            </div>

            {listError && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {listError}
                </div>
            )}

            <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
                <aside className="rounded-xl border border-ink-900/8 bg-white p-4">
                    <h2 className="text-sm font-semibold">Daftar laporan</h2>
                    {loading ? (
                        <p className="mt-4 text-sm text-ink-500">Memuat…</p>
                    ) : reports.length === 0 ? (
                        <div className="mt-4">
                            <EmptyState>Belum ada laporan. Buat laporan pertama di atas.</EmptyState>
                        </div>
                    ) : (
                        <ul className="mt-3 space-y-1">
                            {reports.map((report) => (
                                <li key={report.id}>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedId(report.id)}
                                        className={`w-full rounded-lg px-3 py-2.5 text-left transition ${
                                            selectedId === report.id
                                                ? 'bg-brand-50 text-brand-700'
                                                : 'hover:bg-surface'
                                        }`}
                                    >
                                        <div className="text-sm font-medium">{report.month}</div>
                                        <div className="mt-0.5 text-xs text-ink-500">
                                            {numberFormat.format(report.stats.pageviews)} pageview ·{' '}
                                            {numberFormat.format(report.stats.clicks)} klik ·{' '}
                                            {report.stats.errors_in_month} error
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </aside>

                <section className="min-w-0 rounded-xl border border-ink-900/8 bg-white p-5">
                    {detail ? (
                        <>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-semibold">Laporan {detail.month}</h2>
                                    <p className="text-xs text-ink-500">
                                        Dibuat {new Date(detail.created_at).toLocaleString('id-ID')}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <a
                                        href={`/api/admin/reports/${detail.id}/download?format=md`}
                                        className={secondaryButtonClass}
                                    >
                                        Unduh .md
                                    </a>
                                    <a
                                        href={`/api/admin/reports/${detail.id}/download?format=csv`}
                                        className={secondaryButtonClass}
                                    >
                                        Unduh .csv
                                    </a>
                                </div>
                            </div>
                            <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap rounded-lg border border-ink-900/8 bg-surface/50 p-5 font-mono text-xs leading-relaxed">
                                {detail.markdown}
                            </pre>
                        </>
                    ) : (
                        <EmptyState>Pilih laporan untuk melihat isinya.</EmptyState>
                    )}
                </section>
            </div>
        </div>
    );
}
