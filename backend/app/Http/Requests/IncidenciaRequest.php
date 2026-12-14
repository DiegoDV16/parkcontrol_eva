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
            'fotos' => ['nullable', 'array', 'max:5'],
            'fotos.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
            'fotosEliminar' => ['nullable', 'array'],
            'fotosEliminar.*' => ['string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'tipo.required' => 'Selecciona el tipo de incidencia.',
            'tipo.in' => 'Selecciona un tipo de incidencia válido.',
            'gravedad.required' => 'Selecciona la gravedad de la incidencia.',
            'gravedad.in' => 'Selecciona una gravedad válida.',
            'estado.in' => 'Selecciona un estado válido.',
            'fechaEvento.required' => 'Indica la fecha del evento.',
            'fechaEvento.date' => 'La fecha del evento no es válida.',
            'descripcion.required' => 'Describe brevemente lo que ocurrió.',
            'descripcion.max' => 'La descripción no puede superar los 1000 caracteres.',
            'fotos.max' => 'Puedes adjuntar como máximo 5 fotos.',
            'fotos.*.image' => 'Cada adjunto debe ser una imagen.',
            'fotos.*.mimes' => 'Las fotos deben ser JPG, PNG o WEBP.',
            'fotos.*.max' => 'Cada foto no puede superar los 10 MB.',
        ];
    }
}
