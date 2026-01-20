<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Internship;
use App\Models\Report;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    private function scopedInternship(Request $request, int $internshipId): Internship
    {
        $user = $request->user();
        $internship = Internship::findOrFail($internshipId);

        if ($user->role === 'peserta' && (int) $internship->participant_id !== (int) $user->id) {
            abort(403, 'Akses ditolak');
        }
        if ($user->role === 'pembimbing' && (int) $internship->supervisor_id !== (int) $user->id) {
            abort(403, 'Akses ditolak');
        }

        return $internship;
    }

    public function index(Request $request)
    {
        $data = $request->validate([
            'internshipId' => ['required', 'integer'],
            'type' => ['nullable', 'string', 'max:30'],
            'status' => ['nullable', 'in:draft,submitted,approved,rejected'],
        ]);

        $this->scopedInternship($request, (int) $data['internshipId']);

        $query = Report::query()->where('internship_id', $data['internshipId'])->orderByDesc('id');
        if (! empty($data['type'])) $query->where('type', $data['type']);
        if (! empty($data['status'])) $query->where('status', $data['status']);

        return response()->json(['items' => $query->limit(200)->get()]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'internshipId' => ['required', 'integer'],
            'type' => ['nullable', 'string', 'max:30'],
            'title' => ['nullable', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
            'attachments' => ['nullable', 'array'],
            'attachments.*' => ['string'],
        ]);

        $internship = $this->scopedInternship($request, (int) $data['internshipId']);
        $user = $request->user();

        if ($user->role === 'peserta' && (int) $internship->participant_id !== (int) $user->id) {
            abort(403);
        }

        $report = Report::create([
            'internship_id' => $data['internshipId'],
            'created_by' => $user->id,
            'type' => $data['type'] ?? 'weekly',
            'title' => $data['title'] ?? null,
            'content' => $data['content'] ?? null,
            'attachments' => $data['attachments'] ?? null,
            'status' => 'draft',
        ]);

        return response()->json($report, 201);
    }
}
