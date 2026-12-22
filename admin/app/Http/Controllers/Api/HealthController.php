<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CopyEntry;
use App\Models\Profile;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Throwable;

class HealthController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $payload = [
                'status' => 'ok',
                'database' => 'ok',
                'content' => [
                    'profile' => Profile::query()->count(),
                    'projects' => Project::query()->count(),
                    'copy_entries' => CopyEntry::query()->count(),
                ],
                'timestamp' => now()->toIso8601String(),
            ];

            return response()->json($payload)
                ->header('Access-Control-Allow-Origin', '*')
                ->header('Cache-Control', 'no-store');
        } catch (Throwable) {
            return response()->json([
                'status' => 'degraded',
                'database' => 'error',
                'timestamp' => now()->toIso8601String(),
            ], 503)->header('Access-Control-Allow-Origin', '*')->header('Cache-Control', 'no-store');
        }
    }
}
