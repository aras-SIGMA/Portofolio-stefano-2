import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { AnalyticsData, ErrorLog } from '../lib/types';
import { EmptyState, secondaryButtonClass } from '../components/ui';
import { PageHeader } from './Placeholder';

const numberFormat = new Intl.NumberFormat('id-ID');

function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
    return (
        <div className="rounded-xl border border-ink-900/8 bg-white p-5">
            <div className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</div>
            <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
                {numberFormat.format(value)}
            </div>
            {hint && <div className="mt-1 text-xs text-ink-500">{hint}</div>}
        </div>
    );
}

function ActivityBars({ daily }: { daily: AnalyticsData['daily'] }) {
    const peak = Math.max(1, ...daily.map((d) => d.pageviews + d.clicks));
    return (
        <div className="flex h-44 items-end gap-1" aria-label="Aktivitas harian">
            {daily.map((d) => {
                const pageHeight = Math.round((d.pageviews / peak) * 100);
                const clickHeight = Math.round((d.clicks / peak) * 100);
                return (
                    <div
                        key={d.date}
                        className="group flex h-full flex-1 flex-col justify-end gap-0.5"
                        title={`${d.date}: ${d.pageviews} pageview, ${d.clicks} klik, ${d.fallbacks} fallback`}
                    >
                        <div
                            className="w-full rounded-t-sm bg-brand-500"
                            style={{ height: `${pageHeight}%` }}
                        />
                        <div
                            className="w-full rounded-b-sm bg-brand-200"
                            style={{ height: `${clickHeight}%` }}
                        />
                    </div>
                );
            })}
        </div>
    );
}

