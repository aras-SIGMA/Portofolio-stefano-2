<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ErrorLog;
use App\Support\CleanPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ErrorReportController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'source' => ['sometimes', 'in:portfolio,api,admin'],
            'message' => ['required', 'string', 'max:500'],
            'path' => ['nullable', 'string', 'max:200'],
            'context' => ['nullable', 'array', 'max:5'],
        ]);

        $source = $data['source'] ?? 'portfolio';
        $message = trim($data['message']);
        $path = CleanPayload::path($data['path'] ?? null);
        $context = CleanPayload::scalarMap($data['context'] ?? null);

        // Error yang sama dan belum selesai digabungkan agar dashboard tidak penuh duplikat.
        $existing = ErrorLog::query()
            ->whereNull('resolved_at')
            ->where('source', $source)
            ->where('message', $message)
            ->where('path', $path)
            ->first();

        if ($existing) {
            $existing->increment('occurrences');
            $existing->touch();
        } else {
            ErrorLog::query()->create([
                'source' => $source,
                'message' => $message,
                'path' => $path,
                'context' => $context,
                'occurrences' => 1,
            ]);
        }

        return response()->json(['ok' => true], 202)->header('Access-Control-Allow-Origin', '*');
    }
}
