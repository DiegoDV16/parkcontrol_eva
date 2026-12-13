<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MovimientoMensualResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $suscripcion = $this->suscripcion;

        return [
            'idMovimiento' => (int) $this->idMovimiento,
            'fechaIngreso' => $this->fechaIngreso,
            'horaIngreso' => $this->horaIngreso,
            'fechaSalida' => $this->fechaSalida,
            'horaSalida' => $this->horaSalida,
            'estado' => $this->esta_dentro ? 'dentro' : 'fuera',
            'creadoEn' => $this->creadoEn,
            'suscripcion' => [
                'idSuscripcion' => (int) $this->idSuscripcion,
                'fechaInicio' => $suscripcion?->fechaInicio,
                'fechaFin' => $suscripcion?->fechaFin,
            ],
            'cliente' => [
                'idCliente' => (int) ($suscripcion?->idCliente ?? 0),
                'rut' => $suscripcion?->cliente?->rut,
                'nombre' => trim(implode(' ', array_filter([
                    $suscripcion?->cliente?->nombres,
                    $suscripcion?->cliente?->apellidoPaterno,
                    $suscripcion?->cliente?->apellidoMaterno,
                ]))),
                'telefono' => $suscripcion?->cliente?->telefono,
            ],
            'vehiculo' => [
                'idVehiculo' => (int) ($suscripcion?->idVehiculo ?? 0),
                'patente' => $suscripcion?->vehiculo?->patente,
                'marca' => $suscripcion?->vehiculo?->modelo?->marca?->marca,
                'modelo' => $suscripcion?->vehiculo?->modelo?->modelo,
            ],
            'fotos' => $this->whenLoaded('fotos', fn () => $this->fotos->map(fn ($foto) => [
                'idFoto' => (int) $foto->idFoto,
                'url' => '/storage/'.$foto->ruta,
                'momento' => $foto->momento,
                'modelo' => $foto->modelo,
                'ancho' => $foto->ancho,
                'alto' => $foto->alto,
                'ms' => $foto->ms,
                'detecciones' => $foto->deteccionesJson
                    ? json_decode($foto->deteccionesJson, true)
                    : [],
            ])->values()),
        ];
    }
}
