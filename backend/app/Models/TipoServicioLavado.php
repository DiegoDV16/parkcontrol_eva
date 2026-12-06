<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TipoServicioLavado extends Model
{
    use AtributosOracle;

    protected $table = 'tipo_servicio_lavado';

    protected $primaryKey = 'idTipoServicioLavado';

    public $timestamps = false;

    protected $fillable = ['codigo', 'nombre', 'descripcion', 'activo', 'orden'];

    public function tarifas(): HasMany
    {
        return $this->hasMany(TarifaServicioLavado::class, 'idTipoServicioLavado', 'idTipoServicioLavado');
    }
}
