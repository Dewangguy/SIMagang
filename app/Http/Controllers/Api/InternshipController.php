<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Internship;
use App\Models\User;
use Illuminate\Http\Request;

class InternshipController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Internship::query()->orderByDesc('id');

        if ($user->role === 'peserta') {
            $query->where('participant_id', $user->id);
        } elseif ($user->role === 'pembimbing') {
            $query->where('supervisor_id', $user->id);
        }

        return response()->json([
            'items' => $query->limit(200)->get()->map(fn (Internship $i) => $i->toApi()),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'programId' => ['nullable', 'integer'],
            'participantId' => ['required', 'integer'],
            'supervisorId' => ['nullable', 'integer'],
            'institution' => ['nullable', 'string', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'department' => ['nullable', 'string', 'max:255'],
            'position' => ['nullable', 'string', 'max:255'],
            'startDate' => ['nullable', 'date'],
            'endDate' => ['nullable', 'date'],
            'status' => ['nullable', 'string', 'max:20'],
            'meta' => ['nullable', 'array'],
        ]);

        $participant = User::findOrFail($data['participantId']);
        if ($participant->role !== User::ROLE_PESERTA) {
            abort(422, 'participantId harus role peserta');
        }

        if (! empty($data['supervisorId'])) {
            $supervisor = User::findOrFail($data['supervisorId']);
            if ($supervisor->role !== User::ROLE_PEMBIMBING) {
                abort(422, 'supervisorId harus role pembimbing');
            }
        }

        $internship = Internship::create([
            'program_id' => $data['programId'] ?? null,
            'participant_id' => $data['participantId'],
            'supervisor_id' => $data['supervisorId'] ?? null,
            'institution' => $data['institution'] ?? null,
            'company' => $data['company'] ?? null,
            'department' => $data['department'] ?? null,
            'position' => $data['position'] ?? null,
            'start_date' => $data['startDate'] ?? null,
            'end_date' => $data['endDate'] ?? null,
            'status' => $data['status'] ?? 'active',
            'meta' => $data['meta'] ?? null,
        ]);

        return response()->json($internship->toApi(), 201);
    }

    public function update(Request $request, Internship $internship)
    {
        $data = $request->validate([
            'programId' => ['sometimes', 'nullable', 'integer'],
            'supervisorId' => ['sometimes', 'nullable', 'integer'],
            'institution' => ['sometimes', 'nullable', 'string', 'max:255'],
            'company' => ['sometimes', 'nullable', 'string', 'max:255'],
            'department' => ['sometimes', 'nullable', 'string', 'max:255'],
            'position' => ['sometimes', 'nullable', 'string', 'max:255'],
            'startDate' => ['sometimes', 'nullable', 'date'],
            'endDate' => ['sometimes', 'nullable', 'date'],
            'status' => ['sometimes', 'string', 'max:20'],
            'meta' => ['sometimes', 'nullable', 'array'],
        ]);

        if (array_key_exists('supervisorId', $data) && ! empty($data['supervisorId'])) {
            $supervisor = User::findOrFail($data['supervisorId']);
            if ($supervisor->role !== User::ROLE_PEMBIMBING) {
                abort(422, 'supervisorId harus role pembimbing');
            }
        }

        $internship->fill([
            'program_id' => array_key_exists('programId', $data) ? $data['programId'] : $internship->program_id,
            'supervisor_id' => array_key_exists('supervisorId', $data) ? $data['supervisorId'] : $internship->supervisor_id,
            'institution' => array_key_exists('institution', $data) ? $data['institution'] : $internship->institution,
            'company' => array_key_exists('company', $data) ? $data['company'] : $internship->company,
            'department' => array_key_exists('department', $data) ? $data['department'] : $internship->department,
            'position' => array_key_exists('position', $data) ? $data['position'] : $internship->position,
            'start_date' => array_key_exists('startDate', $data) ? $data['startDate'] : $internship->start_date,
            'end_date' => array_key_exists('endDate', $data) ? $data['endDate'] : $internship->end_date,
            'status' => array_key_exists('status', $data) ? $data['status'] : $internship->status,
            'meta' => array_key_exists('meta', $data) ? $data['meta'] : $internship->meta,
        ]);
        $internship->save();

        return response()->json($internship->toApi());
    }

    public function destroy(Internship $internship)
    {
        $internship->delete();
        return response()->json(['ok' => true]);
    }
}
