<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class UploadedFileController extends Controller
{
    public function show(string $filename): StreamedResponse
    {
        abort_unless(preg_match('/^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/i', $filename) === 1, 404);

        $path = 'uploads/'.$filename;
        abort_unless(Storage::disk('public')->exists($path), 404);

        return Storage::disk('public')->response($path, null, [
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'Access-Control-Allow-Origin' => '*',
        ]);
    }
}
