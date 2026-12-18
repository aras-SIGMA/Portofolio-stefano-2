<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => Profile::query()->first()]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'username' => ['nullable', 'string', 'max:80'],
            'roles' => ['present', 'array', 'max:10'],
            'roles.*' => ['string', 'max:80'],
            'tagline' => ['nullable', 'string', 'max:500'],
            'location' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', 'string', 'max:160'],
            'about' => ['present', 'array', 'max:20'],
            'about.*' => ['string', 'max:2000'],
            'email' => ['nullable', 'email', 'max:160'],
            'github' => ['nullable', 'url:http,https', 'max:500'],
            'linkedin' => ['nullable', 'url:http,https', 'max:500'],
            'whatsapp' => ['nullable', 'url:http,https', 'max:500'],
            'photo' => ['nullable', 'string', 'max:500'],
        ]);

        $profile = Profile::query()->firstOrNew();
        $profile->fill($data)->save();

        return response()->json(['data' => $profile]);
    }
}
