<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TarifaServicioLavado extends Model
{
    use AtributosOracle;

    protected $table = 'tarifa_servicio_lavado';

    protected $primaryKey = 'idTarifaServicioLavado';

    public $timestamps = false;

    protected $fillable = [
        'idCategoriaServicio',
        'idTipoServicioLavado',
        'precioNormal',
        'precioMuySucio',
        'activo',
    ];

    public function categoriaServicio(): BelongsTo
    {
        return $this->belongsTo(CategoriaServicio::class, 'idCategoriaServicio', 'idCategoriaServicio');
    }

    public function tipoServicioLavado(): BelongsTo
    {
        return $this->belongsTo(TipoServicioLavado::class, 'idTipoServicioLavado', 'idTipoServicioLavado');
    }
}
