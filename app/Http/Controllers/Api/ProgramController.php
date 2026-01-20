<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Program;
use Illuminate\Http\Request;

class ProgramController extends Controller
{
    public function index()
    {
        return response()->json([
            'items' => Program::query()->orderByDesc('id')->limit(200)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'startDate' => ['nullable', 'date'],
            'endDate' => ['nullable', 'date'],
            'isActive' => ['nullable', 'boolean'],
            'settings' => ['nullable', 'array'],
        ]);

        $program = Program::create([
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'start_date' => $data['startDate'] ?? null,
            'end_date' => $data['endDate'] ?? null,
            'is_active' => $data['isActive'] ?? true,
            'settings' => $data['settings'] ?? null,
        ]);

        return response()->json($program, 201);
    }

    public function update(Request $request, Program $program)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'startDate' => ['sometimes', 'nullable', 'date'],
            'endDate' => ['sometimes', 'nullable', 'date'],
            'isActive' => ['sometimes', 'boolean'],
            'settings' => ['sometimes', 'nullable', 'array'],
        ]);

        $program->fill([
            'name' => $data['name'] ?? $program->name,
            'description' => array_key_exists('description', $data) ? $data['description'] : $program->description,
            'start_date' => array_key_exists('startDate', $data) ? $data['startDate'] : $program->start_date,
            'end_date' => array_key_exists('endDate', $data) ? $data['endDate'] : $program->end_date,
            'is_active' => array_key_exists('isActive', $data) ? (bool) $data['isActive'] : $program->is_active,
            'settings' => array_key_exists('settings', $data) ? $data['settings'] : $program->settings,
        ]);
        $program->save();

        return response()->json($program);
    }

    public function destroy(Program $program)
    {
        $program->delete();
        return response()->json(['ok' => true]);
    }
}
