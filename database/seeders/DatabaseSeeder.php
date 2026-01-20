<?php

namespace Database\Seeders;

use App\Models\Internship;
use App\Models\InternshipRequest;
use App\Models\Program;
use App\Models\User;
use App\Models\UserNotification;
use App\Models\Division;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::query()->where('role', User::ROLE_ADMIN)->orderBy('id')->first();
        if (! $admin) {
            $admin = User::query()->create([
                'name' => 'Admin Sistem',
                'email' => 'admin@example.com',
                'password' => 'password',
                'role' => User::ROLE_ADMIN,
            ]);
        } else {
            // Ensure predictable demo login without breaking unique constraints.
            if ($admin->email !== 'admin@example.com' && ! User::query()->where('email', 'admin@example.com')->exists()) {
                $admin->email = 'admin@example.com';
            }
            $admin->name = $admin->name ?: 'Admin Sistem';
            $admin->role = User::ROLE_ADMIN;
            $admin->password = 'password';
            $admin->save();
        }

        $pembimbing = User::query()->where('nrp', 'PBM001')->first()
            ?? User::query()->where('email', 'pembimbing@example.com')->first()
            ?? User::query()->where('role', User::ROLE_PEMBIMBING)->orderBy('id')->first();
        if (! $pembimbing) {
            $pembimbing = User::query()->create([
                'name' => 'Pembimbing',
                'email' => 'pembimbing@example.com',
                'nrp' => 'PBM001',
                'password' => 'password',
                'role' => User::ROLE_PEMBIMBING,
            ]);
        } else {
            if ($pembimbing->email !== 'pembimbing@example.com' && ! User::query()->where('email', 'pembimbing@example.com')->exists()) {
                $pembimbing->email = 'pembimbing@example.com';
            }
            if (($pembimbing->nrp ?? '') !== 'PBM001' && ! User::query()->where('nrp', 'PBM001')->exists()) {
                $pembimbing->nrp = 'PBM001';
            }
            $pembimbing->name = $pembimbing->name ?: 'Pembimbing';
            $pembimbing->role = User::ROLE_PEMBIMBING;
            $pembimbing->password = 'password';
            $pembimbing->save();
        }

        $peserta = User::query()->where('nrp', 'NRP001')->first()
            ?? User::query()->where('email', 'peserta@example.com')->first()
            ?? User::query()->where('role', User::ROLE_PESERTA)->orderBy('id')->first();
        if (! $peserta) {
            $peserta = User::query()->create([
                'name' => 'Peserta Magang',
                'email' => 'peserta@example.com',
                'nrp' => 'NRP001',
                'password' => 'password',
                'role' => User::ROLE_PESERTA,
            ]);
        } else {
            if ($peserta->email !== 'peserta@example.com' && ! User::query()->where('email', 'peserta@example.com')->exists()) {
                $peserta->email = 'peserta@example.com';
            }
            if (($peserta->nrp ?? '') !== 'NRP001' && ! User::query()->where('nrp', 'NRP001')->exists()) {
                $peserta->nrp = 'NRP001';
            }
            $peserta->name = $peserta->name ?: 'Peserta Magang';
            $peserta->role = User::ROLE_PESERTA;
            $peserta->password = 'password';
            $peserta->save();
        }

        $program = Program::query()->firstOrCreate(
            ['name' => 'Program Magang 2026'],
            [
                'description' => 'Contoh program untuk demo UI.',
                'start_date' => now()->startOfMonth(),
                'end_date' => now()->addMonths(3)->endOfMonth(),
                'is_active' => true,
            ]
        );

        $divisiIt = Division::query()->firstOrCreate(
            ['code' => 'IT'],
            ['name' => 'Divisi IT', 'is_active' => true]
        );

        $divisiHr = Division::query()->firstOrCreate(
            ['code' => 'HR'],
            ['name' => 'Divisi HR', 'is_active' => true]
        );

        Internship::query()->firstOrCreate(
            [
                'program_id' => $program->id,
                'participant_id' => $peserta->id,
            ],
            [
                'division_id' => $divisiIt->id,
                'supervisor_id' => $pembimbing->id,
                'institution' => 'ITS',
                'company' => 'PT Contoh Teknologi',
                'department' => 'Engineering',
                'position' => 'Web Developer',
                'status' => 'active',
                'start_date' => now()->startOfMonth(),
                'end_date' => now()->addMonths(2)->endOfMonth(),
            ]
        );

        InternshipRequest::query()->firstOrCreate(
            [
                'participant_id' => $peserta->id,
                'status' => 'pending',
            ],
            [
                'program_id' => $program->id,
                'division_id' => $divisiHr->id,
                'desired_company' => 'PT Contoh Teknologi',
                'desired_position' => 'Data Analyst',
                'note' => 'Saya ingin magang di divisi HR untuk belajar analisis data.',
            ]
        );

        UserNotification::query()->firstOrCreate(
            [
                'user_id' => $peserta->id,
                'type' => 'system',
                'title' => 'Selamat datang',
            ],
            [
                'body' => 'Akun demo berhasil dibuat. Silakan isi logbook dan absensi.',
                'data' => ['source' => 'DatabaseSeeder'],
            ]
        );
    }
}
