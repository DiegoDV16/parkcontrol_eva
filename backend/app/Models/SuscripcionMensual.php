<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SuscripcionMensual extends Model
{
    use AtributosOracle;

    protected $table = 'suscripcion_mensual';

    protected $primaryKey = 'idSuscripcion';

    public $timestamps = false;

    protected $fillable = [
        'idCliente',
        'idVehiculo',
        'fechaInicio',
        'fechaFin',
        'monto',
        'estado',
    ];

    protected $casts = [
        'monto' => 'float',
    ];

    public function getFechaInicioAttribute($value): ?string
    {
        return $this->normalizarFecha($value);
    }

    public function getFechaFinAttribute($value): ?string
    {
        return $this->normalizarFecha($value);
    }

    public function getEstadoCalculadoAttribute(): string
    {
        if ($this->estado === 'cancelada') {
            return 'cancelada';
        }

        if (! $this->fechaFin) {
            return 'vencida';
        }

        return Carbon::parse($this->fechaFin)->endOfDay()->isFuture() ? 'activa' : 'vencida';
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class, 'idCliente', 'idCliente');
    }

    public function vehiculo(): BelongsTo
    {
        return $this->belongsTo(Vehiculo::class, 'idVehiculo', 'idVehiculo');
    }

    private function normalizarFecha($value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        return substr((string) $value, 0, 10);
    }
}
