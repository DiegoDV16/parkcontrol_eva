<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categoria_servicio', function (Blueprint $table): void {
            $table->increments('idCategoriaServicio');
            $table->string('categoria', 60)->unique();
            $table->timestamp('creadoEn')->useCurrent();
        });

        Schema::create('tarifa_servicio', function (Blueprint $table): void {
            $table->increments('idTarifaServicio');
            $table->unsignedInteger('idCategoriaServicio');
            $table->decimal('precioNormal', 10, 2);
            $table->decimal('precioMuySucio', 10, 2)->nullable();
            $table->boolean('activo')->default(true);

            $table->unique('idCategoriaServicio');
            $table->foreign('idCategoriaServicio')
                ->references('idCategoriaServicio')
                ->on('categoria_servicio')
                ->onDelete('cascade');
        });

        Schema::table('tipovehiculo', function (Blueprint $table): void {
            $table->unsignedInteger('idCategoriaServicio')->nullable()->after('tipoVehiculo');
            $table->foreign('idCategoriaServicio')
                ->references('idCategoriaServicio')
                ->on('categoria_servicio')
                ->onDelete('set null');
        });

        Schema::table('ingreso', function (Blueprint $table): void {
            $table->unsignedInteger('idCategoriaServicio')->nullable()->after('idServicioExtra');
            $table->boolean('muySucio')->default(false)->after('idCategoriaServicio');
            $table->decimal('precioServicio', 10, 2)->nullable()->after('muySucio');

            $table->foreign('idCategoriaServicio')
                ->references('idCategoriaServicio')
                ->on('categoria_servicio')
                ->onDelete('set null');
        });

        Schema::create('ingreso_accesorio', function (Blueprint $table): void {
            $table->increments('idIngresoAccesorio');
            $table->integer('idIngreso');
            $table->integer('idServicioExtra');
            $table->unsignedInteger('cantidad')->default(1);
            $table->decimal('precioUnitario', 10, 2);
            $table->decimal('subtotal', 10, 2);

            $table->unique(['idIngreso', 'idServicioExtra']);
            $table->foreign('idIngreso')
                ->references('idIngreso')
                ->on('ingreso')
                ->onDelete('cascade');
            $table->foreign('idServicioExtra')
                ->references('idServicioExtra')
                ->on('servicioextra')
                ->onDelete('restrict');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ingreso_accesorio');

        Schema::table('ingreso', function (Blueprint $table): void {
            $table->dropForeign(['idCategoriaServicio']);
            $table->dropColumn(['idCategoriaServicio', 'muySucio', 'precioServicio']);
        });

        Schema::table('tipovehiculo', function (Blueprint $table): void {
            $table->dropForeign(['idCategoriaServicio']);
            $table->dropColumn('idCategoriaServicio');
        });

        Schema::dropIfExists('tarifa_servicio');
        Schema::dropIfExists('categoria_servicio');
    }
};
