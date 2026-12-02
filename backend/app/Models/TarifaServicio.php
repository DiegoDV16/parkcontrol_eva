<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TarifaServicio extends Model
{
    use AtributosOracle;

    protected $table = 'tarifa_servicio';

    protected $primaryKey = 'idTarifaServicio';

    public $timestamps = false;

    protected $fillable = ['idCategoriaServicio', 'precioNormal', 'precioMuySucio', 'activo'];

    protected $casts = [
        'precioNormal' => 'float',
        'precioMuySucio' => 'float',
        'activo' => 'bool',
    ];

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(CategoriaServicio::class, 'idCategoriaServicio', 'idCategoriaServicio');
    }
}
