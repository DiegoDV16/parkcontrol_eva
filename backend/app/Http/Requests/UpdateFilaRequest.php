<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateFilaRequest extends FormRequest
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
            'capacidadTotal' => ['required', 'integer', 'min:1', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'capacidadTotal.required' => 'Ingresa la capacidad de la fila.',
            'capacidadTotal.integer' => 'La capacidad debe ser un número entero.',
            'capacidadTotal.min' => 'La capacidad debe ser al menos 1.',
            'capacidadTotal.max' => 'La capacidad no puede superar 500 vehículos.',
        ];
    }
}
