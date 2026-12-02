<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IngresoAccesorio extends Model
{
    protected $table = 'ingreso_accesorio';

    protected $primaryKey = 'idIngresoAccesorio';

    public $timestamps = false;

    protected $fillable = [
        'idIngreso',
        'idServicioExtra',
        'cantidad',
        'precioUnitario',
        'subtotal',
    ];

    protected $casts = [
        'cantidad' => 'int',
        'precioUnitario' => 'float',
        'subtotal' => 'float',
    ];

    public function servicio(): BelongsTo
    {
        return $this->belongsTo(ServicioExtra::class, 'idServicioExtra', 'idServicioExtra');
    }
}
