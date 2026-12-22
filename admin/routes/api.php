<?php

use App\Http\Controllers\Api\Admin\AnalyticsController;
use App\Http\Controllers\Api\Admin\CertificationController;
use App\Http\Controllers\Api\Admin\CopyEntryController;
use App\Http\Controllers\Api\Admin\ErrorLogController;
use App\Http\Controllers\Api\Admin\MonthlyReportController;
use App\Http\Controllers\Api\Admin\ProfileController;
use App\Http\Controllers\Api\Admin\ProjectController;
use App\Http\Controllers\Api\Admin\SkillGroupController;
use App\Http\Controllers\Api\Admin\UploadController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\ErrorReportController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\TrackController;
use Illuminate\Support\Facades\Route;

// Publik
Route::get('/content', [ContentController::class, 'index']);
Route::get('/health', [HealthController::class, 'index']);
Route::post('/track', [TrackController::class, 'store'])->middleware('throttle:120,1');
Route::post('/errors', [ErrorReportController::class, 'store'])->middleware('throttle:30,1');

// Auth admin (Sanctum cookie SPA)
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::get('/user', [AuthController::class, 'user'])->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::get('/analytics', [AnalyticsController::class, 'index']);
    Route::get('/errors', [ErrorLogController::class, 'index']);
    Route::get('/reports', [MonthlyReportController::class, 'index']);
    Route::post('/reports/generate', [MonthlyReportController::class, 'generate']);
    Route::get('/reports/{report}', [MonthlyReportController::class, 'show']);
    Route::get('/reports/{report}/download', [MonthlyReportController::class, 'download']);
    Route::post('/errors/{error}/resolve', [ErrorLogController::class, 'resolve']);

    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);

    Route::apiResource('projects', ProjectController::class)->except(['show']);
    Route::apiResource('skills', SkillGroupController::class)->except(['show']);
    Route::apiResource('certifications', CertificationController::class)->except(['show']);

    Route::get('/copy', [CopyEntryController::class, 'index']);
    Route::put('/copy/{copy}', [CopyEntryController::class, 'update']);

    Route::post('/uploads', [UploadController::class, 'store']);
});
