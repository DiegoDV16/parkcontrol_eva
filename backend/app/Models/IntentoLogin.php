<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;
use Illuminate\Database\Eloquent\Model;

class IntentoLogin extends Model
{
    use AtributosOracle;

    protected $table = 'intento_login';

    protected $primaryKey = 'idIntento';

    public $incrementing = true;

    public $timestamps = false;

    protected $fillable = [
        'idUsuario',
        'correo',
        'ip',
        'exitoso',
    ];

    protected $casts = [
        'exitoso' => 'integer',
    ];
}
