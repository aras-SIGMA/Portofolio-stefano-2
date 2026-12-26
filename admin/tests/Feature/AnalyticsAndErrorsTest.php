<?php

namespace Tests\Feature;

use App\Models\AnalyticsEvent;
use App\Models\ErrorLog;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AnalyticsAndErrorsTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_endpoint_reports_ok_and_allows_cross_origin(): void
    {
        $response = $this->getJson('/api/health', ['Origin' => 'https://portfolio.example.com']);

        $response->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', '*')
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('database', 'ok')
            ->assertJsonStructure(['content' => ['profile', 'projects', 'copy_entries'], 'timestamp']);
    }

    public function test_track_validates_and_sanitizes_payload(): void
    {
        $this->postJson('/api/track', [
            'type' => 'click',
            'event' => 'project:Cleano',
            'path' => '/#projects',
            'referrer' => 'https://google.com/search?q=stefano&secret=1',
            'session_id' => 'abc-123_XYZ',
            'meta' => ['label' => 'Demo', 'bad<script>' => 'drop', 'count' => 2],
        ])->assertAccepted()->assertHeader('Access-Control-Allow-Origin', '*');

        $this->assertDatabaseCount('analytics_events', 1);
        $event = AnalyticsEvent::query()->firstOrFail();
        $this->assertSame('click', $event->type);
        $this->assertSame('project:Cleano', $event->event);
        $this->assertSame('google.com/search', $event->referrer);
        $this->assertNotSame('abc-123_XYZ', $event->session_id);
        $this->assertSame(['label' => 'Demo', 'count' => 2], $event->meta);

        $this->postJson('/api/track', [
            'type' => 'hack',
            'event' => 'javascript:alert(1)',
        ])->assertUnprocessable()->assertJsonValidationErrors(['type', 'event']);
    }

    public function test_cors_preflight_for_public_track_endpoint(): void
    {
        $this->withHeaders([
            'Origin' => 'https://portfolio.example.com',
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'content-type',
        ])->options('/api/track')
            ->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', '*')
            ->assertHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    }

    public function test_error_report_deduplicates_until_resolved(): void
    {
        $payload = [
            'source' => 'portfolio',
            'message' => 'Content API returned invalid payload',
            'path' => '/#home',
            'context' => ['status' => 502],
        ];

        $this->postJson('/api/errors', $payload)->assertAccepted();
        $this->postJson('/api/errors', $payload)->assertAccepted();

        $this->assertDatabaseCount('error_logs', 1);
        $error = ErrorLog::query()->firstOrFail();
        $this->assertSame(2, $error->occurrences);
        $this->assertSame(['status' => 502], $error->context);

        $this->postJson('/api/errors', ['message' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['message']);
    }

    public function test_admin_analytics_requires_auth_and_returns_summary(): void
    {
        $this->getJson('/api/admin/analytics')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create());

        DB::table('analytics_events')->insert([
            [
                'type' => 'pageview',
                'event' => 'pageview',
                'path' => '/#home',
                'referrer' => null,
                'session_id' => hash('sha256', 'visitor-a'),
                'meta' => null,
                'created_at' => now(),
            ],
            [
                'type' => 'click',
                'event' => 'project:Cleano',
                'path' => '/#projects',
                'referrer' => null,
                'session_id' => hash('sha256', 'visitor-a'),
                'meta' => null,
                'created_at' => now(),
            ],
            [
                'type' => 'fallback',
                'event' => 'github_repos',
                'path' => null,
                'referrer' => null,
                'session_id' => null,
                'meta' => null,
                'created_at' => now(),
            ],
        ]);

        $this->postJson('/api/errors', ['message' => 'Gagal memuat GitHub'])->assertAccepted();

        $response = $this->getJson('/api/admin/analytics?range=7')->assertOk();
        $response->assertJsonPath('data.totals.pageviews', 1)
            ->assertJsonPath('data.totals.clicks', 1)
            ->assertJsonPath('data.totals.fallbacks', 1)
            ->assertJsonPath('data.totals.visitors', 1)
            ->assertJsonPath('data.totals.open_errors', 1)
            ->assertJsonPath('data.topEvents.0.event', 'project:Cleano')
            ->assertJsonPath('data.fallbacks.0.event', 'github_repos')
            ->assertJsonPath('data.health.status', 'ok')
            ->assertJsonCount(7, 'data.daily');

        $errorId = $response->json('data.recentErrors.0.id');
        $this->postJson("/api/admin/errors/{$errorId}/resolve")
            ->assertOk()
            ->assertJsonPath('data.resolved_at', fn ($v) => is_string($v) && $v !== '');

        $this->getJson('/api/admin/analytics?range=7')
            ->assertOk()
            ->assertJsonPath('data.totals.open_errors', 0);
    }

    public function test_prune_command_respects_retention_setting(): void
    {
        $this->travelTo(now()->startOfSecond());

        Setting::query()->create(['key' => 'analytics_retention_days', 'value' => '30']);

        DB::table('analytics_events')->insert([
            [
                'type' => 'pageview', 'event' => 'pageview', 'path' => null,
                'referrer' => null, 'session_id' => null, 'meta' => null,
                'created_at' => now()->subDays(40),
            ],
            [
                'type' => 'pageview', 'event' => 'pageview', 'path' => null,
                'referrer' => null, 'session_id' => null, 'meta' => null,
                'created_at' => now()->subDays(5),
            ],
        ]);

        DB::table('error_logs')->insert([
            [
                'source' => 'portfolio',
                'message' => 'Error lama selesai',
                'path' => null,
                'context' => null,
                'occurrences' => 1,
                'resolved_at' => now()->subDays(40),
                'created_at' => now()->subDays(45),
                'updated_at' => now()->subDays(40),
            ],
            [
                'source' => 'portfolio',
                'message' => 'Error masih terbuka',
                'path' => null,
                'context' => null,
                'occurrences' => 1,
                'resolved_at' => null,
                'created_at' => now()->subDays(45),
                'updated_at' => now()->subDays(45),
            ],
        ]);

        $this->artisan('analytics:prune')->assertSuccessful();

        $this->assertDatabaseCount('analytics_events', 1);
        $this->assertDatabaseHas('analytics_events', ['created_at' => now()->subDays(5)->format('Y-m-d H:i:s')]);
        $this->assertDatabaseHas('error_logs', ['message' => 'Error masih terbuka']);
        $this->assertDatabaseMissing('error_logs', ['message' => 'Error lama selesai']);
    }
}
