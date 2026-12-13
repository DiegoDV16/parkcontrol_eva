<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rol;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RolController extends Controller
{
    public function index(): JsonResponse
    {
        $roles = Rol::withCount('usuarios')
            ->orderBy('nivelAcceso')
            ->orderBy('idRol')
            ->get()
            ->map(fn (Rol $rol) => [
                'idRol' => (int) $rol->idRol,
                'rol' => $rol->rol,
                'descripcion' => $rol->descripcion,
                'nivelAcceso' => (int) $rol->nivelAcceso,
                'usuarios' => (int) $rol->usuarios_count,
                'sistema' => (int) $rol->idRol <= 3,
            ]);

        return response()->json(['data' => $roles]);
    }

    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'rol' => ['required', 'string', 'max:30', Rule::unique('rol', 'rol')],
            'descripcion' => ['nullable', 'string', 'max:100'],
            'nivelAcceso' => ['required', 'integer', 'in:1,2,3'],
        ]);

        $rol = Rol::create($datos);

        return response()->json(['data' => $rol, 'message' => 'Rol creado correctamente.'], 201);
    }

    public function update(Request $request, Rol $rol): JsonResponse
    {
        $datos = $request->validate([
            'rol' => ['required', 'string', 'max:30', Rule::unique('rol', 'rol')->ignore($rol->idRol, 'idRol')],
            'descripcion' => ['nullable', 'string', 'max:100'],
            'nivelAcceso' => ['required', 'integer', 'in:1,2,3'],
        ]);

        if ((int) $rol->idRol === 1 && (int) $datos['nivelAcceso'] !== 1) {
            throw ValidationException::withMessages([
                'nivelAcceso' => 'El rol Administrador debe conservar el nivel de acceso total.',
            ]);
        }

        $rol->update($datos);

        return response()->json(['data' => $rol, 'message' => 'Rol actualizado correctamente.']);
    }

    public function destroy(Rol $rol): JsonResponse
    {
        if ((int) $rol->idRol <= 3) {
            return response()->json(['message' => 'Los roles base del sistema no se pueden eliminar.'], 422);
        }

        if ($rol->usuarios()->exists()) {
            return response()->json(['message' => 'No puedes eliminar un rol que tiene usuarios asignados.'], 422);
        }

        $rol->delete();

        return response()->json(['message' => 'Rol eliminado correctamente.']);
    }
}
