<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class UploadController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ]);

        $file = $request->file('file');
        $name = Str::random(24).'.'.strtolower($file->guessExtension() ?: $file->getClientOriginalExtension());
        Storage::disk('public')->putFileAs('uploads', $file, $name);

        return response()->json([
            'data' => [
                'path' => 'uploads/'.$name,
                'url' => '/uploads/'.$name,
            ],
        ], 201);
    }
}
