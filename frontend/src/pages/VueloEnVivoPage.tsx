import { useEffect, useRef, useState, type FormEvent } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlane, faRotateRight, faSatelliteDish } from '@fortawesome/free-solid-svg-icons'
import { ApiError, listarIngresos, obtenerVueloEnVivo, obtenerVuelosCercanos } from '../lib/api'
import type { VueloEnVivo } from '../types'

interface OpcionVuelo {
  numero: string
  cliente: string
  patente: string
  radar?: boolean
}

const PMC: [number, number] = [-41.4389, -73.0975]

function estadoTexto(estado: VueloEnVivo['estado']): string {
  if (estado === 'aproximandose') return 'Aproximándose'
  if (estado === 'aterrizo') return 'Aterrizó'
  if (estado === 'en_vuelo') return 'En vuelo'
  return 'Sin señal'
}

function estadoClase(estado: VueloEnVivo['estado']): string {
  if (estado === 'aproximandose') return 'border-pc-mint/40 bg-pc-mint/10 text-pc-mint'
  if (estado === 'aterrizo') return 'border-pc-border bg-pc-panel2 text-pc-muted'
  return 'border-pc-warn/40 bg-pc-warn/10 text-pc-warn'
}

function esNumeroVueloValido(numero: string): boolean {
  return /^[A-Z0-9]{2}\d{1,4}$/.test(numero)
}

function minutosEta(minutos: number | null | undefined): string {
  if (minutos === null || minutos === undefined) return '—'
  if (minutos < 1) return 'Menos de 1 min'
  return `${minutos} min`
}

