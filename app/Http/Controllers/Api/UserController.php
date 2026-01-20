<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'role' => ['nullable', Rule::in([User::ROLE_ADMIN, User::ROLE_PEMBIMBING, User::ROLE_PESERTA])],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $query = User::query()->orderByDesc('id');

        if (! empty($data['role'])) {
            $query->where('role', $data['role']);
        }

        if (! empty($data['q'])) {
            $q = $data['q'];
            $query->where(function ($sub) use ($q) {
                $sub->where('name', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%")
                    ->orWhere('nrp', 'like', "%{$q}%");
            });
        }

        return response()->json([
            'items' => $query->limit(200)->get()->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'nrp' => $u->nrp,
                'role' => $u->role,
                'createdAt' => $u->created_at?->toISOString(),
            ]),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'nrp' => ['nullable', 'string', 'max:50', 'unique:users,nrp'],
            'role' => ['required', Rule::in([User::ROLE_ADMIN, User::ROLE_PEMBIMBING, User::ROLE_PESERTA])],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'nrp' => $data['nrp'] ?? null,
            'role' => $data['role'],
            'password' => $data['password'],
        ]);

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'nrp' => $user->nrp,
            'role' => $user->role,
            'createdAt' => $user->created_at?->toISOString(),
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'nrp' => ['sometimes', 'nullable', 'string', 'max:50', Rule::unique('users', 'nrp')->ignore($user->id)],
            'role' => ['sometimes', Rule::in([User::ROLE_ADMIN, User::ROLE_PEMBIMBING, User::ROLE_PESERTA])],
            'password' => ['sometimes', 'string', 'min:6'],
        ]);

        $user->fill([
            'name' => $data['name'] ?? $user->name,
            'email' => $data['email'] ?? $user->email,
            'nrp' => array_key_exists('nrp', $data) ? $data['nrp'] : $user->nrp,
            'role' => $data['role'] ?? $user->role,
        ]);
        if (array_key_exists('password', $data)) {
            $user->password = $data['password'];
        }
        $user->save();

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'nrp' => $user->nrp,
            'role' => $user->role,
            'createdAt' => $user->created_at?->toISOString(),
        ]);
    }

    public function destroy(User $user)
    {
        $user->delete();
        return response()->json(['ok' => true]);
    }
}
