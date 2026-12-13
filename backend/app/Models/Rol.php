<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Rol extends Model
{
    use AtributosOracle;

    protected $table = 'rol';

    protected $primaryKey = 'idRol';

    public $timestamps = false;

    protected $fillable = ['rol', 'descripcion', 'nivelAcceso'];

    public function usuarios(): HasMany
    {
        return $this->hasMany(Usuario::class, 'idRol', 'idRol');
    }
}
