<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CatalogoController;
use App\Http\Controllers\Api\ConfiguracionController;
use App\Http\Controllers\Api\FilaController;
use App\Http\Controllers\Api\FotoInspeccionController;
use App\Http\Controllers\Api\HistorialController;
use App\Http\Controllers\Api\IncidenciaController;
use App\Http\Controllers\Api\IngresoController;
use App\Http\Controllers\Api\JefaturaController;
use App\Http\Controllers\Api\MensualidadController;
use App\Http\Controllers\Api\MovimientoMensualController;
use App\Http\Controllers\Api\PerfilController;
use App\Http\Controllers\Api\RolController;
use App\Http\Controllers\Api\UsuarioController;
use App\Http\Controllers\Api\VueloController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

// Ruta nombrada para que las peticiones no autenticadas no fallen al redirigir.
Route::get('/login', fn () => response()->json(['message' => 'No autenticado.'], 401))->name('login');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/perfil', [PerfilController::class, 'show']);
    Route::put('/perfil', [PerfilController::class, 'update']);
    Route::put('/perfil/password', [PerfilController::class, 'password']);

    Route::get('/filas', [FilaController::class, 'index']);

    Route::get('/catalogos', [CatalogoController::class, 'index']);
    Route::get('/historial', [HistorialController::class, 'index']);
    Route::get('/mensuales', [MensualidadController::class, 'index']);
    Route::get('/movimientos', [MovimientoMensualController::class, 'index']);
    Route::get('/vuelos/cercanos', [VueloController::class, 'cercanos']);
    Route::get('/vuelos/en-vivo', [VueloController::class, 'enVivo']);
    Route::get('/ingresos', [IngresoController::class, 'index']);
    Route::post('/ingresos/estimar', [IngresoController::class, 'estimar']);
    Route::get('/ingresos/{ingreso}/preview', [IngresoController::class, 'preview']);
    Route::get('/ingresos/{ingreso}/fotos', [FotoInspeccionController::class, 'index']);
    Route::get('/ingresos/{ingreso}', [IngresoController::class, 'show']);

    // CRUD en MongoDB: incidencias operativas del patio.
    Route::get('/incidencias', [IncidenciaController::class, 'index']);
    Route::post('/incidencias', [IncidenciaController::class, 'store']);
    Route::put('/incidencias/{id}', [IncidenciaController::class, 'update']);
    Route::delete('/incidencias/{id}', [IncidenciaController::class, 'destroy']);
});

Route::middleware(['auth:sanctum', 'role:ADMINISTRADOR,RECEPCIONISTA'])->group(function (): void {
    Route::post('/ingresos', [IngresoController::class, 'store']);
    Route::post('/mensuales', [MensualidadController::class, 'store']);
    Route::post('/movimientos', [MovimientoMensualController::class, 'store']);
    Route::post('/movimientos/{movimiento}/salida', [MovimientoMensualController::class, 'salida']);
    Route::post('/movimientos/{movimiento}/fotos', [MovimientoMensualController::class, 'storeFoto']);
    Route::post('/movimientos/{movimiento}/fotos/{foto}/detectar', [MovimientoMensualController::class, 'detectar']);
    Route::delete('/movimiento-fotos/{foto}', [MovimientoMensualController::class, 'destroyFoto']);
    Route::put('/ingresos/{ingreso}', [IngresoController::class, 'update']);
    Route::post('/ingresos/{ingreso}/cobrar', [IngresoController::class, 'cobrar']);
    Route::post('/ingresos/{ingreso}/fotos', [FotoInspeccionController::class, 'store']);
    Route::post('/inspeccion-fotos/{foto}/detectar', [FotoInspeccionController::class, 'detectar']);
    Route::post('/inspeccion-fotos/{foto}/correcciones', [FotoInspeccionController::class, 'corregir']);
    Route::delete('/inspeccion-fotos/{foto}', [FotoInspeccionController::class, 'destroy']);
});

Route::middleware(['auth:sanctum', 'role:ADMINISTRADOR,JEFATURA'])->group(function (): void {
    Route::get('/jefatura/resumen', [JefaturaController::class, 'resumen']);
    Route::get('/jefatura/ocupacion', [JefaturaController::class, 'ocupacion']);
});

Route::middleware(['auth:sanctum', 'role:ADMINISTRADOR'])->group(function (): void {
    Route::get('/configuracion', [ConfiguracionController::class, 'index']);
    Route::put('/configuracion', [ConfiguracionController::class, 'update']);
    Route::get('/roles', [RolController::class, 'index']);
    Route::post('/roles', [RolController::class, 'store']);
    Route::put('/roles/{rol}', [RolController::class, 'update']);
    Route::delete('/roles/{rol}', [RolController::class, 'destroy']);
    Route::put('/filas/{fila}', [FilaController::class, 'update']);
    Route::get('/usuarios', [UsuarioController::class, 'index']);
    Route::post('/usuarios', [UsuarioController::class, 'store']);
    Route::put('/usuarios/{usuario}', [UsuarioController::class, 'update']);
    Route::patch('/usuarios/{usuario}/estado', [UsuarioController::class, 'estado']);
    Route::patch('/usuarios/{usuario}/desbloquear', [UsuarioController::class, 'desbloquear']);
    Route::delete('/usuarios/{usuario}', [UsuarioController::class, 'destroy']);
});
