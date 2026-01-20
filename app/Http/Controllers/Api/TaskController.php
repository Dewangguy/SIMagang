<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Internship;
use App\Models\Task;
use App\Models\TaskSubmission;
use Illuminate\Http\Request;

class TaskController extends Controller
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
            'status' => ['nullable', 'string', 'max:20'],
        ]);

        $this->scopedInternship($request, (int) $data['internshipId']);

        $query = Task::query()->where('internship_id', $data['internshipId'])->orderByDesc('id');
        if (! empty($data['status'])) {
            $query->where('status', $data['status']);
        }

        return response()->json([
            'items' => $query->limit(200)->get()->map(fn (Task $t) => $t->toApi()),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'internshipId' => ['required', 'integer'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'dueDate' => ['nullable', 'date'],
            'priority' => ['nullable', 'in:low,normal,high'],
            'meta' => ['nullable', 'array'],
        ]);

        $this->scopedInternship($request, (int) $data['internshipId']);

        $task = Task::create([
            'internship_id' => $data['internshipId'],
            'created_by' => $request->user()->id,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'due_date' => $data['dueDate'] ?? null,
            'priority' => $data['priority'] ?? 'normal',
            'meta' => $data['meta'] ?? null,
        ]);

        return response()->json($task->toApi(), 201);
    }

    public function update(Request $request, Task $task)
    {
        $this->scopedInternship($request, (int) $task->internship_id);

        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'dueDate' => ['sometimes', 'nullable', 'date'],
            'status' => ['sometimes', 'in:open,in_progress,done,closed'],
            'priority' => ['sometimes', 'in:low,normal,high'],
            'meta' => ['sometimes', 'nullable', 'array'],
        ]);

        $task->fill([
            'title' => $data['title'] ?? $task->title,
            'description' => array_key_exists('description', $data) ? $data['description'] : $task->description,
            'due_date' => array_key_exists('dueDate', $data) ? $data['dueDate'] : $task->due_date,
            'status' => $data['status'] ?? $task->status,
            'priority' => $data['priority'] ?? $task->priority,
            'meta' => array_key_exists('meta', $data) ? $data['meta'] : $task->meta,
        ]);
        $task->save();

        return response()->json($task->toApi());
    }

    public function destroy(Request $request, Task $task)
    {
        $this->scopedInternship($request, (int) $task->internship_id);
        $task->delete();
        return response()->json(['ok' => true]);
    }

    public function submit(Request $request, Task $task)
    {
        $internship = $this->scopedInternship($request, (int) $task->internship_id);
        $user = $request->user();

        if ($user->role !== 'peserta' || (int) $internship->participant_id !== (int) $user->id) {
            abort(403, 'Hanya peserta yang dapat submit');
        }

        $data = $request->validate([
            'note' => ['nullable', 'string'],
            'attachments' => ['nullable', 'array'],
            'attachments.*' => ['string'],
        ]);

        $submission = TaskSubmission::create([
            'task_id' => $task->id,
            'user_id' => $user->id,
            'note' => $data['note'] ?? null,
            'attachments' => $data['attachments'] ?? null,
            'status' => 'submitted',
            'submitted_at' => now(),
        ]);

        return response()->json(['ok' => true, 'id' => $submission->id], 201);
    }
}
