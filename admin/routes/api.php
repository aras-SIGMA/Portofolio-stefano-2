<?php

use App\Http\Controllers\Api\Admin\CertificationController;
use App\Http\Controllers\Api\Admin\CopyEntryController;
use App\Http\Controllers\Api\Admin\ProfileController;
use App\Http\Controllers\Api\Admin\ProjectController;
use App\Http\Controllers\Api\Admin\SkillGroupController;
use App\Http\Controllers\Api\Admin\UploadController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ContentController;
use Illuminate\Support\Facades\Route;

// Publik
Route::get('/content', [ContentController::class, 'index']);

// Auth admin (Sanctum cookie SPA)
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::get('/user', [AuthController::class, 'user'])->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);

    Route::apiResource('projects', ProjectController::class)->except(['show']);
    Route::apiResource('skills', SkillGroupController::class)->except(['show']);
    Route::apiResource('certifications', CertificationController::class)->except(['show']);

    Route::get('/copy', [CopyEntryController::class, 'index']);
    Route::put('/copy/{copy}', [CopyEntryController::class, 'update']);

    Route::post('/uploads', [UploadController::class, 'store']);
});
