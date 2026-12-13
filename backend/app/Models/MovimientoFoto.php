<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MovimientoFoto extends Model
{
    use AtributosOracle;

    protected $table = 'movimiento_foto';

    protected $primaryKey = 'idFoto';

    public $timestamps = false;

    protected $fillable = [
        'idMovimiento',
        'ruta',
        'momento',
        'deteccionesJson',
        'modelo',
        'ancho',
        'alto',
        'ms',
    ];

    protected $casts = [
        'ancho' => 'integer',
        'alto' => 'integer',
        'ms' => 'float',
    ];

    public function movimiento(): BelongsTo
    {
        return $this->belongsTo(MovimientoMensual::class, 'idMovimiento', 'idMovimiento');
    }
}
