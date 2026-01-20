<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'internship_id',
        'created_by',
        'title',
        'description',
        'due_date',
        'status',
        'priority',
        'meta',
    ];

    protected $casts = [
        'due_date' => 'date',
        'meta' => 'array',
    ];

    public function internship()
    {
        return $this->belongsTo(Internship::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function toApi(): array
    {
        return [
            'id' => $this->id,
            'internshipId' => $this->internship_id,
            'title' => $this->title,
            'description' => $this->description,
            'dueDate' => $this->due_date?->toDateString(),
            'status' => $this->status,
            'priority' => $this->priority,
            'meta' => $this->meta ?? [],
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
