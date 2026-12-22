<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MonthlyReport extends Model
{
    protected $fillable = [
        'month',
        'markdown',
        'csv',
        'stats',
    ];

    protected $casts = [
        'stats' => 'array',
    ];
}
