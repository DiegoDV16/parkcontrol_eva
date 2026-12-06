<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Modelo extends Model
{
    use AtributosOracle;

    protected $table = 'modelo';

    protected $primaryKey = 'idModelo';

    public $timestamps = false;

    protected $fillable = ['idMarca', 'modelo', 'idTipoVehiculo', 'idCategoriaServicio'];

    public function marca(): BelongsTo
    {
        return $this->belongsTo(Marca::class, 'idMarca', 'idMarca');
    }

    public function tipo(): BelongsTo
    {
        return $this->belongsTo(TipoVehiculo::class, 'idTipoVehiculo', 'idTipoVehiculo');
    }

    public function categoriaServicio(): BelongsTo
    {
        return $this->belongsTo(CategoriaServicio::class, 'idCategoriaServicio', 'idCategoriaServicio');
    }
}
