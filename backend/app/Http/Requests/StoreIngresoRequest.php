<?php

namespace App\Http\Requests;

use App\Support\Rut;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

class StoreIngresoRequest extends FormRequest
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

            'retiraOtraPersona' => ['boolean'],
            'retiraRut' => [
                'nullable',
                'required_if:retiraOtraPersona,1',
                'string',
                'max:13',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if ($value !== null && $value !== '' && ! Rut::valido((string) $value)) {
                        $fail('El RUT de quien retira no es válido.');
                    }
                },
            ],
            'retiraNombres' => ['nullable', 'required_if:retiraOtraPersona,1', 'string', 'max:65'],
            'retiraApellidoPaterno' => ['nullable', 'required_if:retiraOtraPersona,1', 'string', 'max:30'],
            'retiraApellidoMaterno' => ['nullable', 'string', 'max:30'],
            'retiraTelefono' => ['nullable', 'string', 'max:13'],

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

            'idFila' => ['required', 'integer', 'exists:fila,idFila'],
            'idTipoServicioLavado' => ['nullable', 'integer', 'exists:tipo_servicio_lavado,idTipoServicioLavado'],
            'muySucio' => ['boolean'],
            'accesorios' => ['nullable', 'array'],
            'accesorios.*.idServicioExtra' => ['required_with:accesorios', 'integer', 'distinct', 'exists:servicioextra,idServicioExtra'],
            'accesorios.*.cantidad' => ['required_with:accesorios', 'integer', 'min:1', 'max:10'],
            'idServicioExtra' => ['nullable', 'integer', 'exists:servicioextra,idServicioExtra'],

            'fechaInicio' => ['required', 'date'],
            'horaInicio' => ['required', 'date_format:H:i'],
            'fechaRegreso' => ['nullable', 'date', 'after_or_equal:fechaInicio'],
            'horaRegreso' => ['nullable', 'date_format:H:i'],
            'numeroVuelo' => ['nullable', 'string', 'max:12'],
            'llaves' => ['boolean'],
            'observacion' => ['nullable', 'string', 'max:500'],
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
            'apellidoPaterno.required' => 'Ingresa el apellido paterno del cliente.',
            'correo.email' => 'Ingresa un correo electrónico válido.',
            'retiraRut.required_if' => 'Ingresa el RUT de quien retira.',
            'retiraNombres.required_if' => 'Ingresa el nombre de quien retira.',
            'retiraApellidoPaterno.required_if' => 'Ingresa el apellido paterno de quien retira.',
            'patente.required' => 'Ingresa la patente del vehículo.',
            'idModelo.required' => 'Selecciona la marca y el modelo del vehículo.',
            'idModelo.exists' => 'El modelo seleccionado no está disponible.',
            'idFila.required' => 'Selecciona una fila para el vehículo.',
            'idFila.exists' => 'La fila seleccionada no está disponible.',
            'idTipoServicioLavado.exists' => 'Selecciona un servicio de lavado válido.',
            'fechaInicio.required' => 'Indica la fecha de ingreso.',
            'horaInicio.required' => 'Indica la hora de ingreso.',
            'fechaRegreso.after_or_equal' => 'La fecha de regreso no puede ser anterior a la fecha de ingreso.',
            'horaRegreso.date_format' => 'La hora de regreso debe tener el formato HH:MM.',
            'numeroVuelo.max' => 'El número de vuelo no puede superar los 12 caracteres.',
            'observacion.max' => 'Las observaciones no pueden superar los 500 caracteres.',
            'accesorios.*.cantidad.min' => 'La cantidad de cada accesorio debe ser al menos 1.',
            'accesorios.*.cantidad.max' => 'La cantidad de cada accesorio no puede superar 10.',
            'accesorios.*.idServicioExtra.exists' => 'Uno de los accesorios seleccionados no está disponible.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $retiraRut = (string) $this->input('retiraRut', '');

        $this->merge([
            'rut' => Rut::normalizar((string) $this->input('rut', '')),
            'retiraOtraPersona' => $this->boolean('retiraOtraPersona'),
            'retiraRut' => $retiraRut !== '' ? Rut::normalizar($retiraRut) : null,
            'patente' => strtoupper(
                preg_replace('/[^A-Za-z0-9]/', '', (string) $this->input('patente', '')) ?? ''
            ),
        ]);
    }
}
