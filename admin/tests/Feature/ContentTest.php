<?php

namespace Tests\Feature;

use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_seed_is_idempotent_and_complete(): void
    {
        $this->seed(ContentSeeder::class);
        $this->seed(ContentSeeder::class);

        $this->assertDatabaseCount('profiles', 1);
        $this->assertDatabaseCount('projects', 9);
        $this->assertDatabaseCount('skill_groups', 4);
        $this->assertDatabaseCount('certifications', 11);
        $this->assertDatabaseCount('copy_entries', 77);
    }

    public function test_public_content_endpoint_returns_portfolio_shape(): void
    {
        $this->seed(ContentSeeder::class);

        $response = $this->getJson('/api/content')->assertOk();

        $response
            ->assertJsonPath('profile.name', 'Stefano')
            ->assertJsonPath('profile.about.0', fn ($v) => is_string($v) && $v !== '')
            ->assertJsonCount(9, 'projects')
            ->assertJsonPath('projects.0.platform', 'android')
            ->assertJsonPath('projects.0.thumbnail', '/uploads/cleano.webp')
            ->assertJsonPath('projects.0.problem', fn ($v) => is_string($v) && $v !== '')
            ->assertJsonPath('projects.0.solution', fn ($v) => is_string($v) && $v !== '')
            ->assertJsonPath('projects.0.result', fn ($v) => is_string($v) && $v !== '')
            ->assertJsonPath('projects.5.name', 'Dompet Rumah')
            ->assertJsonPath('projects.6.name', 'Reamy')
            ->assertJsonCount(4, 'skills')
            ->assertJsonPath('skills.0.category', 'Frontend')
            ->assertJsonCount(11, 'certifications')
            ->assertJsonStructure([
                'profile',
                'projects' => [['description', 'problem', 'solution', 'result', 'demo', 'download_url', 'platform', 'thumbnail']],
                'skills',
                'certifications',
                'copy' => ['id', 'en'],
                'updatedAt',
            ]);

        $copy = $response->json('copy');
        $this->assertSame('Terbuka untuk Bekerja', $copy['id']['hero.badge']);
        $this->assertSame('Open to Work', $copy['en']['hero.badge']);
    }

    public function test_admin_spa_fallback_serves_html(): void
    {
        $this->get('/projects')->assertOk()->assertSee('<div id="app"></div>', false);
    }
}
