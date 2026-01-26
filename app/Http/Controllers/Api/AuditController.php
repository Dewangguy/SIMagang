<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use App\Models\User;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'action' => ['nullable', 'string'],
            'userId' => ['nullable', 'integer'],
        ]);

        $authUser = $request->user();

        $query = AuditEvent::query()->orderByDesc('id');
        if (! empty($data['action'])) $query->where('action', $data['action']);

        if ($authUser->role === User::ROLE_ADMIN) {
            if (! empty($data['userId'])) {
                $query->where('user_id', $data['userId']);
            }
        } else {
            $query->where('user_id', $authUser->id);
        }

        return response()->json(['items' => $query->limit(200)->get()]);
    }
}