function RankedList({
    title,
    rows,
    empty,
}: {
    title: string;
    rows: Array<{ label: string; total: number }>;
    empty: string;
}) {
    const peak = Math.max(1, ...rows.map((r) => r.total));
    return (
        <section className="rounded-xl border border-ink-900/8 bg-white p-5">
            <h2 className="text-sm font-semibold">{title}</h2>
            {rows.length === 0 ? (
                <p className="mt-4 text-sm text-ink-500">{empty}</p>
            ) : (
                <ul className="mt-4 space-y-3">
                    {rows.map((row) => (
                        <li key={row.label}>
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="truncate">{row.label}</span>
                                <span className="shrink-0 font-medium tabular-nums text-ink-500">
                                    {row.total}
                                </span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface">
                                <div
                                    className="h-full rounded-full bg-brand-500"
                                    style={{ width: `${Math.round((row.total / peak) * 100)}%` }}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function formatTime(value: string): string {
    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function Dashboard() {
    const [range, setRange] = useState<7 | 30 | 90>(30);
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState<string | null>(null);
    const [resolving, setResolving] = useState<number | null>(null);

    const load = useCallback(async (signal?: AbortSignal) => {
        setListError(null);
        try {
            const response = await api<{ data: AnalyticsData }>(
                `/api/admin/analytics?range=${range}`,
                { signal },
            );
            setData(response.data);
        } catch (error) {
            if (signal?.aborted) return;
            setListError(error instanceof Error ? error.message : 'Gagal memuat analitik');
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, [range]);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        void load(controller.signal);
        const timer = window.setInterval(() => void load(), 60_000);
        return () => {
            controller.abort();
            window.clearInterval(timer);
        };
    }, [load]);

    async function resolveError(error: ErrorLog) {
        setResolving(error.id);
        try {
            await api(`/api/admin/errors/${error.id}/resolve`, { method: 'POST' });
            await load();
        } catch (err) {
            setListError(err instanceof Error ? err.message : 'Gagal menandai error');
        } finally {
            setResolving(null);
        }
    }

    return (
        <div>
            <PageHeader
                title="Dashboard"
                description="Ringkasan traffic portofolio, klik, fallback, dan error terbaru."
            />

            <div className="mb-6 flex flex-wrap items-center gap-2">
                {([7, 30, 90] as const).map((days) => (
                    <button
                        key={days}
                        type="button"
                        onClick={() => setRange(days)}
                        className={
                            range === days
                                ? 'inline-flex items-center rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-white'
                                : secondaryButtonClass
                        }
                    >
                        {days} hari
                    </button>
                ))}
                <button
                    type="button"
                    onClick={() => void load()}
                    className={secondaryButtonClass}
                    disabled={loading}
                >
                    Muat ulang
                </button>
                {data && (
                    <span className="ml-auto inline-flex items-center gap-2 text-xs text-ink-500">
                        <span className="size-2 rounded-full bg-emerald-500" />
                        API {data.health.status} · {data.health.content.projects} project ·
                        retensi {data.health.retention_days} hari
                    </span>
                )}
            </div>

            {listError && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {listError}
                </div>
            )}

            {loading && !data ? (
                <div className="py-16 text-center text-sm text-ink-500">Memuat analitik…</div>
            ) : data ? (
                <div className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard label="Pageviews" value={data.totals.pageviews} hint={`${range} hari terakhir`} />
                        <StatCard label="Klik" value={data.totals.clicks} hint="Project & kontak" />
                        <StatCard label="Pengunjung unik" value={data.totals.visitors} hint="Sesi terenkripsi" />
                        <StatCard
                            label="Error terbuka"
                            value={data.totals.open_errors}
                            hint={`${data.totals.errors_in_range} error pada rentang ini`}
                        />
                    </div>

                    <section className="rounded-xl border border-ink-900/8 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold">Aktivitas harian</h2>
                            <div className="flex items-center gap-4 text-xs text-ink-500">
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 rounded-sm bg-brand-500" /> Pageview
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 rounded-sm bg-brand-200" /> Klik
                                </span>
                            </div>
                        </div>
                        <div className="mt-5">
                            <ActivityBars daily={data.daily} />
                        </div>
                        <div className="mt-2 flex justify-between text-[11px] text-ink-500">
                            <span>{data.daily[0]?.date}</span>
                            <span>{data.daily[data.daily.length - 1]?.date}</span>
                        </div>
                    </section>

                    <div className="grid gap-4 lg:grid-cols-3">
                        <RankedList
                            title="Klik teratas"
                            rows={data.topEvents.map((r) => ({ label: r.event, total: r.total }))}
                            empty="Belum ada klik tercatat."
                        />
                        <RankedList
                            title="Halaman teratas"
                            rows={data.topPaths.map((r) => ({ label: r.path || '/', total: r.total }))}
                            empty="Belum ada pageview tercatat."
                        />
                        <RankedList
                            title="Fallback aktif"
                            rows={data.fallbacks.map((r) => ({ label: r.event, total: r.total }))}
                            empty="Tidak ada fallback tercatat."
                        />
                    </div>

                    <section className="rounded-xl border border-ink-900/8 bg-white p-5">
                        <h2 className="text-sm font-semibold">Error terbaru</h2>
                        {data.recentErrors.length === 0 ? (
                            <div className="mt-4">
                                <EmptyState>Belum ada error yang dilaporkan.</EmptyState>
                            </div>
                        ) : (
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-ink-900/8 text-xs uppercase text-ink-500">
                                        <tr>
                                            <th className="py-2 pr-4 font-medium">Pesan</th>
                                            <th className="py-2 pr-4 font-medium">Sumber</th>
                                            <th className="py-2 pr-4 font-medium">Jumlah</th>
                                            <th className="py-2 pr-4 font-medium">Terakhir</th>
                                            <th className="py-2 font-medium">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-ink-900/6">
                                        {data.recentErrors.map((error) => (
                                            <tr key={error.id} className={error.resolved_at ? 'opacity-60' : ''}>
                                                <td className="max-w-md py-3 pr-4">
                                                    <div className="truncate font-medium" title={error.message}>
                                                        {error.message}
                                                    </div>
                                                    {error.path && (
                                                        <div className="text-xs text-ink-500">{error.path}</div>
                                                    )}
                                                </td>
                                                <td className="py-3 pr-4 text-xs text-ink-500">{error.source}</td>
                                                <td className="py-3 pr-4 tabular-nums">{error.occurrences}×</td>
                                                <td className="py-3 pr-4 text-xs text-ink-500">
                                                    {formatTime(error.updated_at)}
                                                </td>
                                                <td className="py-3">
                                                    {error.resolved_at ? (
                                                        <span className="text-xs text-emerald-600">Selesai</span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => void resolveError(error)}
                                                            disabled={resolving === error.id}
                                                            className="text-xs font-medium text-brand-600 hover:underline disabled:opacity-50"
                                                        >
                                                            Tandai selesai
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            ) : null}
        </div>
    );
}
