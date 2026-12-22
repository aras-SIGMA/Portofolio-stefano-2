<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AnalyticsEvent;
use App\Support\CleanPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TrackController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', 'in:pageview,click,fallback'],
            'event' => ['required', 'string', 'max:100', 'regex:/^[A-Za-z0-9:._\/-]+$/'],
            'path' => ['nullable', 'string', 'max:200'],
            'referrer' => ['nullable', 'string', 'max:500'],
            'session_id' => ['nullable', 'string', 'max:64', 'regex:/^[A-Za-z0-9_-]+$/'],
            'meta' => ['nullable', 'array', 'max:5'],
        ]);

        AnalyticsEvent::query()->create([
            'type' => $data['type'],
            'event' => $data['event'],
            'path' => CleanPayload::path($data['path'] ?? null),
            'referrer' => CleanPayload::referrer($data['referrer'] ?? null),
            'session_id' => CleanPayload::sessionHash($data['session_id'] ?? null),
            'meta' => CleanPayload::scalarMap($data['meta'] ?? null),
        ]);

        return response()->json(['ok' => true], 202)->header('Access-Control-Allow-Origin', '*');
    }
}
