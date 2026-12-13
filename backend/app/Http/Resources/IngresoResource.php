<?php

namespace App\Http\Resources;

use App\Services\TarifaService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IngresoResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $inicio = Carbon::parse($this->fechaInicio.' '.$this->horaInicio);
        $horaTermino = (string) $this->horaTermino;
        $fin = $this->fechaTermino
            ? (strlen($horaTermino) > 8
                ? Carbon::parse($horaTermino)
                : Carbon::parse($this->fechaTermino.' '.$horaTermino))
            : ($this->fechaRegreso
                ? Carbon::parse($this->fechaRegreso.' '.($this->horaRegreso ?? '00:00'))
                : now());

        $minutos = max(1, (int) ceil($inicio->diffInMinutes($fin, true)));
        $dias = TarifaService::diasCobrables($minutos);

        $precioServicio = (float) ($this->precioServicio ?? 0);
        $accesoriosTotal = $this->relationLoaded('accesorios')
            ? (float) $this->accesorios->sum('subtotal')
            : 0.0;

        $monto = $this->estado === 'anulado'
            ? 0
            : ($this->estado === 'cerrado' && $this->montoTotal !== null
                ? (float) $this->montoTotal
                : TarifaService::total($minutos, $precioServicio, $accesoriosTotal));

        $servicios = [];
        if ($this->relationLoaded('tipoServicioLavado') && $this->tipoServicioLavado) {
            $servicios[] = $this->tipoServicioLavado->nombre;
        }
        if ($this->relationLoaded('servicio') && $this->servicio?->servicioExtra) {
            $servicios[] = $this->servicio->servicioExtra;
        }
        if ($this->relationLoaded('accesorios')) {
            foreach ($this->accesorios as $accesorio) {
                $nombre = $accesorio->relationLoaded('servicio')
                    ? $accesorio->servicio?->servicioExtra
                    : null;
                if ($nombre) {
                    $servicios[] = $nombre.' x'.$accesorio->cantidad;
                }
            }
        }
        $servicios = array_values(array_unique($servicios));

        return [
            'idIngreso' => (int) $this->idIngreso,
            'estado' => $this->estado,
            'fechaInicio' => $this->fechaInicio,
            'horaInicio' => $this->horaInicio,
            'fechaRegreso' => $this->fechaRegreso,
            'horaRegreso' => $this->horaRegreso,
            'fechaTermino' => $this->fechaTermino,
            'horaTermino' => $this->horaTermino,
            'numeroVuelo' => $this->numeroVuelo,
            'llaves' => (int) $this->llaves,
            'observacion' => $this->observacion,
            'fila' => $this->fila?->fila,
            'idFila' => (int) $this->idFilaEstacionamiento,
            'cliente' => [
                'idCliente' => (int) $this->idCliente,
                'rut' => $this->cliente?->rut,
                'nombre' => trim(implode(' ', array_filter([
                    $this->cliente?->nombres,
                    $this->cliente?->apellidoPaterno,
                    $this->cliente?->apellidoMaterno,
                ]))),
                'nombres' => $this->cliente?->nombres,
                'apellidoPaterno' => $this->cliente?->apellidoPaterno,
                'apellidoMaterno' => $this->cliente?->apellidoMaterno,
                'telefono' => $this->cliente?->telefono,
                'correo' => $this->cliente?->correo,
            ],
            'retiraOtraPersona' => (bool) $this->retiraOtraPersona,
            'personaRetira' => $this->retiraOtraPersona
                ? [
                    'rut' => $this->retiraRut,
                    'nombre' => trim(implode(' ', array_filter([
                        $this->retiraNombres,
                        $this->retiraApellidoPaterno,
                        $this->retiraApellidoMaterno,
                    ]))),
                    'nombres' => $this->retiraNombres,
                    'apellidoPaterno' => $this->retiraApellidoPaterno,
                    'apellidoMaterno' => $this->retiraApellidoMaterno,
                    'telefono' => $this->retiraTelefono,
                ]
                : null,
            'vehiculo' => [
                'idVehiculo' => (int) $this->idVehiculo,
                'patente' => $this->vehiculo?->patente,
                'marca' => $this->vehiculo?->modelo?->marca?->marca,
                'modelo' => $this->vehiculo?->modelo?->modelo,
                'tipo' => $this->vehiculo?->tipo?->tipoVehiculo,
            ],
            'servicio' => $this->relationLoaded('servicio')
                ? $this->servicio?->servicioExtra
                : null,
            'idTipoServicioLavado' => $this->idTipoServicioLavado !== null
                ? (int) $this->idTipoServicioLavado
                : null,
            'servicioLavado' => $this->whenLoaded(
                'tipoServicioLavado',
                fn () => $this->tipoServicioLavado?->nombre,
            ),
            'categoriaServicio' => $this->whenLoaded(
                'categoriaServicio',
                fn () => $this->categoriaServicio?->categoria,
            ),
            'muySucio' => (bool) $this->muySucio,
            'precioServicio' => $precioServicio,
            'accesorios' => $this->whenLoaded('accesorios', fn () => $this->accesorios->map(fn ($accesorio) => [
                'idServicioExtra' => (int) $accesorio->idServicioExtra,
                'nombre' => $accesorio->relationLoaded('servicio')
                    ? $accesorio->servicio?->servicioExtra
                    : null,
                'cantidad' => (int) $accesorio->cantidad,
                'precioUnitario' => (float) $accesorio->precioUnitario,
                'subtotal' => (float) $accesorio->subtotal,
            ])->values()),
            'accesoriosTotal' => $accesoriosTotal,
            'minutos' => $minutos,
            'dias' => $dias,
            'montoProyectado' => $monto,
            'montoTotal' => $this->montoTotal !== null ? (float) $this->montoTotal : null,
            'servicios' => $servicios,
            'fotosCount' => (int) ($this->fotos_count ?? 0),
            'inspeccionFotos' => $this->whenLoaded('fotos', fn () => $this->fotos->map(fn ($foto) => [
                'idFoto' => (int) $foto->idFoto,
                'url' => '/storage/'.$foto->ruta,
            ])->values()),
        ];
    }
}
