<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMovimientoRequest extends FormRequest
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
            'idSuscripcion' => ['required', 'integer', 'exists:suscripcion_mensual,idSuscripcion'],
            'fechaIngreso' => ['required', 'date'],
            'horaIngreso' => ['required', 'date_format:H:i'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'idSuscripcion.required' => 'Selecciona el cliente mensual.',
            'idSuscripcion.exists' => 'La mensualidad seleccionada no está disponible.',
            'fechaIngreso.required' => 'Indica la fecha de ingreso.',
            'fechaIngreso.date' => 'La fecha de ingreso no es válida.',
            'horaIngreso.required' => 'Indica la hora de ingreso.',
            'horaIngreso.date_format' => 'La hora de ingreso debe tener el formato HH:MM.',
        ];
    }
}
