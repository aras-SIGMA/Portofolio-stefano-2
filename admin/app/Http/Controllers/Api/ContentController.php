<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certification;
use App\Models\CopyEntry;
use App\Models\Profile;
use App\Models\Project;
use App\Models\SkillGroup;
use Illuminate\Http\JsonResponse;

class ContentController extends Controller
{
    /**
     * Konten publik untuk portofolio (dibaca saat runtime, tanpa rebuild).
     */
    public function index(): JsonResponse
    {
        $profile = Profile::query()->first();

        $copy = ['id' => [], 'en' => []];
        foreach (CopyEntry::query()->orderBy('id')->get() as $entry) {
            $copy['id'][$entry->key] = $entry->id_text;
            $copy['en'][$entry->key] = $entry->en_text;
        }

        return response()->json([
            'profile' => $profile?->toArray(),
            'projects' => Project::query()->orderBy('sort_order')->orderBy('id')->get()->toArray(),
            'skills' => SkillGroup::query()->orderBy('sort_order')->orderBy('id')->get()
                ->map(fn (SkillGroup $g) => ['category' => $g->category, 'skills' => $g->skills])
                ->all(),
            'certifications' => Certification::query()->orderBy('sort_order')->orderBy('id')->get()->toArray(),
            'copy' => $copy,
            'updatedAt' => now()->toIso8601String(),
        ])->header('Access-Control-Allow-Origin', '*')->header('Cache-Control', 'public, max-age=60');
    }
}
