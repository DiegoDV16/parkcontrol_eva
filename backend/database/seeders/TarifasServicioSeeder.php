<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TarifasServicioSeeder extends Seeder
{
    public function run(): void
    {
        $categorias = [
            'CITY CAR' => [11000, 14000],
            'SEDAN' => [15000, 18000],
            'SUV, CAMIONETA Y JEEP (2 CORRIDAS)' => [18000, 20000],
            'JEEP Y SUV (3 CORRIDAS)' => [20000, 23000],
            'FORD 150' => [25000, 28000],
            'VAN' => [24000, 26000],
            'CARROCERIA CAMION' => [40000, null],
        ];

        $ids = [];

        foreach ($categorias as $categoria => [$normal, $muySucio]) {
            DB::table('categoria_servicio')->updateOrInsert(
                ['categoria' => $categoria],
                ['creadoEn' => now()],
            );

            $id = DB::table('categoria_servicio')
                ->where('categoria', $categoria)
                ->value('idCategoriaServicio');

            $ids[$categoria] = $id;

            DB::table('tarifa_servicio')->updateOrInsert(
                ['idCategoriaServicio' => $id],
                [
                    'precioNormal' => $normal,
                    'precioMuySucio' => $muySucio,
                    'activo' => 1,
                ],
            );
        }

        $tipos = [
            'SEDAN' => 'SEDAN',
            'HATCHBACK' => 'CITY CAR',
            'SUV' => 'SUV, CAMIONETA Y JEEP (2 CORRIDAS)',
            'CAMIONETA' => 'SUV, CAMIONETA Y JEEP (2 CORRIDAS)',
            'JEEP Y SUV 3 CORRIDAS' => 'JEEP Y SUV (3 CORRIDAS)',
            'FORD 150' => 'FORD 150',
            'VAN' => 'VAN',
            'CARROCERIA CAMION' => 'CARROCERIA CAMION',
        ];

        foreach ($tipos as $tipo => $categoria) {
            $existe = DB::table('tipovehiculo')->where('tipoVehiculo', $tipo)->exists();

            if ($existe) {
                DB::table('tipovehiculo')
                    ->where('tipoVehiculo', $tipo)
                    ->update(['idCategoriaServicio' => $ids[$categoria]]);
            } else {
                DB::table('tipovehiculo')->insert([
                    'tipoVehiculo' => $tipo,
                    'idCategoriaServicio' => $ids[$categoria],
                ]);
            }
        }

        // Los servicios antiguos dejan de ofrecerse; ahora el lavado se cobra por categoría.
        DB::table('servicioextra')->update(['activo' => 0]);

        DB::table('servicioextra')->updateOrInsert(
            ['servicioExtra' => 'Silla de bebé'],
            ['valor' => 13000, 'activo' => 1],
        );

        DB::table('servicioextra')->updateOrInsert(
            ['servicioExtra' => 'Alzadores'],
            ['valor' => 8000, 'activo' => 1],
        );
    }
}
