<?php

use App\Http\Controllers\Api\UploadedFileController;
use Illuminate\Support\Facades\Route;

Route::get('/uploads/{filename}', [UploadedFileController::class, 'show']);

Route::view('/{any?}', 'app')->where('any', '^(?!api|sanctum|up|uploads).*$');
