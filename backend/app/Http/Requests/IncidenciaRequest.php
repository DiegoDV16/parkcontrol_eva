<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class IncidenciaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'tipo' => ['required', 'in:danio,limpieza,seguridad,vehiculo,otro'],
            'gravedad' => ['required', 'in:baja,media,alta'],
            'estado' => ['nullable', 'in:abierta,en_revision,resuelta'],
            'patente' => ['nullable', 'string', 'max:7'],
            'fila' => ['nullable', 'string', 'max:15'],
            'fechaEvento' => ['required', 'date'],
            'descripcion' => ['required', 'string', 'max:1000'],
        ];
    }
}
