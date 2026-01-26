<?php

use App\Http\Controllers\Api\AbsensiController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AuditController;
use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EvaluationController;
use App\Http\Controllers\Api\DivisionController;
use App\Http\Controllers\Api\InternshipController;
use App\Http\Controllers\Api\InternshipRequestController;
use App\Http\Controllers\Api\LogbookController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProgramController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SupervisionController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\TaskSubmissionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
});

Route::get('/me', [AuthController::class, 'me'])->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard/summary', [DashboardController::class, 'summary']);

    // Profile (all roles)
    Route::patch('/profile', [ProfileController::class, 'update']);

    Route::prefix('programs')->middleware('role:admin')->group(function () {
        Route::get('/', [ProgramController::class, 'index']);
        Route::post('/', [ProgramController::class, 'store']);
        Route::patch('/{program}', [ProgramController::class, 'update']);
        Route::delete('/{program}', [ProgramController::class, 'destroy']);
    });

    Route::prefix('divisions')->middleware('role:admin')->group(function () {
        Route::get('/', [DivisionController::class, 'index']);
        Route::post('/', [DivisionController::class, 'store']);
        Route::patch('/{division}', [DivisionController::class, 'update']);
        Route::delete('/{division}', [DivisionController::class, 'destroy']);
    });

    Route::prefix('internships')->group(function () {
        Route::get('/', [InternshipController::class, 'index']);
        Route::post('/', [InternshipController::class, 'store'])->middleware('role:admin');
        Route::patch('/{internship}', [InternshipController::class, 'update'])->middleware('role:admin');
        Route::delete('/{internship}', [InternshipController::class, 'destroy'])->middleware('role:admin');
    });

    // Request/approval flow: peserta create, admin approve/reject
    Route::prefix('requests')->group(function () {
        Route::get('/', [InternshipRequestController::class, 'index']);
        Route::post('/', [InternshipRequestController::class, 'store'])->middleware('role:peserta');
        Route::post('/{internshipRequest}/approve', [InternshipRequestController::class, 'approve'])->middleware('role:admin');
        Route::post('/{internshipRequest}/reject', [InternshipRequestController::class, 'reject'])->middleware('role:admin');
    });

    // Pembimbing/admin supervision helpers
    Route::get('/supervision/participants', [SupervisionController::class, 'participants'])->middleware('role:admin,pembimbing');

    Route::prefix('absensi')->group(function () {
        Route::post('/check-in', [AbsensiController::class, 'checkIn']);
        Route::post('/check-out', [AbsensiController::class, 'checkOut']);
        Route::post('/verify', [AbsensiController::class, 'verify'])->middleware('role:admin');
        Route::get('/', [AbsensiController::class, 'index']);
    });

    Route::prefix('logbook')->group(function () {
        Route::post('/upload', [LogbookController::class, 'upload'])->middleware('role:peserta');
        Route::post('/', [LogbookController::class, 'store']);
        Route::patch('/{logbook}', [LogbookController::class, 'update']);
        Route::post('/{logbook}/submit', [LogbookController::class, 'submit']);
        Route::post('/{logbook}/review', [LogbookController::class, 'review'])->middleware('role:admin,pembimbing');
        Route::get('/', [LogbookController::class, 'index']);
    });

    Route::prefix('tasks')->group(function () {
        Route::get('/', [TaskController::class, 'index']);
        Route::post('/', [TaskController::class, 'store'])->middleware('role:admin,pembimbing');
        Route::patch('/{task}', [TaskController::class, 'update'])->middleware('role:admin,pembimbing');
        Route::delete('/{task}', [TaskController::class, 'destroy'])->middleware('role:admin,pembimbing');
        Route::post('/{task}/submit', [TaskController::class, 'submit'])->middleware('role:peserta');

        Route::get('/{task}/submissions', [TaskSubmissionController::class, 'index'])->middleware('role:admin,pembimbing');
        Route::get('/{task}/submission', [TaskSubmissionController::class, 'mine'])->middleware('role:peserta');
        Route::patch('/{task}/submission', [TaskSubmissionController::class, 'upsert'])->middleware('role:peserta');
        Route::post('/{task}/submissions/{submission}/review', [TaskSubmissionController::class, 'review'])->middleware('role:admin,pembimbing');
    });

    Route::prefix('reports')->group(function () {
        Route::get('/', [ReportController::class, 'index']);
        Route::post('/', [ReportController::class, 'store'])->middleware('role:peserta');
    });

    Route::prefix('evaluations')->group(function () {
        Route::get('/', [EvaluationController::class, 'index']);
        Route::post('/', [EvaluationController::class, 'store'])->middleware('role:admin,pembimbing');
    });

    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::post('/{notification}/read', [NotificationController::class, 'markRead']);
    });

    Route::prefix('chat')->group(function () {
        Route::get('/conversations', [ChatController::class, 'conversations']);
        Route::get('/conversations/{conversation}/messages', [ChatController::class, 'messages']);
        Route::post('/conversations/{conversation}/messages', [ChatController::class, 'send']);
    });

    Route::get('/audit', [AuditController::class, 'index'])->middleware('role:admin,pembimbing,peserta');

    // Admin user management (peserta/pembimbing/admin)
    Route::get('/users', [UserController::class, 'index'])->middleware('role:admin');
    Route::post('/users', [UserController::class, 'store'])->middleware('role:admin');
    Route::patch('/users/{user}', [UserController::class, 'update'])->middleware('role:admin');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->middleware('role:admin');
});
