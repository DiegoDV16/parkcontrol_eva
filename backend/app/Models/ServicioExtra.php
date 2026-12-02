<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;

class ServicioExtra extends Model
{
    use AtributosOracle;

    protected $table = 'servicioextra';

    protected $primaryKey = 'idServicioExtra';

    public $timestamps = false;

    protected $fillable = ['servicioExtra', 'valor', 'activo'];
}
