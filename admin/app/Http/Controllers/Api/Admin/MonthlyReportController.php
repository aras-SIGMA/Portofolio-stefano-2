<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\MonthlyReport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Validator;

class MonthlyReportController extends Controller
{
    public function index(): JsonResponse
    {
        $reports = MonthlyReport::query()
            ->select(['id', 'month', 'stats', 'created_at'])
            ->orderByDesc('month')
            ->get();

        return response()->json(['data' => $reports]);
    }

    public function show(MonthlyReport $report): JsonResponse
    {
        return response()->json(['data' => $report]);
    }

    public function download(MonthlyReport $report, Request $request): Response
    {
        $data = $request->validate(['format' => ['sometimes', 'in:md,csv']]);
        $format = $data['format'] ?? 'md';

        if ($format === 'csv') {
            // BOM agar Excel membaca UTF-8 dengan benar.
            $content = "\xEF\xBB\xBF" . $report->csv;

            return response($content, 200, [
                'Content-Type' => 'text/csv; charset=UTF-8',
                'Content-Disposition' => "attachment; filename=\"laporan-{$report->month}.csv\"",
            ]);
        }

        return response($report->markdown, 200, [
            'Content-Type' => 'text/markdown; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"laporan-{$report->month}.md\"",
        ]);
    }

    public function generate(Request $request): JsonResponse
    {
        $data = $request->validate(['month' => ['nullable', 'string', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/']]);
        $month = $data['month'] ?? null;

        if ($month !== null) {
            Validator::make(
                ['month' => $month],
                ['month' => ['before_or_equal:' . now()->format('Y-m')]],
            )->validate();
        }

        $parameters = $month !== null ? ['month' => $month] : [];
        Artisan::call('reports:monthly', $parameters);

        $target = $month ?? now()->subMonthNoOverflow()->format('Y-m');
        $report = MonthlyReport::query()->where('month', $target)->firstOrFail();

        return response()->json(['data' => $report], 201);
    }
}
