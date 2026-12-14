import { useRef, useState } from 'react'
import { Modal } from '../Modal'
import { urlArchivo } from '../../lib/api'
import type { DeteccionDaniosResponse, FotoInspeccion } from '../../types'
import { CamaraFoto } from './CamaraFoto'

export interface FotoPendiente {
  id: string
  url: string
  archivo: File
}

interface Props {
  fotos: FotoInspeccion[]
  pendientes?: FotoPendiente[]
  onAgregar: (archivos: File[]) => void
  onEliminar?: (idFoto: number) => void
  onQuitarPendiente?: (id: string) => void
  onDetectar?: (foto: FotoInspeccion) => Promise<DeteccionDaniosResponse>
  soloLectura?: boolean
  guardando?: boolean
  nota?: string
}

function VistaDeteccion({
  foto,
  resultado,
  mostrarModelo = true,
}: {
  foto: FotoInspeccion
  resultado: DeteccionDaniosResponse
  mostrarModelo?: boolean
}) {
  const visibles = resultado.detecciones.filter((item) => !item.descartado)

  return (
    <div className="space-y-3">
      <div
        className="relative mx-auto w-full overflow-hidden rounded-lg border border-pc-border bg-black"
        style={{ aspectRatio: `${resultado.ancho} / ${resultado.alto}` }}
      >
        <img
          src={urlArchivo(foto.url)}
          alt="Fotografía analizada"
          className="h-full w-full object-contain"
        />
        {visibles.map((item, indice) => {
          const [x1, y1, x2, y2] = item.bbox
          const left = (x1 / resultado.ancho) * 100
          const top = (y1 / resultado.alto) * 100
          const width = ((x2 - x1) / resultado.ancho) * 100
          const height = ((y2 - y1) / resultado.alto) * 100
          const posible = item.confianza < 0.5

          return (
            <div
              key={`${item.clase}-${indice}`}
              className={item.corregido || item.manual
                ? 'absolute border-2 border-pc-mint bg-pc-mint/10'
                : posible
                  ? 'absolute border-2 border-pc-border bg-pc-border/10'
                  : 'absolute border-2 border-pc-warn bg-pc-warn/10'}
              style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
            >
              <span className={`absolute -top-5 left-0 whitespace-nowrap rounded bg-black/85 px-1.5 py-0.5 text-[10px] font-semibold ${item.corregido || item.manual ? 'text-pc-mint' : posible ? 'text-pc-muted' : 'text-pc-warn'}`}>
                {item.claseEs} · {Math.round(item.confianza * 100)}%{item.manual ? ' · registrado' : item.corregido ? ' · corregido' : posible ? ' · posible' : ''}
              </span>
            </div>
          )
        })}
      </div>

      <div className="space-y-2">
        {visibles.length === 0 ? (
          <p className="text-sm text-pc-muted">
            No se detectaron daños en esta fotografía.
          </p>
        ) : (
          visibles.map((item, indice) => (
            <div
              key={`${item.clase}-detalle-${indice}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-pc-border px-3 py-2 text-sm"
            >
              <span>
                {item.claseEs}
                {item.manual && (
                  <span className="ml-2 text-[10px] font-bold uppercase text-pc-mint">registrado</span>
                )}
                {!item.manual && item.corregido && (
                  <span className="ml-2 text-[10px] font-bold uppercase text-pc-mint">corregido</span>
                )}
                {!item.manual && !item.corregido && item.confianza < 0.5 && (
                  <span className="ml-2 text-[10px] font-bold uppercase text-pc-muted">posible</span>
                )}
              </span>
              <span className={`font-semibold ${item.corregido ? 'text-pc-mint' : item.confianza < 0.5 ? 'text-pc-muted' : 'text-pc-warn'}`}>
                {Math.round(item.confianza * 100)}% de confianza
              </span>
            </div>
          ))
        )}
      </div>

      {mostrarModelo && (
        <p className="text-xs text-pc-muted">
          Modelo: {resultado.modelo}
          {resultado.ms !== undefined ? ` · ${resultado.ms} ms` : ''}.
          {' '}Detección asistida: revisa los daños detectados.
        </p>
      )}
    </div>
  )
}

export function FotosVehiculo({
  fotos,
  pendientes = [],
  onAgregar,
  onEliminar,
  onQuitarPendiente,
  onDetectar,
  soloLectura = false,
  guardando = false,
  nota,
}: Props) {
  const entrada = useRef<HTMLInputElement>(null)
  const captura = useRef<HTMLInputElement>(null)
  const [camaraAbierta, setCamaraAbierta] = useState(false)
  const [detectandoId, setDetectandoId] = useState<number | null>(null)
  const [errorDeteccion, setErrorDeteccion] = useState<string | null>(null)
  const puedeUsarCamaraWeb = typeof window !== 'undefined'
    && window.isSecureContext
    && Boolean(navigator.mediaDevices?.getUserMedia)
  const [deteccion, setDeteccion] = useState<{
    foto: FotoInspeccion
    resultado: DeteccionDaniosResponse
  } | null>(null)
  const [analizandoTodas, setAnalizandoTodas] = useState(false)
  const [progreso, setProgreso] = useState<{ actual: number; total: number } | null>(null)
  const [resultados, setResultados] = useState<Array<{
    foto: FotoInspeccion
    resultado: DeteccionDaniosResponse
  }> | null>(null)
  const total = fotos.length + pendientes.length
  const totalDanios = resultados?.reduce(
    (suma, item) => suma + item.resultado.detecciones.length,
    0,
  ) ?? 0

  function abrirCamara() {
    if (puedeUsarCamaraWeb) {
      setCamaraAbierta(true)
      return
    }

    // En HTTP/LAN la cámara web está bloqueada; se usa la cámara nativa.
    captura.current?.click()
  }

  async function detectar(foto: FotoInspeccion) {
    if (!onDetectar) return

    setDetectandoId(foto.idFoto)
    setErrorDeteccion(null)

    try {
      const resultado = await onDetectar(foto)
      setDeteccion({ foto, resultado })
    } catch (fallo) {
      setErrorDeteccion(fallo instanceof Error ? fallo.message : 'No se pudieron analizar los daños.')
    } finally {
      setDetectandoId(null)
    }
  }

  async function detectarTodas() {
    if (!onDetectar || fotos.length === 0) return

    setAnalizandoTodas(true)
    setErrorDeteccion(null)
    setResultados(null)

    const acumulados: Array<{ foto: FotoInspeccion; resultado: DeteccionDaniosResponse }> = []
    let fallos = 0

    for (let indice = 0; indice < fotos.length; indice += 1) {
      setProgreso({ actual: indice + 1, total: fotos.length })

      try {
        const resultado = await onDetectar(fotos[indice])
        acumulados.push({ foto: fotos[indice], resultado })
      } catch {
        fallos += 1
      }
    }

    setProgreso(null)
    setAnalizandoTodas(false)

    if (acumulados.length > 0) {
      setResultados(acumulados)
    }

    if (fallos > 0) {
      setErrorDeteccion(
        `No se pudieron analizar ${fallos} de ${fotos.length} fotografía(s). Revisa el servicio ML e inténtalo nuevamente.`,
      )
    }
  }

  return (
    <div className="pc-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold">Fotografías del vehículo</h2>
          <p className="text-xs text-pc-muted">
            {total > 0 ? `${total} fotografía(s) registradas.` : 'Aún no hay fotografías.'}
          </p>
        </div>

        {!soloLectura && (
          <div className="flex flex-wrap gap-2">
            <input
              ref={entrada}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(evento) => {
                const archivos = Array.from(evento.target.files ?? [])
                if (archivos.length > 0) onAgregar(archivos)
                evento.target.value = ''
              }}
            />
            <input
              ref={captura}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(evento) => {
                const archivo = evento.target.files?.[0]
                if (archivo) onAgregar([archivo])
                evento.target.value = ''
              }}
            />
            <button
              type="button"
              className="pc-btn-primary"
              disabled={guardando}
              onClick={abrirCamara}
            >
              Tomar foto
            </button>
            <button
              type="button"
              className="pc-btn-ghost"
              disabled={guardando}
              onClick={() => entrada.current?.click()}
            >
              Subir archivo
            </button>
          </div>
        )}
      </div>

      {!soloLectura && onDetectar && fotos.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="pc-btn-primary"
            disabled={analizandoTodas || detectandoId !== null || guardando}
            onClick={() => void detectarTodas()}
          >
            {analizandoTodas
              ? `Analizando ${progreso?.actual ?? 0}/${progreso?.total ?? fotos.length}…`
              : `Analizar todas (${fotos.length})`}
          </button>
          <span className="text-xs text-pc-muted">
            Recorre todas las fotos guardadas y muestra los daños detectados.
          </span>
        </div>
      )}

      {nota && <p className="mt-2 text-xs text-pc-muted">{nota}</p>}
      {!soloLectura && !puedeUsarCamaraWeb && (
        <p className="mt-1 text-xs text-pc-muted">
          En este dispositivo se abrirá la cámara nativa. La cámara web en vivo requiere HTTPS.
        </p>
      )}

      {total === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-pc-border px-4 py-10 text-center text-sm text-pc-muted">
          Usa la cámara del dispositivo para registrar el estado del vehículo.
        </div>
      ) : (
        <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {fotos.map((foto) => (
            <div key={`foto-${foto.idFoto}`} className="relative overflow-hidden rounded-xl border border-pc-border bg-pc-panel2">
              <img src={urlArchivo(foto.url)} alt="Fotografía del vehículo" className="aspect-[4/3] w-full object-cover" />
              {!soloLectura && onEliminar && (
                <button
                  type="button"
                  className="absolute right-2 top-2 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white hover:bg-pc-danger"
                  onClick={() => onEliminar(foto.idFoto)}
                >
                  Eliminar
                </button>
              )}
              {!soloLectura && onDetectar && (
                <button
                  type="button"
                  className="absolute bottom-2 left-2 rounded-md bg-pc-mint/95 px-2 py-1 text-[11px] font-bold text-white hover:brightness-110 disabled:opacity-60"
                  disabled={detectandoId !== null || analizandoTodas}
                  onClick={() => void detectar(foto)}
                >
                  {detectandoId === foto.idFoto ? 'Analizando…' : 'Detectar daños'}
                </button>
              )}
            </div>
          ))}

          {pendientes.map((foto) => (
            <div key={foto.id} className="relative overflow-hidden rounded-xl border border-pc-mint/50 bg-pc-panel2">
              <img src={urlArchivo(foto.url)} alt="Fotografía pendiente" className="aspect-[4/3] w-full object-cover" />
              <span className="absolute left-2 top-2 rounded bg-pc-mint/90 px-2 py-1 text-[10px] font-bold uppercase text-white">
                Pendiente
              </span>
              {!soloLectura && onQuitarPendiente && (
                <button
                  type="button"
                  className="absolute right-2 top-2 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white hover:bg-pc-danger"
                  onClick={() => onQuitarPendiente(foto.id)}
                >
                  Quitar
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {errorDeteccion && (
        <p className="mt-3 rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-3 py-2 text-sm text-pc-danger">
          {errorDeteccion}
        </p>
      )}

      <CamaraFoto
        abierto={camaraAbierta}
        onCerrar={() => setCamaraAbierta(false)}
        onCapturar={(archivo) => {
          onAgregar([archivo])
          setCamaraAbierta(false)
        }}
      />

      <Modal
        abierto={deteccion !== null}
        titulo="Detección asistida de daños"
        onCerrar={() => setDeteccion(null)}
        ancho="max-w-4xl"
      >
        {deteccion && (
          <>
            <VistaDeteccion foto={deteccion.foto} resultado={deteccion.resultado} />
          </>
        )}
      </Modal>

      <Modal
        abierto={resultados !== null}
        titulo={`Análisis de ${resultados?.length ?? 0} fotografía(s)`}
        onCerrar={() => setResultados(null)}
        ancho="max-w-5xl"
      >
        {resultados && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full bg-pc-mint/10 px-3 py-1 text-pc-mint">
                {resultados.length} foto(s) analizada(s)
              </span>
              <span className="rounded-full bg-pc-warn/10 px-3 py-1 text-pc-warn">
                {totalDanios} detección(es)
              </span>
            </div>

            <div className="max-h-[72vh] space-y-4 overflow-y-auto pr-1">
              {resultados.map((item, indice) => (
                <div
                  key={`resultado-${item.foto.idFoto}`}
                  className="rounded-xl border border-pc-border bg-pc-panel2/25 p-3"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold">Foto {indice + 1} · #{item.foto.idFoto}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-pc-muted">
                        {item.resultado.detecciones.filter((deteccion) => !deteccion.descartado).length} daño(s) detectado(s)
                      </span>
                    </div>
                  </div>
                  <VistaDeteccion
                    foto={item.foto}
                    resultado={item.resultado}
                    mostrarModelo={false}
                  />
                </div>
              ))}
            </div>

            <p className="text-xs text-pc-muted">
              Detección asistida: revisa los daños detectados antes de continuar.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
