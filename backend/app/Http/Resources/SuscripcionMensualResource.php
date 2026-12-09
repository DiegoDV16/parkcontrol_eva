<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SuscripcionMensualResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $hoy = Carbon::today();
        $fin = $this->fechaFin ? Carbon::parse($this->fechaFin)->startOfDay() : null;
        $diasRestantes = $fin ? max(0, (int) $hoy->diffInDays($fin, false) + 1) : 0;

        return [
            'idSuscripcion' => (int) $this->idSuscripcion,
            'idCliente' => (int) $this->idCliente,
            'idVehiculo' => (int) $this->idVehiculo,
            'fechaInicio' => $this->fechaInicio,
            'fechaFin' => $this->fechaFin,
            'monto' => (float) $this->monto,
            'estado' => $this->estado_calculado,
            'diasRestantes' => $this->estado_calculado === 'activa' ? $diasRestantes : 0,
            'creadoEn' => $this->creadoEn,
            'cliente' => [
                'idCliente' => (int) $this->idCliente,
                'rut' => $this->cliente?->rut,
                'nombres' => $this->cliente?->nombres,
                'apellidoPaterno' => $this->cliente?->apellidoPaterno,
                'apellidoMaterno' => $this->cliente?->apellidoMaterno,
                'nombre' => trim(implode(' ', array_filter([
                    $this->cliente?->nombres,
                    $this->cliente?->apellidoPaterno,
                    $this->cliente?->apellidoMaterno,
                ]))),
                'telefono' => $this->cliente?->telefono,
                'correo' => $this->cliente?->correo,
            ],
            'vehiculo' => [
                'idVehiculo' => (int) $this->idVehiculo,
                'patente' => $this->vehiculo?->patente,
                'marca' => $this->vehiculo?->modelo?->marca?->marca,
                'modelo' => $this->vehiculo?->modelo?->modelo,
                'tipo' => $this->vehiculo?->tipo?->tipoVehiculo,
            ],
        ];
    }
}
