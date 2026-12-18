<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SkillGroup;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SkillGroupController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => SkillGroup::query()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $group = SkillGroup::query()->create($this->validated($request));

        return response()->json(['data' => $group], 201);
    }

    public function update(Request $request, SkillGroup $skill): JsonResponse
    {
        $skill->update($this->validated($request));

        return response()->json(['data' => $skill]);
    }

    public function destroy(SkillGroup $skill): JsonResponse
    {
        $skill->delete();

        return response()->json(['ok' => true]);
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        return $request->validate([
            'category' => ['required', 'string', 'max:80'],
            'skills' => ['present', 'array', 'max:40'],
            'skills.*' => ['string', 'max:80'],
            'sort_order' => ['integer', 'min:0', 'max:9999'],
        ]);
    }
}
