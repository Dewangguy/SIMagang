<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Internship;
use App\Models\Task;
use App\Models\TaskSubmission;
use App\Models\User;
use Illuminate\Http\Request;

class TaskSubmissionController extends Controller
{
    private function scopedTask(Request $request, Task $task): array
    {
        $user = $request->user();
        $internship = Internship::findOrFail((int) $task->internship_id);

        if ($user->role === User::ROLE_PESERTA && (int) $internship->participant_id !== (int) $user->id) {
            abort(403);
        }
        if ($user->role === User::ROLE_PEMBIMBING && (int) $internship->supervisor_id !== (int) $user->id) {
            abort(403);
        }

        return [$internship, $user];
    }

    public function index(Request $request, Task $task)
    {
        [$internship, $user] = $this->scopedTask($request, $task);
        if (! in_array($user->role, [User::ROLE_ADMIN, User::ROLE_PEMBIMBING], true)) {
            abort(403);
        }

        $items = TaskSubmission::query()
            ->where('task_id', $task->id)
            ->orderByDesc('id')
            ->limit(200)
            ->get();

        return response()->json(['items' => $items]);
    }

    public function upsert(Request $request, Task $task)
    {
        [$internship, $user] = $this->scopedTask($request, $task);
        if ($user->role !== User::ROLE_PESERTA) {
            abort(403);
        }

        $data = $request->validate([
            'note' => ['nullable', 'string'],
            'attachments' => ['nullable', 'array'],
            'attachments.*' => ['string'],
        ]);

        $submission = TaskSubmission::query()
            ->where('task_id', $task->id)
            ->where('user_id', $user->id)
            ->orderByDesc('id')
            ->first();

        if ($submission && $submission->reviewed_at) {
            abort(422, 'Submission sudah direview');
        }

        if (! $submission) {
            $submission = new TaskSubmission();
            $submission->task_id = $task->id;
            $submission->user_id = $user->id;
            $submission->status = 'submitted';
            $submission->submitted_at = now();
        }

        $submission->note = array_key_exists('note', $data) ? $data['note'] : $submission->note;
        if (array_key_exists('attachments', $data)) {
            $submission->attachments = $data['attachments'] ?? null;
        }
        $submission->save();

        return response()->json(['ok' => true, 'item' => $submission]);
    }

    public function mine(Request $request, Task $task)
    {
        [$internship, $user] = $this->scopedTask($request, $task);
        if ($user->role !== User::ROLE_PESERTA) {
            abort(403);
        }

        $submission = TaskSubmission::query()
            ->where('task_id', $task->id)
            ->where('user_id', $user->id)
            ->orderByDesc('id')
            ->first();

        return response()->json(['item' => $submission]);
    }

    public function review(Request $request, Task $task, TaskSubmission $submission)
    {
        [$internship, $user] = $this->scopedTask($request, $task);
        if (! in_array($user->role, [User::ROLE_ADMIN, User::ROLE_PEMBIMBING], true)) {
            abort(403);
        }
        if ((int) $submission->task_id !== (int) $task->id) {
            abort(404);
        }

        $data = $request->validate([
            'status' => ['required', 'in:accepted,rejected'],
            'comment' => ['nullable', 'string'],
            'score' => ['nullable', 'integer', 'min:0', 'max:100'],
        ]);

        $submission->status = $data['status'];
        $submission->reviewed_by = $user->id;
        $submission->reviewed_at = now();
        $submission->review_comment = $data['comment'] ?? null;
        $submission->score = $data['score'] ?? null;
        $submission->save();

        return response()->json(['ok' => true, 'item' => $submission]);
    }
}
