<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('copy_entries', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('group')->index();
            $table->text('id_text');
            $table->text('en_text');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('copy_entries');
    }
};
