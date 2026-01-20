<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Internship extends Model
{
    use HasFactory;

    protected $fillable = [
        'program_id',
        'division_id',
        'participant_id',
        'supervisor_id',
        'institution',
        'company',
        'department',
        'position',
        'start_date',
        'end_date',
        'status',
        'meta',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'meta' => 'array',
    ];

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function division()
    {
        return $this->belongsTo(Division::class);
    }

    public function participant()
    {
        return $this->belongsTo(User::class, 'participant_id');
    }

    public function supervisor()
    {
        return $this->belongsTo(User::class, 'supervisor_id');
    }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'programId' => $this->program_id,
            'divisionId' => $this->division_id,
            'participantId' => $this->participant_id,
            'supervisorId' => $this->supervisor_id,
            'institution' => $this->institution,
            'company' => $this->company,
            'department' => $this->department,
            'position' => $this->position,
            'startDate' => $this->start_date?->toDateString(),
            'endDate' => $this->end_date?->toDateString(),
            'status' => $this->status,
            'meta' => $this->meta ?? [],
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
