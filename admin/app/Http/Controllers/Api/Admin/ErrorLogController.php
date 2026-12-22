<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ErrorLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ErrorLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['status' => ['sometimes', 'in:open,all']]);
        $query = ErrorLog::query()
            ->orderByRaw('resolved_at is not null')
            ->orderByDesc('updated_at')
            ->limit(50);

        if (($data['status'] ?? 'open') === 'open') {
            $query->whereNull('resolved_at');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function resolve(ErrorLog $error): JsonResponse
    {
        if ($error->resolved_at === null) {
            $error->forceFill(['resolved_at' => now()])->save();
        }

        return response()->json(['data' => $error->fresh()]);
    }
}
