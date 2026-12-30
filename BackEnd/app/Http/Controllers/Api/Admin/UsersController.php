<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UsersController extends Controller
{
    public function getAllUsers(): JsonResponse
    {
        $users = User::query()
            ->latest('created_at')
            ->get(['id', 'name', 'email', 'role', 'created_at', 'disabled_at', 'profile_image_path']);

        return response()->json(['data' => $users]);
    }

    public function getUserSummary(): JsonResponse
    {
        $summary = User::query()
            ->selectRaw('COUNT(*) AS total_users')
            ->selectRaw("COALESCE(SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END), 0) AS admins")
            ->selectRaw("COALESCE(SUM(CASE WHEN role = 'seller' THEN 1 ELSE 0 END), 0) AS sellers")
            ->selectRaw("COALESCE(SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END), 0) AS customers")
            ->first();

        return response()->json([
            'data' => [
                'total_users' => (int) $summary->total_users,
                'admins' => (int) $summary->admins,
                'sellers' => (int) $summary->sellers,
                'customers' => (int) $summary->customers,
            ],
        ]);
    }

    public function getUserDetails(User $user): JsonResponse
    {
        $user->load([
            'userCars.carVariant.carModel.brand',
            'orders' => fn ($query) => $query
                ->latest('created_at')
                ->limit(10)
                ->select(['id', 'user_id', 'order_number', 'grand_total', 'currency', 'status', 'created_at']),
        ]);

        return response()->json(['data' => $user]);
    }

    public function updateUser(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'disabled' => ['sometimes', 'boolean'],
            'role' => ['sometimes', Rule::in(['admin', 'seller', 'customer'])],
        ]);

        if ($user->is($request->user())) {
            abort_if(! empty($validated['disabled']) || ($validated['role'] ?? 'admin') !== 'admin', 422, 'You cannot disable or demote your own account.');
        }
        if (isset($validated['disabled'])) {
            $user->disabled_at = $validated['disabled'] ? now() : null;
        }
        if (array_key_exists('name', $validated)) {
            $user->name = $validated['name'];
        }

        if (array_key_exists('email', $validated)) {
            $user->email = $validated['email'];
        }

        if (array_key_exists('role', $validated)) {
            $user->role = $validated['role'];
        }

        $user->save();

        return response()->json([
            'message' => 'User updated successfully.',
            'data' => $user->only(['id', 'name', 'email', 'role', 'created_at', 'updated_at']),
        ]);
    }

    public function deleteUser(Request $request, User $user): JsonResponse
    {
        if ($request->user()->is($user)) {
            return response()->json([
                'message' => 'You cannot delete the account currently in use.',
            ], 403);
        }

        $user->delete();

        return response()->json([
            'message' => 'User deleted successfully.',
            'data' => ['id' => $user->id],
        ]);
    }
}
