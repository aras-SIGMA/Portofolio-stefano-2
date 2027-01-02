<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProjectController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Project::query()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $project = Project::query()->create($this->validated($request));

        return response()->json(['data' => $project], 201);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $project->update($this->validated($request));

        return response()->json(['data' => $project]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $project->delete();

        return response()->json(['ok' => true]);
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'problem' => ['nullable', 'string', 'max:1000'],
            'solution' => ['nullable', 'string', 'max:1000'],
            'result' => ['nullable', 'string', 'max:1000'],
            'language' => ['nullable', 'string', 'max:80'],
            'demo' => ['nullable', 'url:http,https', 'max:500'],
            'download_url' => ['nullable', 'url:http,https', 'max:500'],
            'platform' => ['nullable', Rule::in(['web', 'android', 'desktop'])],
            'repo' => ['nullable', 'url:http,https', 'max:500'],
            'featured' => ['boolean'],
            'sort_order' => ['integer', 'min:0', 'max:9999'],
            'thumbnail' => ['nullable', 'string', 'max:500'],
        ]);
    }
}
