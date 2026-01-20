<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Evaluation;
use App\Models\Internship;
use Illuminate\Http\Request;

class EvaluationController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'internshipId' => ['required', 'integer'],
            'status' => ['nullable', 'in:draft,submitted'],
        ]);

        $user = $request->user();
        $internship = Internship::findOrFail($data['internshipId']);
        if ($user->role === 'peserta' && (int) $internship->participant_id !== (int) $user->id) abort(403);
        if ($user->role === 'pembimbing' && (int) $internship->supervisor_id !== (int) $user->id) abort(403);

        $query = Evaluation::query()->where('internship_id', $data['internshipId'])->orderByDesc('id');
        if (! empty($data['status'])) $query->where('status', $data['status']);

        return response()->json(['items' => $query->limit(200)->get()]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'internshipId' => ['required', 'integer'],
            'period' => ['nullable', 'string', 'max:20'],
            'scores' => ['nullable', 'array'],
            'comment' => ['nullable', 'string'],
            'status' => ['nullable', 'in:draft,submitted'],
        ]);

        $user = $request->user();
        $internship = Internship::findOrFail($data['internshipId']);

        if ($user->role === 'peserta') {
            abort(403, 'Peserta tidak dapat membuat evaluasi');
        }
        if ($user->role === 'pembimbing' && (int) $internship->supervisor_id !== (int) $user->id) {
            abort(403);
        }

        $evaluation = Evaluation::create([
            'internship_id' => $data['internshipId'],
            'evaluator_id' => $user->id,
            'period' => $data['period'] ?? null,
            'scores' => $data['scores'] ?? null,
            'comment' => $data['comment'] ?? null,
            'status' => $data['status'] ?? 'draft',
            'submitted_at' => ($data['status'] ?? 'draft') === 'submitted' ? now() : null,
        ]);

        return response()->json($evaluation, 201);
    }
}
