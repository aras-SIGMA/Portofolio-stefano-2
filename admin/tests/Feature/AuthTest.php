<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function asSpa(): static
    {
        return $this->withHeaders([
            'Origin' => 'http://localhost:8000',
            'Referer' => 'http://localhost:8000/',
        ]);
    }

    public function test_guests_cannot_access_protected_endpoints(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();
    }

    public function test_admin_can_login_and_logout_with_session(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@local.test',
            'password' => Hash::make('secret-password'),
        ]);

        $this->asSpa()
            ->postJson('/api/login', ['email' => 'admin@local.test', 'password' => 'wrong'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->asSpa()
            ->postJson('/api/login', ['email' => 'admin@local.test', 'password' => 'secret-password'])
            ->assertOk()
            ->assertJsonPath('user.id', $user->id);

        $this->assertAuthenticatedAs($user);

        $this->asSpa()->getJson('/api/user')->assertOk()->assertJsonPath('user.email', 'admin@local.test');

        $this->asSpa()->postJson('/api/logout')->assertOk();
        $this->assertFalse(auth()->guard('web')->check());
    }

    public function test_protected_admin_routes_require_auth(): void
    {
        $this->getJson('/api/admin/profile')->assertUnauthorized();
    }
}
