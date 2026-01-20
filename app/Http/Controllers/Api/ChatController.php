<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    public function conversations(Request $request)
    {
        $userId = $request->user()->id;

        $items = Conversation::query()
            ->whereJsonContains('participants', $userId)
            ->orderByDesc('updated_at')
            ->limit(200)
            ->get();

        return response()->json(['items' => $items]);
    }

    public function messages(Request $request, Conversation $conversation)
    {
        $userId = $request->user()->id;
        $participants = $conversation->participants ?? [];
        if (! in_array($userId, $participants, true)) {
            abort(403);
        }

        $items = Message::query()
            ->where('conversation_id', $conversation->id)
            ->orderByDesc('id')
            ->limit(200)
            ->get();

        return response()->json(['items' => $items]);
    }

    public function send(Request $request, Conversation $conversation)
    {
        $userId = $request->user()->id;
        $participants = $conversation->participants ?? [];
        if (! in_array($userId, $participants, true)) {
            abort(403);
        }

        $data = $request->validate([
            'body' => ['required', 'string'],
            'attachments' => ['nullable', 'array'],
            'attachments.*' => ['string'],
        ]);

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $userId,
            'body' => $data['body'],
            'attachments' => $data['attachments'] ?? null,
        ]);

        return response()->json($message, 201);
    }
}
