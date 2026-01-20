<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use App\Models\Absensi;
use App\Models\Internship;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class AbsensiController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'userId' => ['nullable', 'integer'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'method' => ['nullable', 'string'],
        ]);

        $authUser = $request->user();

        $query = Absensi::query()->orderByDesc('date');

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

        $query->where('user_id', $userId);

        if (! empty($data['from'])) {
            $query->whereDate('date', '>=', $data['from']);
        }
        if (! empty($data['to'])) {
            $query->whereDate('date', '<=', $data['to']);
        }
        if (! empty($data['method'])) {
            $query->where('method', $data['method']);
        }

        return response()->json([
            'items' => $query->limit(200)->get()->map(function (Absensi $a) {
                return [
                    'date' => $a->date->toDateString(),
                    'checkIn' => $a->check_in_at?->format('H:i'),
                    'checkOut' => $a->check_out_at?->format('H:i'),
                    'status' => $a->status,
                    'verifiedBy' => $a->verified_by,
                    'verifiedAt' => $a->verified_at?->toISOString(),
                    'verifierComment' => $a->verifier_comment,
                    'method' => $a->method,
                    'lat' => $a->lat,
                    'lng' => $a->lng,
                ];
            }),
        ]);
    }

    public function checkIn(Request $request)
    {
        $data = $request->validate([
            'userId' => ['nullable', 'integer'],
            'method' => ['required', 'in:QR,GEOFENCE,MANUAL'],
            'photo' => ['nullable', 'string'],
            'lat' => ['nullable', 'numeric'],
            'lng' => ['nullable', 'numeric'],
            'meta' => ['nullable', 'array'],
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

        $today = Carbon::today();

        $absensi = Absensi::firstOrCreate(
            ['user_id' => $userId, 'date' => $today],
            ['method' => $data['method']]
        );

        $absensi->method = $data['method'];
        $absensi->check_in_at = $absensi->check_in_at ?: now();
        $absensi->status = 'pending';
        $absensi->verified_by = null;
        $absensi->verified_at = null;
        $absensi->verifier_comment = null;
        $absensi->lat = $data['lat'] ?? $absensi->lat;
        $absensi->lng = $data['lng'] ?? $absensi->lng;
        $absensi->photo_ref = $data['photo'] ?? $absensi->photo_ref;
        $absensi->meta = $data['meta'] ?? $absensi->meta;
        $absensi->save();

        return response()->json([
            'ok' => true,
            'item' => [
                'userId' => $absensi->user_id,
                'date' => $absensi->date->toDateString(),
                'checkIn' => $absensi->check_in_at?->format('H:i'),
                'checkOut' => $absensi->check_out_at?->format('H:i'),
                'status' => $absensi->status,
                'method' => $absensi->method,
                'lat' => $absensi->lat,
                'lng' => $absensi->lng,
            ],
        ]);
    }

    public function checkOut(Request $request)
    {
        $data = $request->validate([
            'userId' => ['nullable', 'integer'],
            'photo' => ['nullable', 'string'],
            'lat' => ['nullable', 'numeric'],
            'lng' => ['nullable', 'numeric'],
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

        $today = Carbon::today();
        $absensi = Absensi::where('user_id', $userId)->whereDate('date', $today)->first();

        if (! $absensi) {
            abort(404, 'Data tidak ditemukan');
        }

        $absensi->check_out_at = $absensi->check_out_at ?: now();
        $absensi->status = 'pending';
        $absensi->verified_by = null;
        $absensi->verified_at = null;
        $absensi->verifier_comment = null;
        $absensi->lat = $data['lat'] ?? $absensi->lat;
        $absensi->lng = $data['lng'] ?? $absensi->lng;
        $absensi->photo_ref = $data['photo'] ?? $absensi->photo_ref;
        $absensi->save();

        return response()->json(['ok' => true]);
    }

    public function verify(Request $request)
    {
        $user = $request->user();
        if ($user->role !== User::ROLE_ADMIN) {
            abort(403);
        }

        $data = $request->validate([
            'userId' => ['required', 'integer'],
            'date' => ['required', 'date'],
            'decision' => ['required', 'in:verify,reject'],
            'comment' => ['nullable', 'string'],
        ]);

        $absensi = Absensi::query()
            ->where('user_id', $data['userId'])
            ->whereDate('date', $data['date'])
            ->firstOrFail();

        $absensi->status = $data['decision'] === 'verify' ? 'verified' : 'rejected';
        $absensi->verified_by = $user->id;
        $absensi->verified_at = now();
        $absensi->verifier_comment = $data['comment'] ?? null;
        $absensi->save();

        AuditEvent::create([
            'user_id' => $user->id,
            'action' => 'absensi.verify',
            'subject_type' => Absensi::class,
            'subject_id' => $absensi->id,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 1000),
            'meta' => [
                'decision' => $data['decision'],
                'targetUserId' => $absensi->user_id,
                'date' => $absensi->date->toDateString(),
            ],
        ]);

        return response()->json(['ok' => true]);
    }
}
