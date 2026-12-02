<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tipovehiculo', function (Blueprint $table): void {
            $table->string('tipoVehiculo', 40)->change();
        });
    }

    public function down(): void
    {
        Schema::table('tipovehiculo', function (Blueprint $table): void {
            $table->string('tipoVehiculo', 15)->change();
        });
    }
};
