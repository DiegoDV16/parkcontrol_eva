<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class InferenciaDanio extends Model
{
    protected $connection = 'mongodb';

    protected $table = 'inferencias_danio';

    protected $fillable = [
        'idFoto',
        'idIngreso',
        'modelo',
        'ancho',
        'alto',
        'detecciones',
        'ms',
        'idUsuario',
    ];
}
