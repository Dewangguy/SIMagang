<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LogbookEntry extends Model
{
    use HasFactory;

    protected $table = 'logbook_entries';

    protected $fillable = [
        'user_id',
        'date',
        'start_time',
        'end_time',
        'category',
        'activity',
        'attachments',
        'status',
        'submitted_at',
        'reviewed_by',
        'reviewed_at',
        'supervisor_comment',
    ];

    protected $casts = [
        'date' => 'date',
        'attachments' => 'array',
        'submitted_at' => 'datetime',
        'reviewed_at' => 'datetime',
    ];

    public function toApi(): array
    {
        $start = is_string($this->start_time) ? substr($this->start_time, 0, 5) : $this->start_time;
        $end = is_string($this->end_time) ? substr($this->end_time, 0, 5) : $this->end_time;

        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'date' => $this->date?->toDateString(),
            'start' => $start,
            'end' => $end,
            'category' => $this->category,
            'activity' => $this->activity,
            'attachments' => $this->attachments ?? [],
            'status' => $this->status,
            'submittedAt' => $this->submitted_at?->toISOString(),
            'reviewedBy' => $this->reviewed_by,
            'reviewedAt' => $this->reviewed_at?->toISOString(),
            'supervisorComment' => $this->supervisor_comment,
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
