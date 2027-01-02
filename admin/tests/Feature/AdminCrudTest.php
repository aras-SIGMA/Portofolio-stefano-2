<?php

namespace Tests\Feature;

use App\Models\CopyEntry;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
        Sanctum::actingAs(User::factory()->create());
    }

    public function test_profile_can_be_read_and_updated(): void
    {
        $this->getJson('/api/admin/profile')->assertOk()->assertJsonPath('data.name', 'Stefano');

        $this->putJson('/api/admin/profile', [
            'name' => 'Stefano Hari',
            'username' => 'aras-SIGMA',
            'roles' => ['Frontend Developer'],
            'about' => ['Paragraf satu.'],
            'email' => 'stefano@example.com',
            'github' => 'https://github.com/aras-SIGMA',
        ])->assertOk()->assertJsonPath('data.name', 'Stefano Hari');

        $this->assertDatabaseHas('profiles', ['name' => 'Stefano Hari']);

        $this->putJson('/api/admin/profile', [
            'name' => '',
            'roles' => ['ok'],
            'about' => [],
            'github' => 'javascript:alert(1)',
        ])->assertUnprocessable()->assertJsonValidationErrors(['name', 'github']);
    }

    public function test_project_crud_and_validation(): void
    {
        $payload = [
            'name' => 'Project Baru',
            'description' => 'Deskripsi singkat.',
            'problem' => 'Masalah yang diatasi.',
            'solution' => 'Apa yang dibangun.',
            'result' => 'Hasil yang dicapai.',
            'language' => 'TypeScript',
            'demo' => 'https://example.com',
            'download_url' => 'https://example.com/app.apk',
            'platform' => 'android',
            'repo' => 'https://github.com/aras-SIGMA/baru',
            'thumbnail' => '/uploads/cleano.webp',
            'featured' => true,
            'sort_order' => 5,
        ];

        $id = $this->postJson('/api/admin/projects', $payload)
            ->assertCreated()
            ->assertJsonPath('data.name', 'Project Baru')
            ->assertJsonPath('data.problem', 'Masalah yang diatasi.')
            ->assertJsonPath('data.solution', 'Apa yang dibangun.')
            ->assertJsonPath('data.result', 'Hasil yang dicapai.')
            ->assertJsonPath('data.thumbnail', '/uploads/cleano.webp')
            ->json('data.id');

        $this->assertDatabaseCount('projects', 10);

        $this->putJson("/api/admin/projects/{$id}", [...$payload, 'name' => 'Project Edit'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Project Edit');

        $this->deleteJson("/api/admin/projects/{$id}")->assertOk();
        $this->assertDatabaseMissing('projects', ['id' => $id]);

        $this->postJson('/api/admin/projects', [
            'name' => '',
            'demo' => 'ftp://evil.test',
            'download_url' => 'javascript:alert(1)',
            'platform' => 'ios',
            'problem' => str_repeat('a', 1001),
            'repo' => 'javascript:alert(1)',
        ])->assertUnprocessable()->assertJsonValidationErrors(['name', 'demo', 'download_url', 'platform', 'problem', 'repo']);
    }

    public function test_skill_groups_and_certifications_crud(): void
    {
        $id = $this->postJson('/api/admin/skills', [
            'category' => 'DevOps',
            'skills' => ['Docker', 'CI/CD'],
            'sort_order' => 9,
        ])->assertCreated()->json('data.id');

        $this->putJson("/api/admin/skills/{$id}", [
            'category' => 'DevOps & Cloud',
            'skills' => ['Docker'],
            'sort_order' => 9,
        ])->assertOk()->assertJsonPath('data.category', 'DevOps & Cloud');

        $this->deleteJson("/api/admin/skills/{$id}")->assertOk();

        $cid = $this->postJson('/api/admin/certifications', [
            'title' => 'Sertifikat Baru',
            'issuer' => 'Dicoding',
            'year' => '2026',
            'category' => 'Data & AI',
            'link' => 'https://dicoding.com/certificates/ABC',
            'image' => 'uploads/contoh.webp',
            'sort_order' => 11,
        ])->assertCreated()->json('data.id');

        $this->putJson("/api/admin/certifications/{$cid}", [
            'title' => 'Sertifikat Edit',
            'link' => 'https://dicoding.com/certificates/XYZ',
        ])->assertOk()->assertJsonPath('data.title', 'Sertifikat Edit');

        $this->deleteJson("/api/admin/certifications/{$cid}")->assertOk();

        $this->postJson('/api/admin/skills', ['category' => 'X', 'skills' => ['']])
            ->assertUnprocessable()->assertJsonValidationErrors(['skills.0']);
    }

    public function test_copy_entries_can_be_updated(): void
    {
        $entry = CopyEntry::query()->where('key', 'hero.badge')->firstOrFail();

        $this->getJson('/api/admin/copy')->assertOk()->assertJsonCount(77, 'data');

        $this->putJson("/api/admin/copy/{$entry->id}", [
            'id_text' => 'Terbuka untuk Magang',
            'en_text' => 'Open to Internship',
        ])->assertOk()->assertJsonPath('data.id_text', 'Terbuka untuk Magang');

        $this->putJson("/api/admin/copy/{$entry->id}", ['id_text' => ''])
            ->assertUnprocessable()->assertJsonValidationErrors(['id_text']);
    }

    public function test_upload_accepts_image_and_serves_it(): void
    {
        Storage::fake('public');

        $response = $this->postJson('/api/admin/uploads', [
            'file' => UploadedFile::fake()->image('foto.png', 200, 200),
        ])->assertCreated();

        $path = $response->json('data.path');
        Storage::disk('public')->assertExists($path);

        $this->get('/uploads/'.basename($path))->assertOk();

        $this->postJson('/api/admin/uploads', [
            'file' => UploadedFile::fake()->create('shell.php', 10, 'application/x-php'),
        ])->assertUnprocessable()->assertJsonValidationErrors('file');

        $this->get('/uploads/..%2F..%2F.env')->assertNotFound();
    }

    public function test_guests_cannot_mutate_admin_resources(): void
    {
        auth()->forgetGuards();

        // Tanpa header stateful Sanctum, request dianggap guest.
        $this->withHeader('Authorization', '')->deleteJson('/api/admin/projects/'.Project::query()->value('id'))
            ->assertUnauthorized();
    }
}
