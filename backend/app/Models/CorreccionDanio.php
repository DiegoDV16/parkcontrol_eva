<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class CorreccionDanio extends Model
{
    protected $connection = 'mongodb';

    protected $table = 'correcciones_danio';

    protected $fillable = [
        'idFoto',
        'idIngreso',
        'idUsuario',
        'modelo',
        'ruta',
        'accion',
        'claseOriginal',
        'claseCorregida',
        'parte',
        'bbox',
        'confianza',
        'nota',
    ];
}
