<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class WorkspaceMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_workspace_links_open_react_and_require_the_correct_role(): void
    {
        config(['app.frontend_url' => 'http://localhost:5173']);
        foreach (['admin', 'seller'] as $role) {
            $user = User::factory()->create(['role' => $role]);
            $this->actingAs($user);
            $paths = ['dashboard', 'products', 'orders', 'profile', 'settings'];
            $extra = $role === 'admin' ? ['catalog', 'users', 'sellers'] : ['store-settings', 'orders/42'];
            foreach (array_merge($paths, $extra) as $path) {
                $url = "/$role/$path";
                $target = match ($url) {
                    '/admin/catalog' => '/admin/brands',
                    '/seller/dashboard' => '/seller/overview',
                    default => $url,
                };
                $this->get($url)->assertRedirect('http://localhost:5173'.$target);
            }
            $other = $role === 'admin' ? 'seller' : 'admin';
            $this->getJson("/api/$other/dashboard")->assertForbidden();
        }
    }

    public function test_password_change_checks_current_password(): void
    {
        $user = User::factory()->create(['role' => 'seller', 'password' => Hash::make('original-test-password')]);
        $fields = ['current_password' => 'wrong', 'password' => 'Test-pass-854!', 'password_confirmation' => 'Test-pass-854!'];
        $this->actingAs($user)->putJson('/api/profile/password', $fields)->assertUnprocessable();
        $fields['current_password'] = 'original-test-password';
        $this->putJson('/api/profile/password', $fields)->assertNoContent();
        $this->assertTrue(Hash::check($fields['password'], $user->fresh()->password));
    }
}
