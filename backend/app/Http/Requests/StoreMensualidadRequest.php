<?php

namespace App\Http\Requests;

use App\Support\Rut;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

class StoreMensualidadRequest extends FormRequest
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
            'rut' => [
                'required',
                'string',
                'max:13',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! Rut::valido((string) $value)) {
                        $fail('El RUT no es válido.');
                    }
                },
            ],
            'nombres' => ['required', 'string', 'max:65'],
            'apellidoPaterno' => ['required', 'string', 'max:30'],
            'apellidoMaterno' => ['nullable', 'string', 'max:30'],
            'telefono' => ['nullable', 'string', 'max:13'],
            'correo' => ['nullable', 'email', 'max:65'],
            'patente' => [
                'required',
                'string',
                'max:7',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $patente = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) $value) ?? '');
                    if (! preg_match('/^[A-Z]{2,4}\d{2,4}$/', $patente)) {
                        $fail('La patente no es válida (formato AB1234 o BBBB12).');
                    }
                },
            ],
            'idModelo' => ['required', 'integer', 'exists:modelo,idModelo'],
            'fechaInicio' => ['required', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'rut.required' => 'Ingresa el RUT del cliente.',
            'nombres.required' => 'Ingresa el nombre del cliente.',
            'apellidoPaterno.required' => 'Ingresa el apellido paterno.',
            'correo.email' => 'Ingresa un correo electrónico válido.',
            'patente.required' => 'Ingresa la patente del vehículo.',
            'idModelo.required' => 'Selecciona la marca y el modelo.',
            'idModelo.exists' => 'El modelo seleccionado no está disponible.',
            'fechaInicio.required' => 'Indica la fecha de inicio de la mensualidad.',
            'fechaInicio.date' => 'La fecha de inicio no es válida.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'rut' => Rut::normalizar((string) $this->input('rut', '')),
            'patente' => strtoupper(
                preg_replace('/[^A-Za-z0-9]/', '', (string) $this->input('patente', '')) ?? ''
            ),
        ]);
    }
}
