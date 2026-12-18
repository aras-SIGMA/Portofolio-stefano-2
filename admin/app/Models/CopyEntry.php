<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CopyEntry extends Model
{
    protected $fillable = ['key', 'group', 'id_text', 'en_text'];
}
