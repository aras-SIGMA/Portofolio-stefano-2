<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Certification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CertificationController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Certification::query()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $cert = Certification::query()->create($this->validated($request));

        return response()->json(['data' => $cert], 201);
    }

    public function update(Request $request, Certification $certification): JsonResponse
    {
        $certification->update($this->validated($request));

        return response()->json(['data' => $certification]);
    }

    public function destroy(Certification $certification): JsonResponse
    {
        $certification->delete();

        return response()->json(['ok' => true]);
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'issuer' => ['nullable', 'string', 'max:120'],
            'year' => ['nullable', 'string', 'max:12'],
            'category' => ['nullable', 'string', 'max:80'],
            'link' => ['nullable', 'url:http,https', 'max:500'],
            'image' => ['nullable', 'string', 'max:500'],
            'sort_order' => ['integer', 'min:0', 'max:9999'],
        ]);
    }
}
