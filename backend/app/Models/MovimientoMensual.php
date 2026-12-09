<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MovimientoMensual extends Model
{
    use AtributosOracle;

    protected $table = 'movimiento_mensual';

    protected $primaryKey = 'idMovimiento';

    public $timestamps = false;

    protected $fillable = [
        'idSuscripcion',
        'fechaIngreso',
        'horaIngreso',
        'fechaSalida',
        'horaSalida',
    ];

    public function getFechaIngresoAttribute($value): ?string
    {
        return $this->normalizarFecha($value);
    }

    public function getFechaSalidaAttribute($value): ?string
    {
        return $this->normalizarFecha($value);
    }

    public function getEstaDentroAttribute(): bool
    {
        return $this->fechaSalida === null;
    }

    public function suscripcion(): BelongsTo
    {
        return $this->belongsTo(SuscripcionMensual::class, 'idSuscripcion', 'idSuscripcion');
    }

    public function fotos(): HasMany
    {
        return $this->hasMany(MovimientoFoto::class, 'idMovimiento', 'idMovimiento')->orderBy('idFoto');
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
