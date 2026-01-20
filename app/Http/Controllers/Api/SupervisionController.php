<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Internship;
use App\Models\User;
use Illuminate\Http\Request;

class SupervisionController extends Controller
{
    public function participants(Request $request)
    {
        $user = $request->user();

        $query = Internship::query()->with(['participant'])->orderByDesc('id');

        if ($user->role === User::ROLE_PEMBIMBING) {
            $query->where('supervisor_id', $user->id);
        } elseif ($user->role !== User::ROLE_ADMIN) {
            abort(403);
        }

        $items = $query->limit(200)->get()->map(function (Internship $i) {
            return [
                'internship' => $i->toApi(),
                'participant' => [
                    'id' => $i->participant?->id,
                    'name' => $i->participant?->name,
                    'email' => $i->participant?->email,
                    'nrp' => $i->participant?->nrp,
                    'role' => $i->participant?->role,
                ],
            ];
        });

        return response()->json(['items' => $items]);
    }
}
