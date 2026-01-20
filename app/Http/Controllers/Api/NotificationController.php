<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserNotification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'unreadOnly' => ['nullable', 'boolean'],
        ]);

        $query = UserNotification::query()
            ->where('user_id', $request->user()->id)
            ->orderByDesc('id');

        if (! empty($data['unreadOnly'])) {
            $query->whereNull('read_at');
        }

        return response()->json(['items' => $query->limit(200)->get()]);
    }

    public function markRead(Request $request, UserNotification $notification)
    {
        if ((int) $notification->user_id !== (int) $request->user()->id) {
            abort(403);
        }

        $notification->read_at = now();
        $notification->save();

        return response()->json(['ok' => true]);
    }
}
