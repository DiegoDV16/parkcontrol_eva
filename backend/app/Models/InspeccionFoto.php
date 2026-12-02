<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InspeccionFoto extends Model
{
    use AtributosOracle;

    protected $table = 'inspeccion_foto';

    protected $primaryKey = 'idFoto';

    public $timestamps = false;

    protected $fillable = ['idIngreso', 'ruta'];

    public function ingreso(): BelongsTo
    {
        return $this->belongsTo(Ingreso::class, 'idIngreso', 'idIngreso');
    }
}
