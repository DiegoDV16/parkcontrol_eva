<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CobrarIngresoRequest extends FormRequest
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
            'fechaRegreso' => ['required', 'date'],
            'horaRegreso' => ['required', 'date_format:H:i'],
            'metodo' => ['required', 'in:debito,credito,transferencia'],
            'referencia' => ['nullable', 'string', 'max:50'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'fechaRegreso.required' => 'Indica la fecha de llegada del vehículo.',
            'fechaRegreso.date' => 'La fecha de llegada no es válida.',
            'horaRegreso.required' => 'Indica la hora de llegada del vehículo.',
            'horaRegreso.date_format' => 'La hora de llegada debe tener el formato HH:MM.',
            'metodo.required' => 'Selecciona el método de pago.',
            'metodo.in' => 'Selecciona un método de pago válido.',
            'referencia.max' => 'La referencia no puede superar los 50 caracteres.',
        ];
    }
}
