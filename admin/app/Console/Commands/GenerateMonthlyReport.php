<?php

namespace App\Console\Commands;

use App\Models\AnalyticsEvent;
use App\Models\ErrorLog;
use App\Models\MonthlyReport;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class GenerateMonthlyReport extends Command
{
    protected $signature = 'reports:monthly {month? : Bulan target YYYY-MM (default: bulan sebelumnya)}';

    protected $description = 'Buat laporan bulanan portofolio dalam format Markdown dan CSV';

    private const MONTHS_ID = [
        1 => 'Januari', 2 => 'Februari', 3 => 'Maret', 4 => 'April',
        5 => 'Mei', 6 => 'Juni', 7 => 'Juli', 8 => 'Agustus',
        9 => 'September', 10 => 'Oktober', 11 => 'November', 12 => 'Desember',
    ];

    public function handle(): int
    {
        $arg = $this->argument('month');
        if ($arg !== null && !preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', (string) $arg)) {
            $this->error('Format bulan harus YYYY-MM, misalnya 2026-11.');

            return self::FAILURE;
        }

        $month = (string) ($arg ?? now()->subMonthNoOverflow()->format('Y-m'));
        $start = CarbonImmutable::createFromFormat('Y-m', $month)->startOfMonth();
        $end = $start->addMonth();
        $lastDay = $end->subDay();

        $events = AnalyticsEvent::query()->whereBetween('created_at', [$start, $end]);
        $totals = (clone $events)
            ->selectRaw("sum(case when type = 'pageview' then 1 else 0 end) as pageviews")
            ->selectRaw("sum(case when type = 'click' then 1 else 0 end) as clicks")
            ->selectRaw("sum(case when type = 'fallback' then 1 else 0 end) as fallbacks")
            ->selectRaw('count(distinct session_id) as visitors')
            ->first();

        $byDay = [];
        foreach ((clone $events)->selectRaw('date(created_at) as day, type, count(*) as total')
            ->groupBy('day', 'type')->get() as $row) {
            $byDay[$row->day][$row->type] = (int) $row->total;
        }

        $daily = [];
        $peakDay = null;
        $peakPageviews = -1;
        $activeDays = 0;
        for ($day = $start; $day->lessThan($end); $day = $day->addDay()) {
            $date = $day->toDateString();
            $pageviews = $byDay[$date]['pageview'] ?? 0;
            $clicks = $byDay[$date]['click'] ?? 0;
            $fallbacks = $byDay[$date]['fallback'] ?? 0;
            $daily[] = compact('date', 'pageviews', 'clicks', 'fallbacks');
            if ($pageviews + $clicks > 0) $activeDays++;
            if ($pageviews > $peakPageviews) {
                $peakPageviews = $pageviews;
                $peakDay = $date;
            }
        }

        $topEvents = (clone $events)->where('type', 'click')
            ->select('event', DB::raw('count(*) as total'))
            ->groupBy('event')->orderByDesc('total')->limit(10)->get()->all();
        $topPaths = (clone $events)->where('type', 'pageview')
            ->select('path', DB::raw('count(*) as total'))
            ->groupBy('path')->orderByDesc('total')->limit(8)->get()->all();
        $fallbacks = (clone $events)->where('type', 'fallback')
            ->select('event', DB::raw('count(*) as total'))
            ->groupBy('event')->orderByDesc('total')->get()->all();

        $errors = ErrorLog::query()->whereBetween('created_at', [$start, $end]);
        $errorsInMonth = (clone $errors)->count();
        $topErrors = (clone $errors)
            ->select('message', 'source', DB::raw('sum(occurrences) as total'))
            ->groupBy('message', 'source')->orderByDesc('total')->limit(10)->get()->all();
        $openErrors = ErrorLog::query()->whereNull('resolved_at')->count();

        $stats = [
            'pageviews' => (int) ($totals->pageviews ?? 0),
            'clicks' => (int) ($totals->clicks ?? 0),
            'fallbacks' => (int) ($totals->fallbacks ?? 0),
            'visitors' => (int) ($totals->visitors ?? 0),
            'active_days' => $activeDays,
            'peak_day' => $peakPageviews > 0 ? $peakDay : null,
            'peak_pageviews' => max(0, $peakPageviews),
            'errors_in_month' => $errorsInMonth,
            'open_errors' => $openErrors,
            'top_events' => $topEvents,
        ];

        $markdown = $this->renderMarkdown($month, $lastDay, $stats, $topEvents, $topPaths, $fallbacks, $topErrors);
        $csv = $this->renderCsv($daily);

        $report = MonthlyReport::query()->updateOrCreate(
            ['month' => $month],
            ['markdown' => $markdown, 'csv' => $csv, 'stats' => $stats],
        );

        $this->info("Laporan {$report->month} dibuat ({$stats['pageviews']} pageview, {$stats['clicks']} klik, {$stats['errors_in_month']} error).");

        return self::SUCCESS;
    }

    private function renderMarkdown(
        string $month,
        CarbonImmutable $lastDay,
        array $stats,
        array $topEvents,
        array $topPaths,
        array $fallbacks,
        array $topErrors,
    ): string {
        [$year, $monthNumber] = explode('-', $month);
        $label = self::MONTHS_ID[(int) $monthNumber] . ' ' . $year;
        $lines = [
            "# Laporan Bulanan Portofolio — {$label}",
            '',
            "Periode: 01 {$label} – {$lastDay->day} {$label} · Dibuat: " . now()->format('Y-m-d H:i') . ' UTC',
            '',
            '## Ringkasan',
            '',
            '| Metrik | Jumlah |',
            '| --- | ---: |',
            "| Pageviews | {$stats['pageviews']} |",
            "| Klik | {$stats['clicks']} |",
            "| Pengunjung unik | {$stats['visitors']} |",
            "| Hari aktif | {$stats['active_days']} |",
            "| Fallback | {$stats['fallbacks']} |",
            "| Error pada bulan ini | {$stats['errors_in_month']} |",
            "| Error masih terbuka | {$stats['open_errors']} |",
            '',
        ];

        if ($stats['peak_day']) {
            $lines[] = "Hari tersibuk: {$stats['peak_day']} ({$stats['peak_pageviews']} pageview).";
            $lines[] = '';
        }

        $lines = array_merge($lines, ['## Klik teratas', ''], $this->markdownTable(['Klik', 'Jumlah'], $topEvents, 'event', 'total'), ['']);
        $lines = array_merge($lines, ['## Halaman teratas', ''], $this->markdownTable(['Halaman', 'Jumlah'], $topPaths, 'path', 'total'), ['']);
        $lines = array_merge($lines, ['## Fallback', ''], $this->markdownTable(['Sumber', 'Jumlah'], $fallbacks, 'event', 'total'), ['']);
        $lines = array_merge($lines, ['## Error teratas', ''], $this->markdownTable(['Pesan', 'Sumber', 'Jumlah'], $topErrors, 'message', 'source', 'total'), ['']);
        $lines[] = 'Rincian harian tersedia di berkas CSV pada laporan ini.';

        return implode("\n", $lines) . "\n";
    }

    private function renderCsv(array $daily): string
    {
        $lines = ['tanggal,pageview,klik,fallback'];
        foreach ($daily as $row) {
            $lines[] = implode(',', [
                $row['date'],
                $row['pageviews'],
                $row['clicks'],
                $row['fallbacks'],
            ]);
        }

        return implode("\n", $lines) . "\n";
    }

    private function markdownTable(array $headers, array $rows, string ...$keys): array
    {
        if ($rows === []) return ['_Tidak ada data._'];

        $lines = [
            '| ' . implode(' | ', $headers) . ' |',
            '| ' . implode(' | ', array_fill(0, count($headers), '---')) . ' |',
        ];
        foreach ($rows as $row) {
            $cells = array_map(function (string $key) use ($row) {
                $value = is_array($row) ? ($row[$key] ?? '-') : ($row->$key ?? '-');

                return str_replace('|', '\\|', (string) $value);
            }, $keys);
            $lines[] = '| ' . implode(' | ', $cells) . ' |';
        }

        return $lines;
    }
}
