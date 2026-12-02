<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;

class Cliente extends Model
{
    use AtributosOracle;

    protected $table = 'cliente';

    protected $primaryKey = 'idCliente';

    public $timestamps = false;

    protected $fillable = [
        'rut',
        'nombres',
        'apellidoPaterno',
        'apellidoMaterno',
        'telefono',
        'correo',
        'estado',
    ];
}
