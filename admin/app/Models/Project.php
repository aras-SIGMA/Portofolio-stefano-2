<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'name', 'description', 'problem', 'solution', 'result', 'language', 'demo', 'download_url', 'platform', 'repo', 'featured', 'sort_order', 'thumbnail',
    ];

    protected function casts(): array
    {
        return [
            'featured' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
