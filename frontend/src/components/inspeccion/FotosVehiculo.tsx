import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Modal } from '../Modal'
import { guardarCorrecciones, urlArchivo } from '../../lib/api'
import type { DeteccionDanio, DeteccionDaniosResponse, FotoInspeccion } from '../../types'
import { CamaraFoto } from './CamaraFoto'

const CLASES_CORRECCION = [
  { value: 'dent', label: 'Abolladura' },
  { value: 'scratch', label: 'Rayón' },
  { value: 'crack', label: 'Trizadura' },
  { value: 'glass_shatter', label: 'Vidrio roto' },
  { value: 'lamp_broken', label: 'Foco roto' },
  { value: 'tire_flat', label: 'Neumático bajo' },
  { value: 'trizadura_parachoques', label: 'Trizadura de parachoques' },
  { value: 'rayon_plastico', label: 'Rayón de plástico' },
  { value: 'abolladura_plastico', label: 'Abolladura de plástico' },
  { value: 'danio_espejo', label: 'Daño de espejo' },
  { value: 'otro', label: 'Otro daño' },
]

const PARTES = [
  'espejo',
  'parachoques',
  'puerta',
  'capó',
  'techo',
  'guardabarros',
  'maletero',
  'vidrio',
  'rin',
  'otro',
]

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
            No quedan daños visibles. Si ves uno, regístralo como “daño no detectado”.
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
          {' '}Detección asistida: el recepcionista debe confirmar cada daño.
        </p>
      )}
    </div>
  )
}

