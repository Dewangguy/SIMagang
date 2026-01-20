<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'action' => ['nullable', 'string'],
            'userId' => ['nullable', 'integer'],
        ]);

        $query = AuditEvent::query()->orderByDesc('id');
        if (! empty($data['action'])) $query->where('action', $data['action']);
        if (! empty($data['userId'])) $query->where('user_id', $data['userId']);

        return response()->json(['items' => $query->limit(200)->get()]);
    }
}
