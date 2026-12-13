<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\IntentoLogin;
use App\Models\Usuario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Autentica por correo y contraseña y emite un token Sanctum.
     */
    public function login(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'correo' => ['required', 'email', 'max:65'],
            'contrasena' => ['required', 'string'],
        ]);

        $usuario = Usuario::with('rol')->where('correo', $datos['correo'])->first();

        // La cuenta bloqueada se rechaza antes de volver a validar la contraseña.
        if ($usuario?->estaBloqueado()) {
            $this->registrarIntento($request, $usuario, false);
            $usuario->refresh();

            return $this->respuestaBloqueada($usuario);
        }

        if (! $usuario || ! $usuario->estaActivo() || ! Hash::check($datos['contrasena'], $usuario->contrasena)) {
            $this->registrarIntento($request, $usuario, false);
            $usuario?->refresh();

            if ($usuario?->estaBloqueado()) {
                return $this->respuestaBloqueada($usuario);
            }

            $restantes = $usuario?->intentosRestantes();

            return response()->json([
                'message' => $usuario
                    ? "Correo o contraseña incorrectos. Intentos restantes: {$restantes}."
                    : 'Correo o contraseña incorrectos.',
                'bloqueado' => false,
                'intentosFallidos' => $usuario ? (int) $usuario->intentosFallidos : null,
            ], 401);
        }

        // El trigger de intento_login también limpia el contador al insertar el éxito.
        DB::transaction(function () use ($request, $usuario): void {
            $this->registrarIntento($request, $usuario, true);
            $usuario->forceFill(['ultimoAcceso' => now()])->save();
        });

        $usuario->refresh()->load('rol');

        $token = $usuario->createToken(
            'parkcontrol-spa',
            ['rol:'.$usuario->idRol]
        )->plainTextToken;

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'usuario' => $this->perfil($usuario),
        ]);
    }

    /**
     * Devuelve el usuario autenticado y su rol.
     */
    public function user(Request $request): JsonResponse
    {
        $usuario = $request->user()->loadMissing('rol');

        return response()->json([
            'usuario' => $this->perfil($usuario),
        ]);
    }

    /**
     * Revoca el token actual.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Sesión cerrada correctamente.',
        ]);
    }

    /**
     * Registra el intento para que el trigger Oracle decida el bloqueo.
     */
    private function registrarIntento(Request $request, ?Usuario $usuario, bool $exitoso): void
    {
        IntentoLogin::create([
            'idUsuario' => $usuario?->idUsuario,
            'correo' => (string) $request->input('correo'),
            'ip' => $request->ip(),
            'exitoso' => $exitoso ? 1 : 0,
        ]);
    }

    private function respuestaBloqueada(Usuario $usuario): JsonResponse
    {
        return response()->json([
            'message' => 'Cuenta bloqueada por 3 intentos fallidos. Contacta a un administrador para desbloquearla.',
            'bloqueado' => true,
            'intentosFallidos' => (int) $usuario->intentosFallidos,
        ], 423);
    }

    /**
     * @return array<string, mixed>
     */
    private function perfil(Usuario $usuario): array
    {
        return [
            'idUsuario' => (int) $usuario->idUsuario,
            'rut' => $usuario->rut,
            'nombres' => $usuario->nombres,
            'apellidoPaterno' => $usuario->apellidoPaterno,
            'apellidoMaterno' => $usuario->apellidoMaterno,
            'correo' => $usuario->correo,
            'idRol' => (int) $usuario->idRol,
            'rol' => $usuario->rol?->rol,
            'nivelAcceso' => (int) ($usuario->rol?->nivelAcceso ?? $usuario->idRol),
            'estado' => (int) $usuario->estado,
            'bloqueado' => (int) $usuario->bloqueado,
            'intentosFallidos' => (int) ($usuario->intentosFallidos ?? 0),
        ];
    }
}