function CorrectorDeteccion({
  foto,
  resultado,
  onActualizar,
  onNoDetectado,
}: {
  foto: FotoInspeccion
  resultado: DeteccionDaniosResponse
  onActualizar: (indice: number, cambios: Partial<DeteccionDanio>) => void
  onNoDetectado: (deteccion: DeteccionDanio) => void
}) {
  const [clases, setClases] = useState<Record<number, string>>(() => (
    resultado.detecciones.reduce<Record<number, string>>((acumulado, item, indice) => {
      acumulado[indice] = item.clase
      return acumulado
    }, {})
  ))
  const [partes, setPartes] = useState<Record<number, string>>({})
  const [guardando, setGuardando] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [mostrarNoDetectado, setMostrarNoDetectado] = useState(false)
  const [noDetectado, setNoDetectado] = useState({
    clase: 'rayon_plastico',
    parte: 'espejo',
    nota: '',
  })
  const [caja, setCaja] = useState<[number, number, number, number] | null>(null)
  const imagenRef = useRef<HTMLDivElement>(null)
  const inicioRef = useRef<{ x: number; y: number } | null>(null)
  const dibujandoRef = useRef(false)

  async function guardar(
    indice: number,
    accion: 'correcto' | 'falso_positivo' | 'otro_tipo',
  ) {
    const deteccion = resultado.detecciones[indice]
    setGuardando(`deteccion-${indice}`)
    setMensaje(null)
    setError(null)

    try {
      const clase = clases[indice] ?? deteccion.clase
      const claseEs = CLASES_CORRECCION.find((item) => item.value === clase)?.label ?? clase

      await guardarCorrecciones(foto.idFoto, {
        correcciones: [{
          accion,
          claseOriginal: deteccion.clase,
          claseCorregida: accion === 'falso_positivo' ? null : clase,
          parte: partes[indice] || null,
          bbox: deteccion.bbox,
          confianza: deteccion.confianza,
        }],
        modelo: resultado.modelo,
      })

      if (accion === 'falso_positivo') {
        onActualizar(indice, { descartado: true, corregido: false })
        setMensaje('Falso positivo descartado de la vista y guardado para reentrenamiento.')
      } else {
        onActualizar(indice, { clase, claseEs, descartado: false, corregido: true })
        setMensaje('Corrección aplicada a la vista y guardada para reentrenamiento.')
      }
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo guardar la corrección.')
    } finally {
      setGuardando(null)
    }
  }

  function punto(evento: ReactPointerEvent<HTMLDivElement>) {
    const rect = imagenRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }

    return {
      x: Math.max(0, Math.min(resultado.ancho, ((evento.clientX - rect.left) / rect.width) * resultado.ancho)),
      y: Math.max(0, Math.min(resultado.alto, ((evento.clientY - rect.top) / rect.height) * resultado.alto)),
    }
  }

  function iniciarCaja(evento: ReactPointerEvent<HTMLDivElement>) {
    if (evento.pointerType === 'mouse' && evento.button !== 0) return
    evento.preventDefault()

    const inicio = punto(evento)
    inicioRef.current = inicio
    dibujandoRef.current = true
    setCaja([inicio.x, inicio.y, inicio.x, inicio.y])
    try {
      evento.currentTarget.setPointerCapture(evento.pointerId)
    } catch {
      // Algunos navegadores no permiten capturar el puntero sintético.
    }
    setError(null)
  }

  function moverCaja(evento: ReactPointerEvent<HTMLDivElement>) {
    if (!dibujandoRef.current || !inicioRef.current) return
    evento.preventDefault()

    const puntoActual = punto(evento)
    const inicio = inicioRef.current
    setCaja([
      Math.min(inicio.x, puntoActual.x),
      Math.min(inicio.y, puntoActual.y),
      Math.max(inicio.x, puntoActual.x),
      Math.max(inicio.y, puntoActual.y),
    ])
  }

  function terminarCaja(evento: ReactPointerEvent<HTMLDivElement>) {
    if (!dibujandoRef.current || !inicioRef.current) return
    evento.preventDefault()

    const puntoFinal = punto(evento)
    const inicio = inicioRef.current
    const cajaFinal: [number, number, number, number] = [
      Math.min(inicio.x, puntoFinal.x),
      Math.min(inicio.y, puntoFinal.y),
      Math.max(inicio.x, puntoFinal.x),
      Math.max(inicio.y, puntoFinal.y),
    ]

    dibujandoRef.current = false
    inicioRef.current = null
    if (evento.currentTarget.hasPointerCapture(evento.pointerId)) {
      evento.currentTarget.releasePointerCapture(evento.pointerId)
    }

    if (cajaFinal[2] - cajaFinal[0] < 8 || cajaFinal[3] - cajaFinal[1] < 8) {
      setCaja(null)
      setError('Arrastra un rectángulo un poco más grande sobre el daño.')
      return
    }

    setCaja(cajaFinal)
  }

  async function guardarNoDetectado() {
    if (!caja) {
      setError('Primero marca con el dedo o el mouse la zona del daño no detectado.')
      return
    }

    setGuardando('no-detectado')
    setMensaje(null)
    setError(null)
    const claseEs = CLASES_CORRECCION.find((item) => item.value === noDetectado.clase)?.label
      ?? noDetectado.clase

    try {
      await guardarCorrecciones(foto.idFoto, {
        noDetectados: [{
          clase: noDetectado.clase,
          parte: noDetectado.parte || null,
          nota: noDetectado.nota || null,
          bbox: caja,
        }],
        modelo: resultado.modelo,
      })
      onNoDetectado({
        clase: noDetectado.clase,
        claseEs,
        bbox: caja,
        confianza: 1,
        corregido: true,
        manual: true,
      })
      setMensaje('Daño marcado, agregado a la vista y guardado para reentrenamiento.')
      setMostrarNoDetectado(false)
      setNoDetectado({ clase: 'rayon_plastico', parte: 'espejo', nota: '' })
      setCaja(null)
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo registrar el daño.')
    } finally {
      setGuardando(null)
    }
  }

  const cajaEstilo = caja
    ? {
        left: `${(caja[0] / resultado.ancho) * 100}%`,
        top: `${(caja[1] / resultado.alto) * 100}%`,
        width: `${((caja[2] - caja[0]) / resultado.ancho) * 100}%`,
        height: `${((caja[3] - caja[1]) / resultado.alto) * 100}%`,
      }
    : undefined

  return (
    <div className="mt-4 rounded-xl border border-pc-border bg-pc-panel2/25 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-pc-muted">
          Corregir y enseñar
        </p>
        <span className="text-[11px] text-pc-muted">
          Las detecciones bajo 50 % son solo posibles
        </span>
      </div>
      <p className="mt-1 text-xs text-pc-muted">
        Confirma, cambia el tipo o marca un falso positivo. Cada corrección se guarda para la próxima versión del modelo.
      </p>

      <div className="mt-3 space-y-2">
        {resultado.detecciones.length === 0 && (
          <p className="rounded-lg border border-dashed border-pc-border px-3 py-2 text-xs text-pc-muted">
            No hubo detecciones. Si ves un daño, regístralo abajo como “daño no detectado”.
          </p>
        )}

        {resultado.detecciones.map((deteccion, indice) => (
          <div key={`${deteccion.clase}-${indice}`} className="rounded-lg border border-pc-border p-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm">
                {deteccion.claseEs}
                <span className="ml-2 text-xs text-pc-muted">
                  {Math.round(deteccion.confianza * 100)} %
                </span>
              </span>
              <span className="text-[10px] uppercase text-pc-muted">Modelo: {deteccion.clase}</span>
            </div>

            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <select
                className="pc-input"
                value={clases[indice] ?? deteccion.clase}
                onChange={(evento) => setClases((previos) => ({ ...previos, [indice]: evento.target.value }))}
                aria-label="Tipo correcto"
              >
                {CLASES_CORRECCION.map((clase) => (
                  <option key={clase.value} value={clase.value}>{clase.label}</option>
                ))}
              </select>
              <select
                className="pc-input"
                value={partes[indice] ?? ''}
                onChange={(evento) => setPartes((previos) => ({ ...previos, [indice]: evento.target.value }))}
                aria-label="Parte del vehículo"
              >
                <option value="">Parte del vehículo (opcional)</option>
                {PARTES.map((parte) => (
                  <option key={parte} value={parte}>{parte}</option>
                ))}
              </select>
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="pc-btn-primary text-xs"
                disabled={guardando !== null}
                onClick={() => void guardar(
                  indice,
                  (clases[indice] ?? deteccion.clase) === deteccion.clase ? 'correcto' : 'otro_tipo',
                )}
              >
                {guardando === `deteccion-${indice}` ? 'Guardando…' : 'Guardar corrección'}
              </button>
              <button
                type="button"
                className="pc-btn-ghost text-xs"
                disabled={guardando !== null}
                onClick={() => void guardar(indice, 'falso_positivo')}
              >
                Falso positivo
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="pc-btn-ghost mt-3 text-xs"
        onClick={() => setMostrarNoDetectado((visible) => !visible)}
      >
        {mostrarNoDetectado ? 'Cancelar daño no detectado' : '+ Registrar daño no detectado'}
      </button>

      {mostrarNoDetectado && (
        <div className="mt-2 rounded-lg border border-pc-mint/30 bg-pc-mint/5 p-3">
          <p className="text-xs font-semibold">Daño que el modelo no vio</p>
          <p className="mt-1 text-xs text-pc-muted">
            Arrastra con el dedo o el mouse un rectángulo sobre la zona dañada.
          </p>
          <div
            ref={imagenRef}
            className="relative mt-2 w-full cursor-crosshair touch-none select-none overflow-hidden rounded-lg border border-pc-border bg-black"
            style={{ aspectRatio: `${resultado.ancho} / ${resultado.alto}` }}
            onPointerDown={iniciarCaja}
            onPointerMove={moverCaja}
            onPointerUp={terminarCaja}
            onPointerCancel={terminarCaja}
          >
            <img
              src={urlArchivo(foto.url)}
              alt="Marca el daño no detectado"
              draggable={false}
              className="pointer-events-none h-full w-full object-contain select-none"
            />
            {cajaEstilo && (
              <div
                className="pointer-events-none absolute border-2 border-pc-mint bg-pc-mint/15"
                style={cajaEstilo}
              >
                <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-black/85 px-1.5 py-0.5 text-[10px] font-semibold text-pc-mint">
                  Daño marcado
                </span>
              </div>
            )}
          </div>

          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <select
              className="pc-input"
              value={noDetectado.clase}
              onChange={(evento) => setNoDetectado((previo) => ({ ...previo, clase: evento.target.value }))}
              aria-label="Tipo de daño no detectado"
            >
              {CLASES_CORRECCION.map((clase) => (
                <option key={clase.value} value={clase.value}>{clase.label}</option>
              ))}
            </select>
            <select
              className="pc-input"
              value={noDetectado.parte}
              onChange={(evento) => setNoDetectado((previo) => ({ ...previo, parte: evento.target.value }))}
              aria-label="Parte del daño no detectado"
            >
              {PARTES.map((parte) => (
                <option key={parte} value={parte}>{parte}</option>
              ))}
            </select>
            <input
              className="pc-input"
              value={noDetectado.nota}
              maxLength={300}
              placeholder="Ej: rayón en espejo derecho"
              onChange={(evento) => setNoDetectado((previo) => ({ ...previo, nota: evento.target.value }))}
            />
          </div>
          <button
            type="button"
            className="pc-btn-primary mt-2 text-xs"
            disabled={guardando !== null}
            onClick={() => void guardarNoDetectado()}
          >
            {guardando === 'no-detectado' ? 'Guardando…' : 'Guardar daño no detectado'}
          </button>
        </div>
      )}

      {mensaje && <p className="mt-2 text-xs text-pc-mint">{mensaje}</p>}
      {error && <p className="mt-2 text-xs text-pc-danger">{error}</p>}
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

  function actualizarDeteccion(
    idFoto: number,
    indice: number,
    cambios: Partial<DeteccionDanio>,
  ) {
    function conCambio(resultado: DeteccionDaniosResponse): DeteccionDaniosResponse {
      return {
        ...resultado,
        detecciones: resultado.detecciones.map((item, posicion) => (
          posicion === indice ? { ...item, ...cambios } : item
        )),
      }
    }

    setDeteccion((previo) => (
      previo && previo.foto.idFoto === idFoto
        ? { ...previo, resultado: conCambio(previo.resultado) }
        : previo
    ))
    setResultados((previos) => previos?.map((item) => (
      item.foto.idFoto === idFoto
        ? { ...item, resultado: conCambio(item.resultado) }
        : item
    )) ?? previos)
  }

  function agregarDeteccionManual(idFoto: number, deteccion: DeteccionDanio) {
    function conDeteccion(resultado: DeteccionDaniosResponse): DeteccionDaniosResponse {
      return { ...resultado, detecciones: [...resultado.detecciones, deteccion] }
    }

    setDeteccion((previo) => (
      previo && previo.foto.idFoto === idFoto
        ? { ...previo, resultado: conDeteccion(previo.resultado) }
        : previo
    ))
    setResultados((previos) => previos?.map((item) => (
      item.foto.idFoto === idFoto
        ? { ...item, resultado: conDeteccion(item.resultado) }
        : item
    )) ?? previos)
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
            <CorrectorDeteccion
              key={`corrector-${deteccion.foto.idFoto}`}
              foto={deteccion.foto}
              resultado={deteccion.resultado}
              onActualizar={(indice, cambios) => actualizarDeteccion(deteccion.foto.idFoto, indice, cambios)}
              onNoDetectado={(nueva) => agregarDeteccionManual(deteccion.foto.idFoto, nueva)}
            />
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
                      <button
                        type="button"
                        className="pc-btn-ghost text-xs"
                        onClick={() => {
                          setResultados(null)
                          setDeteccion(item)
                        }}
                      >
                        Corregir
                      </button>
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
              Detección asistida: el recepcionista debe confirmar cada daño antes de registrar un cobro.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
