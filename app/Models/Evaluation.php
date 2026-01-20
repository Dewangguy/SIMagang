<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Evaluation extends Model
{
    use HasFactory;

    protected $fillable = [
        'internship_id',
        'evaluator_id',
        'period',
        'scores',
        'comment',
        'status',
        'submitted_at',
    ];

    protected $casts = [
        'scores' => 'array',
        'submitted_at' => 'datetime',
    ];

    public function internship()
    {
        return $this->belongsTo(Internship::class);
    }
}
