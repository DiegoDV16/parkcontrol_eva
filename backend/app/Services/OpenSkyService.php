<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class OpenSkyService
{
    private const TOKEN_URL = 'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token';

    private const STATES_URL = 'https://opensky-network.org/api/states/all';

    /**
     * @return array<string, mixed>
     */
    public function estadoVuelo(string $numero): array
    {
        $numeroNormalizado = $this->normalizar($numero);
        $candidatos = $this->candidatos($numeroNormalizado);
        $estados = $this->estadosCercanos();

        foreach ($estados as $estado) {
            $callsign = trim((string) ($estado[1] ?? ''));
            $callsignNormalizado = $this->normalizar($callsign);

            if (! in_array($callsignNormalizado, $candidatos, true)) {
                continue;
            }

            return $this->formatear($numeroNormalizado, $callsign, $estado);
        }

        return [
            'encontrado' => false,
            'numero' => $numeroNormalizado,
            'candidatos' => $candidatos,
            'mensaje' => 'El avión no está dentro del área de Santiago en este momento.',
            'actualizadoEn' => now()->toIso8601String(),
        ];
    }

    /**
     * @return array<int, array<int, mixed>>
     */
    private function estadosCercanos(): array
    {
        return Cache::remember('opensky:estados:scl', 60, function (): array {
            $token = $this->token();

            $respuesta = Http::timeout(20)
                ->withToken($token)
                ->get(self::STATES_URL, [
                    'lamin' => -34.8,
                    'lomin' => -72.0,
                    'lamax' => -32.2,
                    'lomax' => -69.6,
                    'extended' => 1,
                ]);

            if ($respuesta->status() === 401) {
                Cache::forget('opensky:token');
                $respuesta = Http::timeout(20)
                    ->withToken($this->token())
                    ->get(self::STATES_URL, [
                        'lamin' => -34.8,
                        'lomin' => -72.0,
                        'lamax' => -32.2,
                        'lomax' => -69.6,
                        'extended' => 1,
                    ]);
            }

            if (! $respuesta->successful()) {
                throw new RuntimeException('No se pudo consultar OpenSky.');
            }

            $datos = $respuesta->json();

            return is_array($datos['states'] ?? null) ? $datos['states'] : [];
        });
    }

    private function token(): string
    {
        return Cache::remember('opensky:token', 1800, function (): string {
            $clientId = (string) config('services.opensky.client_id');
            $clientSecret = (string) config('services.opensky.client_secret');

            if ($clientId === '' || $clientSecret === '') {
                throw new RuntimeException('OpenSky no está configurado.');
            }

            $respuesta = Http::asForm()->timeout(20)->post(self::TOKEN_URL, [
                'grant_type' => 'client_credentials',
                'client_id' => $clientId,
                'client_secret' => $clientSecret,
            ]);

            if (! $respuesta->successful() || ! $respuesta->json('access_token')) {
                throw new RuntimeException('OpenSky rechazó las credenciales.');
            }

            return (string) $respuesta->json('access_token');
        });
    }

    /**
     * @param  array<int, mixed>  $estado
     * @return array<string, mixed>
     */
    private function formatear(string $numero, string $callsign, array $estado): array
    {
        $latitud = isset($estado[6]) ? (float) $estado[6] : null;
        $longitud = isset($estado[5]) ? (float) $estado[5] : null;
        $altitud = isset($estado[13]) && $estado[13] !== null
            ? (float) $estado[13]
            : (isset($estado[7]) && $estado[7] !== null ? (float) $estado[7] : null);
        $velocidad = isset($estado[9]) && $estado[9] !== null ? (float) $estado[9] : 0.0;
        $rumbo = isset($estado[10]) && $estado[10] !== null ? (float) $estado[10] : null;
        $enTierra = (bool) ($estado[8] ?? false);
        $distancia = $latitud !== null && $longitud !== null
            ? $this->distanciaKm(-33.393, -70.786, $latitud, $longitud)
            : null;
        $velocidadKmh = $velocidad > 0 ? $velocidad * 3.6 : 0;
        $eta = null;

        if (! $enTierra && $distancia !== null && $velocidadKmh > 80) {
            $eta = (int) round(($distancia / $velocidadKmh) * 60);
        }

        $estadoVuelo = match (true) {
            $enTierra => 'aterrizo',
            $distancia !== null && $distancia < 60 && $altitud !== null && $altitud < 3500 => 'aproximandose',
            default => 'en_vuelo',
        };

        return [
            'encontrado' => true,
            'numero' => $numero,
            'callsign' => $callsign,
            'estado' => $estadoVuelo,
            'latitud' => $latitud,
            'longitud' => $longitud,
            'altitud' => $altitud,
            'velocidadKmh' => round($velocidadKmh, 1),
            'rumbo' => $rumbo,
            'distanciaKm' => $distancia !== null ? round($distancia, 1) : null,
            'etaMinutos' => $eta,
            'enTierra' => $enTierra,
            'actualizadoEn' => now()->toIso8601String(),
        ];
    }

    private function normalizar(string $valor): string
    {
        return strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $valor) ?? '');
    }

    /**
     * @return array<int, string>
     */
    private function candidatos(string $numero): array
    {
        $candidatos = [$numero];
        $prefijos = [
            'LA' => 'LAN',
            'H2' => 'SKU',
            'JA' => 'JAT',
            'UC' => 'LCO',
            'AR' => 'ARG',
            'AA' => 'AAL',
            'IB' => 'IBE',
            'AV' => 'AVA',
            'CM' => 'CMP',
        ];

        if (preg_match('/^([A-Z0-9]{2})(\d+)$/', $numero, $partes)) {
            $icao = $prefijos[$partes[1]] ?? null;
            if ($icao) {
                $candidatos[] = $icao.$partes[2];
            }
        }

        return array_values(array_unique($candidatos));
    }

    private function distanciaKm(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $radio = 6371;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        $a = sin($dLat / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) ** 2;

        return $radio * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }
}
