import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Modal } from '../components/Modal'
import {
  actualizarIncidencia,
  ApiError,
  crearIncidencia,
  eliminarIncidencia,
  listarIncidencias,
  urlArchivo,
} from '../lib/api'
import type {
  EstadoIncidencia,
  GravedadIncidencia,
  Incidencia,
  IncidenciaPayload,
  TipoIncidencia,
} from '../types'

const TIPOS: Array<{ valor: TipoIncidencia; texto: string }> = [
  { valor: 'danio', texto: 'Daño en vehículo' },
  { valor: 'limpieza', texto: 'Limpieza' },
  { valor: 'seguridad', texto: 'Seguridad' },
  { valor: 'vehiculo', texto: 'Estado del vehículo' },
  { valor: 'otro', texto: 'Otro' },
]

const GRAVEDADES: Array<{ valor: GravedadIncidencia; texto: string }> = [
  { valor: 'baja', texto: 'Baja' },
  { valor: 'media', texto: 'Media' },
  { valor: 'alta', texto: 'Alta' },
]

const ESTADOS: Array<{ valor: EstadoIncidencia; texto: string }> = [
  { valor: 'abierta', texto: 'Abierta' },
  { valor: 'en_revision', texto: 'En revisión' },
  { valor: 'resuelta', texto: 'Resuelta' },
]

const COLOR_GRAVEDAD: Record<GravedadIncidencia, string> = {
  baja: 'border-pc-mint/40 bg-pc-mint/10 text-pc-mint',
  media: 'border-pc-warn/40 bg-pc-warn/10 text-pc-warn',
  alta: 'border-pc-danger/40 bg-pc-danger/10 text-pc-danger',
}

const COLOR_ESTADO: Record<EstadoIncidencia, string> = {
  abierta: 'border-pc-warn/40 bg-pc-warn/10 text-pc-warn',
  en_revision: 'border-pc-muted/40 bg-pc-muted/10 text-pc-muted',
  resuelta: 'border-pc-mint/40 bg-pc-mint/10 text-pc-mint',
}

function fechaHoy(): string {
  return new Date().toISOString().slice(0, 10)
}

function mensajeDeError(fallo: unknown): string {
  if (fallo instanceof ApiError) {
    if (fallo.errors) {
      const primero = Object.values(fallo.errors)[0]
      if (Array.isArray(primero) && primero.length > 0) return primero[0]
    }
    return fallo.message
  }
  return 'Ocurrió un error inesperado.'
}

interface PropsFormulario {
  incidencia: Incidencia | null
  guardando: boolean
  error: string | null
  onGuardar: (datos: IncidenciaPayload) => void
  onCancelar: () => void
}

