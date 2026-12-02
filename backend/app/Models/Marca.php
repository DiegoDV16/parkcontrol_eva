<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Marca extends Model
{
    use AtributosOracle;

    protected $table = 'marca';

    protected $primaryKey = 'idMarca';

    public $timestamps = false;

    protected $fillable = ['marca'];

    public function modelos(): HasMany
    {
        return $this->hasMany(Modelo::class, 'idMarca', 'idMarca');
    }
}
