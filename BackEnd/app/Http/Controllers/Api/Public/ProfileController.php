<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;
use OpenApi\Attributes as OA;
use OpenApi\Spec\Operation\Get;

class ProfileController extends Controller
{
    #[OA\Get(
        path: '/api/profile',
        operationId: 'getAuthenticatedProfile',
        summary: 'Get the signed-in account profile',
        tags: ['Profile'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Authenticated account profile returned', content: new OA\JsonContent(ref: '#/components/schemas/ProfileResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
        ]
    )]
    public function show(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->profileData($request)]);
    }

    #[OA\Put(
        path: '/api/profile',
        operationId: 'updateAuthenticatedProfile',
        summary: 'Update the signed-in account profile',
        description: 'Only name, email, and phone are editable. The role is read-only. Upload a profile image with POST /api/profile/image.',
        tags: ['Profile'],
        security: [['sanctum' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/ProfileUpdateRequest')),
        responses: [
            new OA\Response(response: 200, description: 'Authenticated account profile updated', content: new OA\JsonContent(ref: '#/components/schemas/ProfileUpdatedResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 422, description: 'Validation failed', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->getKey()),
            ],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
        ]);

        $user->fill($validated)->save();

        return response()->json([
            'data' => $this->profileData($request),
            'message' => 'Profile updated successfully.',
        ]);
    }

    #[OA\Post(
        path: '/api/profile/image',
        operationId: 'updateAuthenticatedProfileImage',
        summary: 'Upload a profile image for the signed-in account',
        tags: ['Profile'],
        security: [['sanctum' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\MediaType(mediaType: 'multipart/form-data', schema: new OA\Schema(
            type: 'object',
            required: ['profile_image'],
            properties: [new OA\Property(property: 'profile_image', type: 'string', format: 'binary')]
        ))),
        responses: [
            new OA\Response(response: 200, description: 'Profile image uploaded', content: new OA\JsonContent(ref: '#/components/schemas/ProfileUpdatedResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 422, description: 'Image validation failed', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function updateImage(Request $request): JsonResponse
    {
        $request->validate([
            'profile_image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:4096'],
        ]);

        $user = $request->user();
        $file = $request->file('profile_image');
        $previousPath = $user->profile_image_path;
        $extension = $file->guessExtension() ?: $file->extension();
        $path = $file->storeAs('users/profiles', Str::uuid().'.'.$extension, 'public');

        $user->profile_image_path = $path;
        $user->save();

        if ($previousPath && $previousPath !== $path) {
            Storage::disk('public')->delete($previousPath);
        }

        return response()->json([
            'data' => $this->profileData($request),
            'message' => 'Profile image updated successfully.',
        ]);
    }

    /** @return array{id: int, name: string, email: string, phone: ?string, profile_image_url: ?string, role: string} */
    private function profileData(Request $request): array
    {
        $user = $request->user();

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'profile_image_url' => $user->profile_image_path
                ? Storage::disk('public')->url($user->profile_image_path)
                : null,
            'role' => $user->role,
        ];
    }
    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password:web'],
            'password' => ['required', 'confirmed', \Illuminate\Validation\Rules\Password::defaults()],
        ]);

        $request->user()->update(['password' => $validated['password']]);

        return response()->noContent();
    }
}
