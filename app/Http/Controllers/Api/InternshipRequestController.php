<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use App\Models\Internship;
use App\Models\InternshipRequest;
use App\Models\User;
use Illuminate\Http\Request;

class InternshipRequestController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'status' => ['nullable', 'in:pending,approved,rejected'],
            'mine' => ['nullable', 'boolean'],
        ]);

        $user = $request->user();
        $query = InternshipRequest::query()->orderByDesc('id');

        if ($user->role === User::ROLE_PESERTA || ! empty($data['mine'])) {
            $query->where('participant_id', $user->id);
        }

        if (! empty($data['status'])) {
            $query->where('status', $data['status']);
        }

        return response()->json([
            'items' => $query->limit(200)->get()->map(fn (InternshipRequest $r) => $r->toApi()),
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        if ($user->role !== User::ROLE_PESERTA) {
            abort(403);
        }

        $data = $request->validate([
            'programId' => ['nullable', 'integer'],
            'divisionId' => ['nullable', 'integer'],
            'desiredCompany' => ['nullable', 'string', 'max:255'],
            'desiredPosition' => ['nullable', 'string', 'max:255'],
            'note' => ['nullable', 'string'],
        ]);

        $req = InternshipRequest::create([
            'participant_id' => $user->id,
            'program_id' => $data['programId'] ?? null,
            'division_id' => $data['divisionId'] ?? null,
            'desired_company' => $data['desiredCompany'] ?? null,
            'desired_position' => $data['desiredPosition'] ?? null,
            'note' => $data['note'] ?? null,
            'status' => 'pending',
        ]);

        AuditEvent::create([
            'user_id' => $user->id,
            'action' => 'request.create',
            'subject_type' => InternshipRequest::class,
            'subject_id' => $req->id,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 1000),
        ]);

        return response()->json($req->toApi(), 201);
    }

    public function approve(Request $request, InternshipRequest $internshipRequest)
    {
        $user = $request->user();
        if ($user->role !== User::ROLE_ADMIN) {
            abort(403);
        }

        if ($internshipRequest->status !== 'pending') {
            abort(422, 'Request sudah diproses');
        }

        $data = $request->validate([
            'supervisorId' => ['nullable', 'integer'],
            'company' => ['nullable', 'string', 'max:255'],
            'position' => ['nullable', 'string', 'max:255'],
            'startDate' => ['nullable', 'date'],
            'endDate' => ['nullable', 'date'],
            'reviewNote' => ['nullable', 'string'],
        ]);

        if (! empty($data['supervisorId'])) {
            $supervisor = User::findOrFail($data['supervisorId']);
            if ($supervisor->role !== User::ROLE_PEMBIMBING) {
                abort(422, 'supervisorId harus role pembimbing');
            }
        }

        $internship = Internship::create([
            'program_id' => $internshipRequest->program_id,
            'division_id' => $internshipRequest->division_id,
            'participant_id' => $internshipRequest->participant_id,
            'supervisor_id' => $data['supervisorId'] ?? null,
            'company' => $data['company'] ?? $internshipRequest->desired_company,
            'position' => $data['position'] ?? $internshipRequest->desired_position,
            'start_date' => $data['startDate'] ?? null,
            'end_date' => $data['endDate'] ?? null,
            'status' => 'active',
        ]);

        $internshipRequest->status = 'approved';
        $internshipRequest->reviewed_by = $user->id;
        $internshipRequest->reviewed_at = now();
        $internshipRequest->review_note = $data['reviewNote'] ?? null;
        $internshipRequest->approved_internship_id = $internship->id;
        $internshipRequest->save();

        AuditEvent::create([
            'user_id' => $user->id,
            'action' => 'request.approve',
            'subject_type' => InternshipRequest::class,
            'subject_id' => $internshipRequest->id,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 1000),
            'meta' => ['internshipId' => $internship->id],
        ]);

        return response()->json(['ok' => true, 'internship' => $internship->toApi(), 'request' => $internshipRequest->toApi()]);
    }

    public function reject(Request $request, InternshipRequest $internshipRequest)
    {
        $user = $request->user();
        if ($user->role !== User::ROLE_ADMIN) {
            abort(403);
        }

        if ($internshipRequest->status !== 'pending') {
            abort(422, 'Request sudah diproses');
        }

        $data = $request->validate([
            'reviewNote' => ['nullable', 'string'],
        ]);

        $internshipRequest->status = 'rejected';
        $internshipRequest->reviewed_by = $user->id;
        $internshipRequest->reviewed_at = now();
        $internshipRequest->review_note = $data['reviewNote'] ?? null;
        $internshipRequest->save();

        AuditEvent::create([
            'user_id' => $user->id,
            'action' => 'request.reject',
            'subject_type' => InternshipRequest::class,
            'subject_id' => $internshipRequest->id,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 1000),
        ]);

        return response()->json(['ok' => true, 'request' => $internshipRequest->toApi()]);
    }
}
