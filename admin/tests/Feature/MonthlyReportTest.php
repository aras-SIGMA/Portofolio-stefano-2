<?php

namespace Tests\Feature;

use App\Models\MonthlyReport;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MonthlyReportTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo(Carbon::parse('2026-12-22 12:00:00'));
    }

    public function test_command_generates_report_for_previous_month_and_is_idempotent(): void
    {
        $nov = Carbon::parse('2026-11-10 10:00:00');
        $dec = Carbon::parse('2026-12-10 10:00:00');

        DB::table('analytics_events')->insert([
            [
                'type' => 'pageview', 'event' => 'pageview', 'path' => '/#home',
                'referrer' => null, 'session_id' => hash('sha256', 'a'), 'meta' => null,
                'created_at' => $nov,
            ],
            [
                'type' => 'click', 'event' => 'project:Cleano', 'path' => '/#projects',
                'referrer' => null, 'session_id' => hash('sha256', 'a'), 'meta' => null,
                'created_at' => $nov,
            ],
            [
                'type' => 'fallback', 'event' => 'github_repos', 'path' => null,
                'referrer' => null, 'session_id' => null, 'meta' => null,
                'created_at' => $nov,
            ],
            [
                'type' => 'pageview', 'event' => 'pageview', 'path' => '/#home',
                'referrer' => null, 'session_id' => hash('sha256', 'b'), 'meta' => null,
                'created_at' => $dec,
            ],
        ]);

        DB::table('error_logs')->insert([
            'source' => 'portfolio', 'message' => 'API timeout', 'path' => null,
            'context' => null, 'occurrences' => 3, 'resolved_at' => null,
            'created_at' => $nov, 'updated_at' => $nov,
        ]);

        $this->artisan('reports:monthly')->assertSuccessful();
        $this->artisan('reports:monthly')->assertSuccessful();

        $this->assertDatabaseCount('monthly_reports', 1);
        $report = MonthlyReport::query()->firstOrFail();
        $this->assertSame('2026-11', $report->month);
        $this->assertSame(1, $report->stats['pageviews']);
        $this->assertSame(1, $report->stats['clicks']);
        $this->assertSame(1, $report->stats['fallbacks']);
        $this->assertSame(1, $report->stats['visitors']);
        $this->assertSame(1, $report->stats['errors_in_month']);
        $this->assertStringContainsString('Laporan Bulanan Portofolio — November 2026', $report->markdown);
        $this->assertStringContainsString('project:Cleano', $report->markdown);
        $this->assertStringContainsString('API timeout', $report->markdown);
        $this->assertStringStartsWith("tanggal,pageview,klik,fallback\n", $report->csv);
        $this->assertSame(30, substr_count($report->csv, "\n") - 1);
        $this->assertStringContainsString('2026-11-10,1,1,1', $report->csv);
        $this->assertStringNotContainsString('2026-12-10', $report->csv);
    }

    public function test_command_rejects_invalid_month_format(): void
    {
        $this->artisan('reports:monthly', ['month' => 'November 2026'])->assertFailed();
    }

    public function test_admin_can_generate_list_view_and_download_reports(): void
    {
        $this->getJson('/api/admin/reports')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/admin/reports/generate', ['month' => '2027-01'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['month']);
        $this->postJson('/api/admin/reports/generate', ['month' => '2026-13'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['month']);

        $generated = $this->postJson('/api/admin/reports/generate', ['month' => '2026-11'])
            ->assertCreated()
            ->assertJsonPath('data.month', '2026-11');
        $id = $generated->json('data.id');

        $this->getJson('/api/admin/reports')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/admin/reports/{$id}")
            ->assertOk()
            ->assertJsonStructure(['data' => ['month', 'markdown', 'csv', 'stats']]);

        $this->get("/api/admin/reports/{$id}/download?format=md")
            ->assertOk()
            ->assertHeader('Content-Type', 'text/markdown; charset=UTF-8')
            ->assertSee('Laporan Bulanan Portofolio');

        $this->get("/api/admin/reports/{$id}/download?format=csv")
            ->assertOk()
            ->assertHeader('Content-Type', 'text/csv; charset=UTF-8')
            ->assertSee('tanggal,pageview,klik,fallback');
    }

    public function test_scheduler_registers_monthly_report(): void
    {
        $this->artisan('schedule:list')->expectsOutputToContain('php artisan reports:monthly')
            ->expectsOutputToContain('php artisan analytics:prune')
            ->assertSuccessful();
    }
}
