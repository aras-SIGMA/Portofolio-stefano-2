<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\CopyEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CopyEntryController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => CopyEntry::query()->orderBy('id')->get(),
        ]);
    }

    public function update(Request $request, CopyEntry $copy): JsonResponse
    {
        $data = $request->validate([
            'id_text' => ['required', 'string', 'max:5000'],
            'en_text' => ['required', 'string', 'max:5000'],
        ]);

        $copy->update($data);

        return response()->json(['data' => $copy]);
    }
}
