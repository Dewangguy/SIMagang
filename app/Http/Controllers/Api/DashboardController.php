<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Absensi;
use App\Models\Internship;
use App\Models\LogbookEntry;
use App\Models\Task;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function summary(Request $request)
    {
        $user = $request->user();

        $internship = Internship::query()
            ->when($user->role === 'peserta', fn ($q) => $q->where('participant_id', $user->id))
            ->when($user->role === 'pembimbing', fn ($q) => $q->where('supervisor_id', $user->id))
            ->orderByDesc('id')
            ->first();

        $internshipId = $internship?->id;

        return response()->json([
            'internship' => $internship?->toApi(),
            'counts' => [
                'absensiThisMonth' => Absensi::query()
                    ->where('user_id', $user->id)
                    ->whereBetween('date', [now()->startOfMonth(), now()->endOfMonth()])
                    ->count(),
                'logbookDraft' => LogbookEntry::query()
                    ->where('user_id', $user->id)
                    ->where('status', 'draft')
                    ->count(),
                'tasksOpen' => $internshipId
                    ? Task::query()->where('internship_id', $internshipId)->where('status', 'open')->count()
                    : 0,
            ],
        ]);
    }
}
