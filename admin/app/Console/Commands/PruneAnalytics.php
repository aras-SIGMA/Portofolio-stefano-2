<?php

namespace App\Console\Commands;

use App\Models\AnalyticsEvent;
use App\Models\ErrorLog;
use App\Models\Setting;
use Illuminate\Console\Command;

class PruneAnalytics extends Command
{
    protected $signature = 'analytics:prune';

    protected $description = 'Hapus event analitik lama sesuai retensi dan error yang sudah selesai';

    public function handle(): int
    {
        $days = max(7, (int) Setting::value('analytics_retention_days', '90'));
        $cutoff = now()->subDays($days);
        $events = AnalyticsEvent::query()->where('created_at', '<', $cutoff)->delete();
        $errors = ErrorLog::query()
            ->whereNotNull('resolved_at')
            ->where('updated_at', '<', now()->subDays(30))
            ->delete();

        $this->info("Dihapus: {$events} event (retensi {$days} hari), {$errors} error selesai (retensi 30 hari).");

        return self::SUCCESS;
    }
}
