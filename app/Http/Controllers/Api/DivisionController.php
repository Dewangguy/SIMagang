<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use App\Models\Division;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DivisionController extends Controller
{
    public function index()
    {
        return response()->json([
            'items' => Division::query()->orderBy('name')->limit(500)->get()->map(fn (Division $d) => $d->toApi()),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:divisions,code'],
            'name' => ['required', 'string', 'max:255'],
            'isActive' => ['nullable', 'boolean'],
            'meta' => ['nullable', 'array'],
        ]);

        $division = Division::create([
            'code' => $data['code'],
            'name' => $data['name'],
            'is_active' => $data['isActive'] ?? true,
            'meta' => $data['meta'] ?? null,
        ]);

        AuditEvent::create([
            'user_id' => $request->user()->id,
            'action' => 'division.create',
            'subject_type' => Division::class,
            'subject_id' => $division->id,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 1000),
            'meta' => ['code' => $division->code],
        ]);

        return response()->json($division->toApi(), 201);
    }

    public function update(Request $request, Division $division)
    {
        $data = $request->validate([
            'code' => ['sometimes', 'string', 'max:50', Rule::unique('divisions', 'code')->ignore($division->id)],
            'name' => ['sometimes', 'string', 'max:255'],
            'isActive' => ['sometimes', 'boolean'],
            'meta' => ['sometimes', 'nullable', 'array'],
        ]);

        $division->fill([
            'code' => $data['code'] ?? $division->code,
            'name' => $data['name'] ?? $division->name,
            'is_active' => array_key_exists('isActive', $data) ? (bool) $data['isActive'] : $division->is_active,
            'meta' => array_key_exists('meta', $data) ? $data['meta'] : $division->meta,
        ]);
        $division->save();

        AuditEvent::create([
            'user_id' => $request->user()->id,
            'action' => 'division.update',
            'subject_type' => Division::class,
            'subject_id' => $division->id,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 1000),
        ]);

        return response()->json($division->toApi());
    }

    public function destroy(Request $request, Division $division)
    {
        $divisionId = $division->id;
        $division->delete();

        AuditEvent::create([
            'user_id' => $request->user()->id,
            'action' => 'division.delete',
            'subject_type' => Division::class,
            'subject_id' => $divisionId,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 1000),
        ]);

        return response()->json(['ok' => true]);
    }
}