function IncidenciaFormulario({ incidencia, guardando, error, onGuardar, onCancelar }: PropsFormulario) {
  const [tipo, setTipo] = useState<TipoIncidencia>(incidencia?.tipo ?? 'vehiculo')
  const [gravedad, setGravedad] = useState<GravedadIncidencia>(incidencia?.gravedad ?? 'media')
  const [estado, setEstado] = useState<EstadoIncidencia>(incidencia?.estado ?? 'abierta')
  const [patente, setPatente] = useState(incidencia?.patente ?? '')
  const [fila, setFila] = useState(incidencia?.fila ?? '')
  const [fechaEvento, setFechaEvento] = useState(incidencia?.fechaEvento?.slice(0, 10) ?? fechaHoy())
  const [descripcion, setDescripcion] = useState(incidencia?.descripcion ?? '')
  const [fotosNuevas, setFotosNuevas] = useState<File[]>([])
  const [fotosExistentes, setFotosExistentes] = useState<string[]>(
    () => (incidencia?.fotos ?? []).map((foto) => foto.ruta),
  )

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()

    onGuardar({
      tipo,
      gravedad,
      estado,
      patente: patente.trim() ? patente.trim().toUpperCase() : null,
      fila: fila.trim() || null,
      fechaEvento,
      descripcion: descripcion.trim(),
      fotos: fotosNuevas,
      fotosEliminar: incidencia
        ? (incidencia.fotos ?? [])
            .map((foto) => foto.ruta)
            .filter((ruta) => !fotosExistentes.includes(ruta))
        : undefined,
    })
  }

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      {error && (
        <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-3 py-2 text-sm text-pc-danger">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="iTipo" className="pc-label">Tipo *</label>
          <select id="iTipo" className="pc-input" value={tipo}
            onChange={(evento) => setTipo(evento.target.value as TipoIncidencia)}>
            {TIPOS.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="iGravedad" className="pc-label">Gravedad *</label>
          <select id="iGravedad" className="pc-input" value={gravedad}
            onChange={(evento) => setGravedad(evento.target.value as GravedadIncidencia)}>
            {GRAVEDADES.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="iEstado" className="pc-label">Estado *</label>
          <select id="iEstado" className="pc-input" value={estado}
            onChange={(evento) => setEstado(evento.target.value as EstadoIncidencia)}>
            {ESTADOS.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="iFecha" className="pc-label">Fecha del evento *</label>
          <input id="iFecha" type="date" className="pc-input" required value={fechaEvento}
            onChange={(evento) => setFechaEvento(evento.target.value)} />
        </div>
        <div>
          <label htmlFor="iPatente" className="pc-label">Patente</label>
          <input id="iPatente" className="pc-input text-uppercase" maxLength={7} value={patente}
            onChange={(evento) => setPatente(evento.target.value.toUpperCase())} placeholder="BBBB12" />
        </div>
        <div>
          <label htmlFor="iFila" className="pc-label">Fila o sector</label>
          <input id="iFila" className="pc-input" maxLength={15} value={fila}
            onChange={(evento) => setFila(evento.target.value)} placeholder="A, E, SEGUNDO PATIO…" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="iDescripcion" className="pc-label">Descripción *</label>
          <textarea id="iDescripcion" className="pc-input" rows={4} maxLength={1000} required
            value={descripcion} onChange={(evento) => setDescripcion(evento.target.value)}
            placeholder="Describe el hecho, la ubicación y la acción tomada." />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="iFotos" className="pc-label">Fotos (opcional)</label>
          <input
            id="iFotos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="pc-input"
            onChange={(evento) => setFotosNuevas(Array.from(evento.target.files ?? []))}
          />
          <p className="mt-1 text-xs text-pc-muted">Puedes adjuntar hasta 5 fotos JPG, PNG o WEBP de hasta 10 MB cada una.</p>

          {fotosExistentes.length > 0 && (
            <div className="mt-3">
              <p className="mb-2 text-xs font-semibold text-pc-muted">Fotos actuales</p>
              <div className="flex flex-wrap gap-2">
                {fotosExistentes.map((ruta) => {
                  const foto = incidencia?.fotos?.find((item) => item.ruta === ruta)
                  return foto ? (
                    <div key={ruta} className="relative overflow-hidden rounded-lg border border-pc-border">
                      <img src={urlArchivo(foto.url)} alt="Foto de la incidencia" className="h-24 w-32 object-cover" />
                      <button
                        type="button"
                        className="absolute right-1 top-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white"
                        onClick={() => setFotosExistentes((actuales) => actuales.filter((item) => item !== ruta))}
                      >
                        Quitar
                      </button>
                    </div>
                  ) : null
                })}
              </div>
            </div>
          )}

          {fotosNuevas.length > 0 && (
            <p className="mt-2 text-xs text-pc-muted">
              Nuevas fotos: {fotosNuevas.map((foto) => foto.name).join(', ')}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-pc-border pt-4">
        <button type="button" className="pc-btn-ghost" onClick={onCancelar} disabled={guardando}>
          Cancelar
        </button>
        <button type="submit" className="pc-btn-primary" disabled={guardando}>
          {guardando ? 'Guardando…' : incidencia ? 'Guardar cambios' : 'Registrar incidencia'}
        </button>
      </div>
    </form>
  )
}

export function IncidenciasPage() {
  const [incidencias, setIncidencias] = useState<Incidencia[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modal, setModal] = useState<{ incidencia: Incidencia | null } | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [errorModal, setErrorModal] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)

    try {
      const respuesta = await listarIncidencias()
      setIncidencias(respuesta.data)
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  async function guardar(datos: IncidenciaPayload) {
    setGuardando(true)
    setErrorModal(null)

    try {
      if (modal?.incidencia) {
        await actualizarIncidencia(modal.incidencia.id, datos)
      } else {
        await crearIncidencia(datos)
      }
      setModal(null)
      await cargar()
    } catch (fallo) {
      setErrorModal(mensajeDeError(fallo))
    } finally {
      setGuardando(false)
    }
  }

  async function borrar(incidencia: Incidencia) {
    if (!window.confirm(`¿Eliminar la incidencia "${incidencia.descripcion.slice(0, 60)}…"?`)) return

    try {
      await eliminarIncidencia(incidencia.id)
      await cargar()
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    }
  }

  const abiertas = incidencias.filter((item) => item.estado !== 'resuelta').length

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold">Incidencias operativas</h1>
            <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
              MongoDB · incidencias
            </span>
          </div>
          <p className="text-sm text-pc-muted">
            Registro y seguimiento documental de las incidencias del patio.
          </p>
        </div>
        <button type="button" className="pc-btn-primary" onClick={() => setModal({ incidencia: null })}>
          Nueva incidencia
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="pc-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-pc-muted">Total</p>
          <p className="mt-1 text-2xl font-bold">{incidencias.length}</p>
          <p className="text-xs text-pc-muted">Incidencias registradas</p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-pc-muted">Pendientes</p>
          <p className="mt-1 text-2xl font-bold text-pc-warn">{abiertas}</p>
          <p className="text-xs text-pc-muted">Abiertas o en revisión</p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-pc-muted">Seguimiento</p>
          <p className="mt-1 text-sm font-semibold text-pc-mint">Operativo</p>
          <p className="text-xs text-pc-muted">Registro del patio</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-4 py-3 text-sm text-pc-danger">
          {error}
        </div>
      )}

      <section className="pc-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pc-border px-4 py-3">
          <h2 className="text-sm font-semibold">Registro de incidencias</h2>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-pc-mint/40 bg-pc-mint/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-pc-mint">
              MongoDB
            </span>
            <span className="text-xs text-pc-muted">Colección incidencias</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="border-b border-pc-border text-[11px] uppercase tracking-wide text-pc-muted">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Gravedad</th>
                <th className="px-4 py-3">Ubicación</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Fotos</th>
                <th className="px-4 py-3">Reportó</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-pc-muted">Cargando incidencias…</td>
                </tr>
              )}
              {!cargando && incidencias.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-pc-muted">
                    Todavía no hay incidencias. Crea la primera para probar el CRUD.
                  </td>
                </tr>
              )}
              {!cargando && incidencias.map((incidencia) => (
                <tr key={incidencia.id} className="border-b border-pc-border/60 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 text-xs">{incidencia.fechaEvento?.slice(0, 10)}</td>
                  <td className="px-4 py-3">{TIPOS.find((item) => item.valor === incidencia.tipo)?.texto ?? incidencia.tipo}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-1 text-[10px] font-semibold uppercase ${COLOR_GRAVEDAD[incidencia.gravedad]}`}>
                      {incidencia.gravedad}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>{incidencia.patente ?? 'Sin patente'}</div>
                    <div className="text-pc-muted">{incidencia.fila ?? 'Sin fila'}</div>
                  </td>
                  <td className="max-w-[280px] px-4 py-3 text-xs">{incidencia.descripcion}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-1 text-[10px] font-semibold uppercase ${COLOR_ESTADO[incidencia.estado]}`}>
                      {ESTADOS.find((item) => item.valor === incidencia.estado)?.texto ?? incidencia.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {incidencia.fotos && incidencia.fotos.length > 0 ? (
                      <div className="flex items-center gap-1">
                        {incidencia.fotos.slice(0, 2).map((foto) => (
                          <a key={foto.ruta} href={urlArchivo(foto.url)} target="_blank" rel="noopener">
                            <img src={urlArchivo(foto.url)} alt="Foto de incidencia" className="h-10 w-12 rounded object-cover" />
                          </a>
                        ))}
                        {incidencia.fotos.length > 2 && (
                          <span className="text-[11px] text-pc-muted">+{incidencia.fotos.length - 2}</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-pc-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs">{incidencia.reportadoPor?.nombre ?? '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button type="button" className="pc-btn-ghost px-2 text-xs" onClick={() => setModal({ incidencia })}>
                        Editar
                      </button>
                      <button type="button" className="pc-btn-ghost px-2 text-xs text-pc-danger" onClick={() => void borrar(incidencia)}>
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-pc-border px-4 py-3 text-xs text-pc-muted">
          Las incidencias se mantienen separadas del historial de recepciones.
        </p>
      </section>

      <Modal
        abierto={modal !== null}
        titulo={modal?.incidencia ? 'Editar incidencia' : 'Nueva incidencia'}
        onCerrar={() => { setModal(null); setErrorModal(null) }}
        ancho="max-w-2xl"
      >
        <IncidenciaFormulario
          incidencia={modal?.incidencia ?? null}
          guardando={guardando}
          error={errorModal}
          onGuardar={(datos) => void guardar(datos)}
          onCancelar={() => { setModal(null); setErrorModal(null) }}
        />
      </Modal>
    </div>
  )
}
