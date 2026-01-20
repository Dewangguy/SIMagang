<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'nrp' => ['sometimes', 'nullable', 'string', 'max:50', Rule::unique('users', 'nrp')->ignore($user->id)],
            'password' => ['sometimes', 'nullable', 'string', 'min:6'],
        ]);

        $user->fill([
            'name' => $data['name'] ?? $user->name,
            'email' => $data['email'] ?? $user->email,
            'nrp' => array_key_exists('nrp', $data) ? $data['nrp'] : $user->nrp,
        ]);
        if (array_key_exists('password', $data) && $data['password']) {
            $user->password = $data['password'];
        }
        $user->save();

        AuditEvent::create([
            'user_id' => $user->id,
            'action' => 'profile.update',
            'subject_type' => get_class($user),
            'subject_id' => $user->id,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 1000),
        ]);

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'nrp' => $user->nrp,
            'role' => $user->role,
        ]);
    }
}
