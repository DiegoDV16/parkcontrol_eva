<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TipoVehiculo extends Model
{
    use AtributosOracle;

    protected $table = 'tipovehiculo';

    protected $primaryKey = 'idTipoVehiculo';

    public $timestamps = false;

    protected $fillable = ['tipoVehiculo', 'idCategoriaServicio'];

    public function categoriaServicio(): BelongsTo
    {
        return $this->belongsTo(CategoriaServicio::class, 'idCategoriaServicio', 'idCategoriaServicio');
    }
}
