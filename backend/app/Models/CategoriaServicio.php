<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class CategoriaServicio extends Model
{
    use AtributosOracle;

    protected $table = 'categoria_servicio';

    protected $primaryKey = 'idCategoriaServicio';

    public $timestamps = false;

    protected $fillable = ['categoria'];

    public function tarifa(): HasOne
    {
        return $this->hasOne(TarifaServicio::class, 'idCategoriaServicio', 'idCategoriaServicio');
    }

    public function tiposVehiculo(): HasMany
    {
        return $this->hasMany(TipoVehiculo::class, 'idCategoriaServicio', 'idCategoriaServicio');
    }
}
