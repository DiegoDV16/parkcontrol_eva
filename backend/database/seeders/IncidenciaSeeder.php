<?php

namespace Database\Seeders;

use App\Models\Incidencia;
use Illuminate\Database\Seeder;

class IncidenciaSeeder extends Seeder
{
    public function run(): void
    {
        if (Incidencia::count() > 0) {
            return;
        }

        Incidencia::create([
            'tipo' => 'vehiculo',
            'gravedad' => 'media',
            'estado' => 'abierta',
            'patente' => 'TST789',
            'fila' => 'A',
            'fechaEvento' => now()->toDateString(),
            'descripcion' => 'Rayón superficial en la puerta delantera derecha detectado al recibir el vehículo.',
            'reportadoPor' => ['idUsuario' => 2, 'nombre' => 'Recepcionista ParkControl'],
        ]);

        Incidencia::create([
            'tipo' => 'seguridad',
            'gravedad' => 'alta',
            'estado' => 'en_revision',
            'patente' => null,
            'fila' => 'SEGUNDO PATIO',
            'fechaEvento' => now()->subDay()->toDateString(),
            'descripcion' => 'Luminaria intermitente en el acceso al segundo patio; se solicita revisión eléctrica.',
            'reportadoPor' => ['idUsuario' => 3, 'nombre' => 'Jefatura ParkControl'],
        ]);

        Incidencia::create([
            'tipo' => 'limpieza',
            'gravedad' => 'baja',
            'estado' => 'resuelta',
            'patente' => 'BBBB12',
            'fila' => 'E',
            'fechaEvento' => now()->subDays(2)->toDateString(),
            'descripcion' => 'Derrame menor de aceite limpiado y señalizado en la fila E.',
            'reportadoPor' => ['idUsuario' => 1, 'nombre' => 'Administrador ParkControl'],
        ]);
    }
}
