<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InternshipRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'participant_id',
        'program_id',
        'division_id',
        'desired_company',
        'desired_position',
        'note',
        'status',
        'reviewed_by',
        'reviewed_at',
        'review_note',
        'approved_internship_id',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
    ];

    public function participant()
    {
        return $this->belongsTo(User::class, 'participant_id');
    }

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function division()
    {
        return $this->belongsTo(Division::class);
    }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'participantId' => $this->participant_id,
            'programId' => $this->program_id,
            'divisionId' => $this->division_id,
            'desiredCompany' => $this->desired_company,
            'desiredPosition' => $this->desired_position,
            'note' => $this->note,
            'status' => $this->status,
            'reviewedBy' => $this->reviewed_by,
            'reviewedAt' => $this->reviewed_at?->toISOString(),
            'reviewNote' => $this->review_note,
            'approvedInternshipId' => $this->approved_internship_id,
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
