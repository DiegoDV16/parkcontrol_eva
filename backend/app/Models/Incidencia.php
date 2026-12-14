<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Incidencia extends Model
{
    protected $connection = 'mongodb';

    protected $table = 'incidencias';

    protected $fillable = [
        'tipo',
        'gravedad',
        'estado',
        'patente',
        'fila',
        'fechaEvento',
        'descripcion',
        'reportadoPor',
        'fotos',
    ];
}
