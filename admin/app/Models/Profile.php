<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Profile extends Model
{
    protected $fillable = [
        'name', 'username', 'roles', 'tagline', 'location', 'status', 'about',
        'email', 'github', 'linkedin', 'whatsapp', 'photo',
    ];

    protected function casts(): array
    {
        return [
            'roles' => 'array',
            'about' => 'array',
        ];
    }
}
