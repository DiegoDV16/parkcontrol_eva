<?php

namespace App\Models;

use App\Models\Concerns\AtributosOracle;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Usuario extends Authenticatable
{
    use AtributosOracle;

    use HasApiTokens;

    protected $table = 'usuario';

    protected $primaryKey = 'idUsuario';

    public $incrementing = true;

    public $timestamps = false;

    protected $hidden = [
        'contrasena',
    ];

    protected $fillable = [
        'idRol',
        'rut',
        'nombres',
        'apellidoPaterno',
        'apellidoMaterno',
        'correo',
        'contrasena',
        'estado',
        'intentosFallidos',
        'bloqueado',
        'bloqueadoEn',
        'ultimoAcceso',
    ];

    protected $casts = [
        'intentosFallidos' => 'integer',
        'bloqueado' => 'integer',
    ];

    public function rol(): BelongsTo
    {
        return $this->belongsTo(Rol::class, 'idRol', 'idRol');
    }

    /**
     * Laravel valida la contraseña contra esta columna.
     */
    public function getAuthPassword(): string
    {
        return (string) $this->contrasena;
    }

    public function estaActivo(): bool
    {
        return (int) $this->estado === 1;
    }

    public function estaBloqueado(): bool
    {
        return (int) $this->bloqueado === 1;
    }

    public function intentosRestantes(): int
    {
        return max(0, 3 - (int) $this->intentosFallidos);
    }
}
