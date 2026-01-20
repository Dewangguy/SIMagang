<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Internship;
use App\Models\LogbookEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class LogbookController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'userId' => ['nullable', 'integer'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'status' => ['nullable', 'in:draft,submitted,approved,rejected'],
        ]);

        $authUser = $request->user();
        $userId = $data['userId'] ?? $authUser->id;

        if ($authUser->role === 'peserta' && (int) $userId !== (int) $authUser->id) {
            abort(403, 'Akses ditolak');
        }

        if ($authUser->role === 'pembimbing' && (int) $userId !== (int) $authUser->id) {
            $isSupervising = Internship::query()
                ->where('supervisor_id', $authUser->id)
                ->where('participant_id', $userId)
                ->exists();
            if (! $isSupervising) {
                abort(403, 'Akses ditolak');
            }
        }

        $query = LogbookEntry::query()->where('user_id', $userId)->orderByDesc('date');

        if (! empty($data['from'])) {
            $query->whereDate('date', '>=', $data['from']);
        }
        if (! empty($data['to'])) {
            $query->whereDate('date', '<=', $data['to']);
        }
        if (! empty($data['status'])) {
            $query->where('status', $data['status']);
        }

        return response()->json([
            'items' => $query->limit(200)->get()->map(fn (LogbookEntry $e) => $e->toApi()),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'userId' => ['nullable', 'integer'],
            'date' => ['required', 'date'],
            'start' => ['nullable', 'date_format:H:i'],
            'end' => ['nullable', 'date_format:H:i'],
            'category' => ['nullable', 'string', 'max:100'],
            'activity' => ['required', 'string'],
            'attachments' => ['nullable', 'array'],
            'attachments.*' => ['string'],
            'status' => ['nullable', 'in:draft,submitted'],
        ]);

        $authUser = $request->user();
        $userId = $data['userId'] ?? $authUser->id;

        if ($authUser->role === 'peserta' && (int) $userId !== (int) $authUser->id) {
            abort(403, 'Akses ditolak');
        }

        if ($authUser->role === 'pembimbing' && (int) $userId !== (int) $authUser->id) {
            $isSupervising = Internship::query()
                ->where('supervisor_id', $authUser->id)
                ->where('participant_id', $userId)
                ->exists();
            if (! $isSupervising) {
                abort(403, 'Akses ditolak');
            }
        }

        $entry = new LogbookEntry();
        $entry->user_id = $userId;
        $entry->date = $data['date'];
        $entry->start_time = $data['start'] ?? null;
        $entry->end_time = $data['end'] ?? null;
        $entry->category = $data['category'] ?? null;
        $entry->activity = $data['activity'];
        $entry->attachments = $data['attachments'] ?? [];
        $entry->status = $data['status'] ?? 'draft';
        $entry->save();

        return response()->json($entry->toApi(), 201);
    }

    public function update(Request $request, LogbookEntry $logbook)
    {
        $data = $request->validate([
            'date' => ['sometimes', 'date'],
            'start' => ['sometimes', 'nullable', 'date_format:H:i'],
            'end' => ['sometimes', 'nullable', 'date_format:H:i'],
            'category' => ['sometimes', 'nullable', 'string', 'max:100'],
            'activity' => ['sometimes', 'string'],
            'attachments' => ['sometimes', 'array'],
            'attachments.*' => ['string'],
        ]);

        $authUser = $request->user();
        if ($authUser->role === 'peserta' && (int) $logbook->user_id !== (int) $authUser->id) {
            abort(403, 'Akses ditolak');
        }

        if ($logbook->status !== 'draft' && $authUser->role === 'peserta') {
            abort(403, 'Entry bukan draft');
        }

        $logbook->fill([
            'date' => $data['date'] ?? $logbook->date,
            'start_time' => $data['start'] ?? $logbook->start_time,
            'end_time' => $data['end'] ?? $logbook->end_time,
            'category' => $data['category'] ?? $logbook->category,
            'activity' => $data['activity'] ?? $logbook->activity,
        ]);
        if (array_key_exists('attachments', $data)) {
            $logbook->attachments = $data['attachments'] ?? [];
        }
        $logbook->save();

        return response()->json($logbook->toApi());
    }

    public function submit(Request $request, LogbookEntry $logbook)
    {
        $authUser = $request->user();
        if ($authUser->role === 'peserta' && (int) $logbook->user_id !== (int) $authUser->id) {
            abort(403, 'Akses ditolak');
        }

        if ($logbook->status !== 'draft') {
            abort(422, 'Status tidak valid');
        }

        $logbook->status = 'submitted';
        $logbook->submitted_at = now();
        $logbook->save();

        return response()->json(['ok' => true]);
    }

    public function review(Request $request, LogbookEntry $logbook)
    {
        $data = $request->validate([
            'decision' => ['required', 'in:approve,reject'],
            'comment' => ['nullable', 'string'],
        ]);

        if ($logbook->status !== 'submitted') {
            abort(422, 'Status tidak valid');
        }

        $logbook->status = $data['decision'] === 'approve' ? 'approved' : 'rejected';
        $logbook->reviewed_by = $request->user()->id;
        $logbook->reviewed_at = now();
        $logbook->supervisor_comment = $data['comment'] ?? null;
        $logbook->save();

        return response()->json(['ok' => true]);
    }

    public function upload(Request $request)
    {
        $authUser = $request->user();

        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $file = $data['file'];
        $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
        $name = (string) Str::uuid() . '.' . $ext;
        $path = Storage::disk('public')->putFileAs('logbook/'.$authUser->id, $file, $name);

        return response()->json([
            'url' => asset('storage/'.$path),
            'path' => $path,
            'name' => $file->getClientOriginalName(),
            'size' => $file->getSize(),
        ], 201);
    }
}
