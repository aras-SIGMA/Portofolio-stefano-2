<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AnalyticsEvent;
use App\Models\CopyEntry;
use App\Models\ErrorLog;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Setting;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['range' => ['sometimes', 'integer', 'in:7,30,90']]);
        $range = (int) ($data['range'] ?? 30);
        $today = CarbonImmutable::today();
        $from = $today->subDays($range - 1);

        $events = AnalyticsEvent::query()->where('created_at', '>=', $from);
        $totals = (clone $events)
            ->selectRaw("sum(case when type = 'pageview' then 1 else 0 end) as pageviews")
            ->selectRaw("sum(case when type = 'click' then 1 else 0 end) as clicks")
            ->selectRaw("sum(case when type = 'fallback' then 1 else 0 end) as fallbacks")
            ->selectRaw('count(distinct session_id) as visitors')
            ->first();

        $dailyRows = (clone $events)
            ->selectRaw('date(created_at) as day, type, count(*) as total')
            ->groupBy('day', 'type')
            ->get();

        $byDay = [];
        foreach ($dailyRows as $row) {
            $byDay[$row->day][$row->type] = (int) $row->total;
        }
        $daily = [];
        for ($i = 0; $i < $range; $i++) {
            $day = $from->addDays($i)->toDateString();
            $daily[] = [
                'date' => $day,
                'pageviews' => $byDay[$day]['pageview'] ?? 0,
                'clicks' => $byDay[$day]['click'] ?? 0,
                'fallbacks' => $byDay[$day]['fallback'] ?? 0,
            ];
        }

        $topEvents = (clone $events)
            ->where('type', 'click')
            ->select('event', DB::raw('count(*) as total'))
            ->groupBy('event')
            ->orderByDesc('total')
            ->limit(10)
            ->get()
            ->all();

        $topPaths = (clone $events)
            ->where('type', 'pageview')
            ->select('path', DB::raw('count(*) as total'))
            ->groupBy('path')
            ->orderByDesc('total')
            ->limit(8)
            ->get()
            ->all();

        $fallbacks = (clone $events)
            ->where('type', 'fallback')
            ->select('event', DB::raw('count(*) as total'))
            ->groupBy('event')
            ->orderByDesc('total')
            ->limit(8)
            ->get()
            ->all();

        $openErrors = ErrorLog::query()->whereNull('resolved_at')->count();
        $recentErrors = ErrorLog::query()
            ->orderByRaw('resolved_at is not null')
            ->orderByDesc('updated_at')
            ->limit(20)
            ->get();

        return response()->json([
            'data' => [
                'range' => $range,
                'totals' => [
                    'pageviews' => (int) ($totals->pageviews ?? 0),
                    'clicks' => (int) ($totals->clicks ?? 0),
                    'fallbacks' => (int) ($totals->fallbacks ?? 0),
                    'visitors' => (int) ($totals->visitors ?? 0),
                    'open_errors' => $openErrors,
                    'errors_in_range' => ErrorLog::query()->where('created_at', '>=', $from)->count(),
                ],
                'daily' => $daily,
                'topEvents' => $topEvents,
                'topPaths' => $topPaths,
                'fallbacks' => $fallbacks,
                'recentErrors' => $recentErrors,
                'health' => [
                    'status' => 'ok',
                    'database' => 'ok',
                    'content' => [
                        'profile' => Profile::query()->count(),
                        'projects' => Project::query()->count(),
                        'copy_entries' => CopyEntry::query()->count(),
                    ],
                    'retention_days' => (int) Setting::value('analytics_retention_days', '90'),
                ],
            ],
        ]);
    }
}
