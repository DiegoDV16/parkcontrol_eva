import { useRef, useState } from 'react'
import { Modal } from '../Modal'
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
  const total = fotos.length + pendientes.length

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
              <img src={foto.url} alt="Fotografía del vehículo" className="aspect-[4/3] w-full object-cover" />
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
                  className="absolute bottom-2 left-2 rounded-md bg-pc-mint/95 px-2 py-1 text-[11px] font-bold text-[#04121d] hover:brightness-110 disabled:opacity-60"
                  disabled={detectandoId !== null}
                  onClick={() => void detectar(foto)}
                >
                  {detectandoId === foto.idFoto ? 'Analizando…' : 'Detectar daños'}
                </button>
              )}
            </div>
          ))}

          {pendientes.map((foto) => (
            <div key={foto.id} className="relative overflow-hidden rounded-xl border border-pc-mint/50 bg-pc-panel2">
              <img src={foto.url} alt="Fotografía pendiente" className="aspect-[4/3] w-full object-cover" />
              <span className="absolute left-2 top-2 rounded bg-pc-mint/90 px-2 py-1 text-[10px] font-bold uppercase text-[#04121d]">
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
          <div className="space-y-4">
            <div
              className="relative mx-auto w-full overflow-hidden rounded-lg border border-pc-border bg-black"
              style={{ aspectRatio: `${deteccion.resultado.ancho} / ${deteccion.resultado.alto}` }}
            >
              <img
                src={deteccion.foto.url}
                alt="Fotografía analizada"
                className="h-full w-full object-contain"
              />
              {deteccion.resultado.detecciones.map((item, indice) => {
                const [x1, y1, x2, y2] = item.bbox
                const left = (x1 / deteccion.resultado.ancho) * 100
                const top = (y1 / deteccion.resultado.alto) * 100
                const width = ((x2 - x1) / deteccion.resultado.ancho) * 100
                const height = ((y2 - y1) / deteccion.resultado.alto) * 100

                return (
                  <div
                    key={`${item.clase}-${indice}`}
                    className="absolute border-2 border-pc-warn bg-pc-warn/10"
                    style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
                  >
                    <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-black/85 px-1.5 py-0.5 text-[10px] font-semibold text-pc-warn">
                      {item.claseEs} · {Math.round(item.confianza * 100)}%
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="space-y-2">
              {deteccion.resultado.detecciones.length === 0 ? (
                <p className="text-sm text-pc-muted">
                  No se detectaron daños con la confianza mínima configurada. La foto puede estar borrosa,
                  muy oscura o el daño puede ser demasiado pequeño.
                </p>
              ) : (
                deteccion.resultado.detecciones.map((item, indice) => (
                  <div
                    key={`${item.clase}-detalle-${indice}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-pc-border px-3 py-2 text-sm"
                  >
                    <span>{item.claseEs}</span>
                    <span className="font-semibold text-pc-warn">
                      {Math.round(item.confianza * 100)}% de confianza
                    </span>
                  </div>
                ))
              )}
            </div>

            <p className="text-xs text-pc-muted">
              Modelo: {deteccion.resultado.modelo}
              {deteccion.resultado.ms !== undefined ? ` · ${deteccion.resultado.ms} ms` : ''}.
              {' '}Detección asistida: el operador debe confirmar cada daño.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
