<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUsuarioRequest extends FormRequest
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
        $id = $this->route('usuario');

        return [
            'idRol' => ['required', 'integer', Rule::exists('rol', 'idRol')],
            'rut' => [
                'required',
                'string',
                'max:13',
                Rule::unique('usuario', 'rut')->ignore($id, 'idUsuario'),
            ],
            'nombres' => ['required', 'string', 'max:65'],
            'apellidoPaterno' => ['required', 'string', 'max:30'],
            'apellidoMaterno' => ['nullable', 'string', 'max:30'],
            'correo' => [
                'required',
                'email',
                'max:65',
                Rule::unique('usuario', 'correo')->ignore($id, 'idUsuario'),
            ],
            'contrasena' => ['nullable', 'string', 'min:8', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'idRol.required' => 'Selecciona un rol para el usuario.',
            'idRol.exists' => 'El rol seleccionado no es válido.',
            'rut.required' => 'Ingresa el RUT del usuario.',
            'rut.unique' => 'Ya existe un usuario con ese RUT.',
            'nombres.required' => 'Ingresa el nombre del usuario.',
            'apellidoPaterno.required' => 'Ingresa el apellido paterno del usuario.',
            'correo.required' => 'Ingresa el correo del usuario.',
            'correo.email' => 'Ingresa un correo electrónico válido.',
            'correo.unique' => 'Ya existe un usuario con ese correo.',
            'contrasena.min' => 'La nueva contraseña debe tener al menos 8 caracteres.',
        ];
    }
}