export function VueloEnVivoPage() {
  const [vuelos, setVuelos] = useState<OpcionVuelo[]>([])
  const [numero, setNumero] = useState('')
  const [numeroConsultado, setNumeroConsultado] = useState('')
  const [resultado, setResultado] = useState<VueloEnVivo | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actualizado, setActualizado] = useState<Date | null>(null)
  const mapaContenedor = useRef<HTMLDivElement>(null)
  const mapa = useRef<L.Map | null>(null)
  const marcador = useRef<L.Marker | null>(null)

  useEffect(() => {
    Promise.all([
      listarIngresos().catch(() => ({ data: [] })),
      obtenerVuelosCercanos().catch(() => ({ data: [] })),
    ]).then(([ingresos, cercanos]) => {
      const vistos = new Set<string>()
      const lista: OpcionVuelo[] = []

      for (const ingreso of ingresos.data) {
        if (!ingreso.numeroVuelo || !esNumeroVueloValido(ingreso.numeroVuelo) || vistos.has(ingreso.numeroVuelo)) continue
        vistos.add(ingreso.numeroVuelo)
        lista.push({
          numero: ingreso.numeroVuelo,
          cliente: ingreso.cliente.nombre,
          patente: ingreso.vehiculo.patente,
        })
      }

      for (const vuelo of cercanos.data) {
        if (vistos.has(vuelo.numero)) continue
        vistos.add(vuelo.numero)
        lista.push({
          numero: vuelo.numero,
          cliente: vuelo.aerolinea ?? 'Radar PMC',
          patente: vuelo.callsign ?? '',
          radar: true,
        })
      }

      setVuelos(lista)
      if (lista.length > 0) {
        setNumero((actual) => actual || lista[0].numero)
      }
    })
  }, [])

  useEffect(() => {
    const contenedor = mapaContenedor.current
    if (!contenedor || mapa.current) return

    const instancia = L.map(contenedor, { zoomControl: true }).setView(PMC, 9)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
    }).addTo(instancia)
    mapa.current = instancia

    L.circleMarker(PMC, {
      radius: 7,
      color: '#0F766E',
      fillColor: '#0F766E',
      fillOpacity: 0.9,
    })
      .addTo(instancia)
      .bindTooltip('PMC · Puerto Montt', { permanent: true, direction: 'top' })

    window.setTimeout(() => instancia.invalidateSize(), 150)

    return () => {
      instancia.remove()
      mapa.current = null
      marcador.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapa.current) return
    if (!resultado?.encontrado || resultado.latitud == null || resultado.longitud == null) {
      if (marcador.current) {
        marcador.current.remove()
        marcador.current = null
      }
      mapa.current.setView(PMC, 9)
      return
    }

    const posicion: [number, number] = [resultado.latitud, resultado.longitud]
    const rotacion = (resultado.rumbo ?? 0) - 90
    const icono = L.divIcon({
      className: '',
      html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#0F766E;color:#fff;box-shadow:0 3px 10px rgba(0,0,0,.25);font-size:20px;transform:rotate(${rotacion}deg)">✈</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    })

    if (!marcador.current) {
      marcador.current = L.marker(posicion, { icon: icono }).addTo(mapa.current)
    } else {
      marcador.current.setLatLng(posicion)
      marcador.current.setIcon(icono)
    }

    marcador.current.bindPopup(
      `<strong>${resultado.numero}</strong><br/>${resultado.callsign ?? ''}<br/>${Math.round(resultado.altitud ?? 0)} m · ${Math.round(resultado.velocidadKmh ?? 0)} km/h`,
    )
    mapa.current.setView(posicion, 10)
  }, [resultado])

  async function consultar(numeroVuelo: string) {
    const limpio = numeroVuelo.trim()
    if (!limpio) return
    setCargando(true)
    setError(null)
    setNumeroConsultado(limpio.toUpperCase())
    try {
      const respuesta = await obtenerVueloEnVivo(limpio)
      setResultado(respuesta)
      setActualizado(new Date())
    } catch (fallo) {
      setResultado(null)
      setError(fallo instanceof ApiError ? fallo.message : 'No se pudo consultar el vuelo.')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    if (!numeroConsultado) return
    const temporizador = window.setInterval(() => {
      void consultar(numeroConsultado)
    }, 60_000)
    return () => window.clearInterval(temporizador)
  }, [numeroConsultado])

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    void consultar(numero)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pc-muted">Radar PMC</p>
          <h1 className="mt-1 text-xl font-bold">Vuelo en vivo</h1>
          <p className="mt-1 text-sm text-pc-muted">
            Posición y aproximación de los vuelos asociados a las recepciones activas.
          </p>
        </div>
        <button type="button" className="pc-btn-ghost" onClick={() => void consultar(numeroConsultado || numero)} disabled={cargando}>
          <FontAwesomeIcon icon={faRotateRight} className={`h-4 w-4 ${cargando ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      <form onSubmit={enviar} className="pc-card p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
          <div>
            <label htmlFor="vueloNumero" className="pc-label">Número de vuelo</label>
            <input
              id="vueloNumero"
              className="pc-input uppercase"
              placeholder="Ej: LA59"
              value={numero}
              onChange={(evento) => setNumero(evento.target.value.toUpperCase())}
            />
          </div>
          <div>
            <label htmlFor="vueloActivo" className="pc-label">Vuelos disponibles</label>
            <select
              id="vueloActivo"
              className="pc-input"
              value={vuelos.some((vuelo) => vuelo.numero === numero) ? numero : ''}
              onChange={(evento) => {
                setNumero(evento.target.value)
                if (evento.target.value) void consultar(evento.target.value)
              }}
            >
              <option value="">Selecciona un vuelo</option>
              {vuelos.map((vuelo) => (
                <option key={vuelo.numero} value={vuelo.numero}>
                  {vuelo.numero} · {vuelo.radar ? `Radar PMC · ${vuelo.cliente}` : `${vuelo.cliente} · ${vuelo.patente}`}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-pc-muted">
              Recepciones activas y vuelos de LATAM, SKY o JetSMART detectados en el radar de Puerto Montt.
            </p>
          </div>
          <div className="flex items-end">
            <button type="submit" className="pc-btn-primary w-full md:w-auto" disabled={cargando || !numero.trim()}>
              <FontAwesomeIcon icon={faSatelliteDish} className="h-4 w-4" />
              {cargando ? 'Buscando…' : 'Rastrear'}
            </button>
          </div>
        </div>
      </form>

      {error && <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-4 py-3 text-sm text-pc-danger">{error}</div>}

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <section className="pc-card overflow-hidden">
          <div ref={mapaContenedor} className="h-[520px] w-full" />
        </section>

        <aside className="space-y-4">
          {resultado?.encontrado ? (
            <>
              <section className="pc-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-pc-muted">Vuelo</p>
                    <p className="mt-1 font-heading text-2xl font-extrabold">{resultado.numero}</p>
                    <p className="text-xs text-pc-muted">{resultado.callsign}</p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase ${estadoClase(resultado.estado)}`}>
                    {estadoTexto(resultado.estado)}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-pc-border bg-pc-panel2/40 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-pc-muted">Altitud</p>
                    <p className="mt-1 text-lg font-bold">{resultado.altitud != null ? `${Math.round(resultado.altitud).toLocaleString('es-CL')} m` : '—'}</p>
                  </div>
                  <div className="rounded-lg border border-pc-border bg-pc-panel2/40 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-pc-muted">Velocidad</p>
                    <p className="mt-1 text-lg font-bold">{resultado.velocidadKmh ? `${Math.round(resultado.velocidadKmh)} km/h` : '—'}</p>
                  </div>
                  <div className="rounded-lg border border-pc-border bg-pc-panel2/40 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-pc-muted">Distancia a PMC</p>
                    <p className="mt-1 text-lg font-bold">{resultado.distanciaKm != null ? `${resultado.distanciaKm} km` : '—'}</p>
                  </div>
                  <div className="rounded-lg border border-pc-border bg-pc-panel2/40 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-pc-muted">ETA estimada</p>
                    <p className="mt-1 text-lg font-bold">{minutosEta(resultado.etaMinutos)}</p>
                  </div>
                </div>

                <p className="mt-4 flex items-center gap-2 text-xs text-pc-muted">
                  <FontAwesomeIcon icon={faPlane} className="h-3 w-3 text-pc-mint" />
                  Radar OpenSky · hace {actualizado ? Math.max(0, Math.round((Date.now() - actualizado.getTime()) / 1000)) : 0} s
                </p>
              </section>

              <section className="pc-card p-4 text-xs leading-5 text-pc-muted">
                Datos de posición de OpenSky. No incluyen retraso oficial, puerta ni terminal. La ETA es una estimación
                calculada con distancia y velocidad.
              </section>
            </>
          ) : resultado ? (
            <section className="pc-card p-5">
              <p className="text-sm font-semibold">{resultado.numero}</p>
              <p className="mt-2 text-sm text-pc-muted">{resultado.mensaje ?? 'Sin datos de radar.'}</p>
            </section>
          ) : (
            <section className="pc-card p-5 text-sm text-pc-muted">
              Selecciona un vuelo o escribe su número para consultar el radar.
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
