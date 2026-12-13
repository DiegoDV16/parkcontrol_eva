<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ingreso extends Model
{
    use AtributosOracle;

    protected $table = 'ingreso';

    protected $primaryKey = 'idIngreso';

    public $timestamps = false;

    protected $guarded = [];

    protected $casts = [
        'muySucio' => 'bool',
        'precioServicio' => 'float',
        'retiraOtraPersona' => 'bool',
    ];

    public function getFechaInicioAttribute($value): ?string
    {
        return $this->normalizarFecha($value);
    }

    public function getFechaRegresoAttribute($value): ?string
    {
        return $this->normalizarFecha($value);
    }

    public function getFechaTerminoAttribute($value): ?string
    {
        return $this->normalizarFecha($value);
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

    public function categoriaServicio(): BelongsTo
    {
        return $this->belongsTo(CategoriaServicio::class, 'idCategoriaServicio', 'idCategoriaServicio');
    }

    public function tipoServicioLavado(): BelongsTo
    {
        return $this->belongsTo(TipoServicioLavado::class, 'idTipoServicioLavado', 'idTipoServicioLavado');
    }

    public function accesorios(): HasMany
    {
        return $this->hasMany(IngresoAccesorio::class, 'idIngreso', 'idIngreso');
    }

    public function fotos(): HasMany
    {
        return $this->hasMany(InspeccionFoto::class, 'idIngreso', 'idIngreso');
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class, 'idCliente', 'idCliente');
    }

    public function vehiculo(): BelongsTo
    {
        return $this->belongsTo(Vehiculo::class, 'idVehiculo', 'idVehiculo');
    }

    public function fila(): BelongsTo
    {
        return $this->belongsTo(Fila::class, 'idFilaEstacionamiento', 'idFila');
    }

    public function servicio(): BelongsTo
    {
        return $this->belongsTo(ServicioExtra::class, 'idServicioExtra', 'idServicioExtra');
    }
}
