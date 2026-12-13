import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRightFromBracket,
  faArrowRightToBracket,
  faCalendarDays,
  faCamera,
  faCar,
  faClock,
  faImages,
  faRobot,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { Modal } from '../components/Modal'
import { CamaraFoto } from '../components/inspeccion/CamaraFoto'
import {
  ApiError,
  crearMovimiento,
  detectarDaniosMovimiento,
  listarMensualidades,
  listarMovimientos,
  registrarSalidaMovimiento,
  subirFotoMovimiento,
  urlArchivo,
} from '../lib/api'
import type { DeteccionDanio, DeteccionDaniosResponse, Mensualidad, MovimientoMensual, MovimientosPagina } from '../types'

function fechaHoy(): string {
  const partes = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const valor = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value ?? ''
  return `${valor('year')}-${valor('month')}-${valor('day')}`
}

function horaAhora(): string {
  const partes = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())
  const valor = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value ?? ''
  return `${valor('hour')}:${valor('minute')}`
}

function formatearFecha(fecha: string | null): string {
  if (!fecha) return '—'
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}-${mes}-${anio}`
}

function formatearFechaHora(fecha: string | null, hora: string | null): string {
  if (!fecha) return '—'
  return `${formatearFecha(fecha)} · ${hora ?? '--:--'}`
}

function FotoDetectada({
  url,
  ancho,
  alto,
  detecciones,
  alt = 'Foto del vehículo',
  clase = 'h-40',
}: {
  url: string
  ancho?: number | null
  alto?: number | null
  detecciones?: DeteccionDanio[]
  alt?: string
  clase?: string
}) {
  const cajas = detecciones ?? []

  return (
    <div className="relative overflow-hidden rounded-lg border border-pc-border bg-pc-panel2">
      <img src={urlArchivo(url)} alt={alt} className={`${clase} w-full object-cover`} />
      {Boolean(ancho && alto) &&
        cajas.map((deteccion, indice) => {
          const [x1, y1, x2, y2] = deteccion.bbox
          const left = (x1 / Number(ancho)) * 100
          const top = (y1 / Number(alto)) * 100
          const width = ((x2 - x1) / Number(ancho)) * 100
          const height = ((y2 - y1) / Number(alto)) * 100

          return (
            <div
              key={`${deteccion.clase}-${indice}`}
              className="absolute border-2 border-pc-warn bg-pc-warn/10"
              style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
            >
              <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-black/85 px-1.5 py-0.5 text-[10px] font-semibold text-pc-warn">
                {deteccion.claseEs} · {Math.round(deteccion.confianza * 100)}%
              </span>
            </div>
          )
        })}
    </div>
  )
}

function SeccionMovimiento({
  icono,
  titulo,
  children,
}: {
  icono: IconDefinition
  titulo: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-pc-border bg-pc-panel2/25 p-3 sm:p-4">
      <div className="mb-3 flex items-center gap-3 border-b border-pc-border/70 pb-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-pc-mint/25 bg-pc-mint/10 text-pc-mint">
          <FontAwesomeIcon icon={icono} className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold">{titulo}</h3>
      </div>
      {children}
    </section>
  )
}

export function MovimientosPage() {
  const [datos, setDatos] = useState<MovimientosPagina | null>(null)
  const [buscar, setBuscar] = useState('')
  const [buscarAplicado, setBuscarAplicado] = useState('')
  const [estado, setEstado] = useState('todos')
  const [pagina, setPagina] = useState(1)
  const [version, setVersion] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const [activos, setActivos] = useState<Mensualidad[]>([])
  const [cargandoActivos, setCargandoActivos] = useState(false)
  const [modalIngreso, setModalIngreso] = useState(false)
  const [formIngreso, setFormIngreso] = useState({ idSuscripcion: '', fechaIngreso: fechaHoy() })
  const [fotos, setFotos] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const previewsRef = useRef<string[]>([])
  const capturaNativa = useRef<HTMLInputElement>(null)

  const [salida, setSalida] = useState<MovimientoMensual | null>(null)
  const [formSalida, setFormSalida] = useState({ fechaSalida: fechaHoy(), horaSalida: horaAhora() })
  const [fotosMovimiento, setFotosMovimiento] = useState<MovimientoMensual | null>(null)
  const [analizandoFoto, setAnalizandoFoto] = useState<number | null>(null)
  const [analizandoTodas, setAnalizandoTodas] = useState(false)
  const [errorAnalisis, setErrorAnalisis] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [errorModal, setErrorModal] = useState<string | null>(null)
  const [camaraAbierta, setCamaraAbierta] = useState(false)
  const [analizarIA, setAnalizarIA] = useState(true)
  const [modalIA, setModalIA] = useState(false)
  const [resultadosIA, setResultadosIA] = useState<Array<{ url: string; resultado: DeteccionDaniosResponse }>>([])
  const [fallosIA, setFallosIA] = useState(0)

  useEffect(() => {
    setCargando(true)
    setError(null)
    listarMovimientos({ buscar: buscarAplicado, estado, page: pagina })
      .then((respuesta) => setDatos(respuesta))
      .catch((fallo) => setError(fallo instanceof ApiError ? fallo.message : 'No se pudieron cargar los movimientos.'))
      .finally(() => setCargando(false))
  }, [buscarAplicado, estado, pagina, version])

  useEffect(() => {
    if (!aviso && !error) return
    const temporizador = window.setTimeout(() => {
      setAviso(null)
      setError(null)
    }, 5000)
    return () => window.clearTimeout(temporizador)
  }, [aviso, error])

  useEffect(() => () => {
    previewsRef.current.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  function limpiarFotos() {
    previewsRef.current.forEach((url) => URL.revokeObjectURL(url))
    previewsRef.current = []
    setFotos([])
    setPreviews([])
  }

  function abrirIngreso() {
    setFormIngreso({ idSuscripcion: '', fechaIngreso: fechaHoy() })
    setErrorModal(null)
    setResultadosIA([])
    setFallosIA(0)
    setModalIA(false)
    limpiarFotos()
    setModalIngreso(true)
    setCargandoActivos(true)
    listarMensualidades({ estado: 'activas', per_page: 100 })
      .then((respuesta) => setActivos(respuesta.data))
      .catch(() => setErrorModal('No se pudieron cargar los clientes mensuales activos.'))
      .finally(() => setCargandoActivos(false))
  }

  function cerrarIngreso() {
    if (guardando) return
    setModalIngreso(false)
    setErrorModal(null)
    limpiarFotos()
  }

  function agregarArchivos(seleccionadas: File[]) {
    const imagenes = seleccionadas.filter((archivo) => archivo.type.startsWith('image/'))
    if (imagenes.length === 0) return
    const nuevasPreviews = imagenes.map((archivo) => URL.createObjectURL(archivo))
    previewsRef.current.push(...nuevasPreviews)
    setFotos((previas) => [...previas, ...imagenes])
    setPreviews((previas) => [...previas, ...nuevasPreviews])
  }

  function agregarFotos(evento: ChangeEvent<HTMLInputElement>) {
    agregarArchivos(Array.from(evento.target.files ?? []))
    evento.target.value = ''
  }

  function capturarFoto(archivo: File) {
    agregarArchivos([archivo])
    setCamaraAbierta(false)
  }

  function abrirCamara() {
    const media = (navigator as Navigator & { mediaDevices?: MediaDevices }).mediaDevices
    if (window.isSecureContext && typeof media?.getUserMedia === 'function') {
      setCamaraAbierta(true)
      return
    }

    // En HTTP/LAN la webcam está bloqueada; se usa la cámara nativa.
    capturaNativa.current?.click()
  }

  function quitarFoto(indice: number) {
    const url = previews[indice]
    if (url) {
      URL.revokeObjectURL(url)
      previewsRef.current = previewsRef.current.filter((item) => item !== url)
    }
    setFotos((previas) => previas.filter((_, posicion) => posicion !== indice))
    setPreviews((previas) => previas.filter((_, posicion) => posicion !== indice))
  }

  async function guardarIngreso(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!formIngreso.idSuscripcion) {
      setErrorModal('Selecciona el cliente mensual.')
      return
    }
    if (fotos.length === 0) {
      setErrorModal('Agrega al menos una fotografía del vehículo.')
      return
    }

    setGuardando(true)
    setErrorModal(null)
    setAviso(null)
    let idMovimiento: number | null = null

    try {
      const respuesta = await crearMovimiento({
        idSuscripcion: Number(formIngreso.idSuscripcion),
        fechaIngreso: formIngreso.fechaIngreso,
        horaIngreso: horaAhora(),
      })
      idMovimiento = respuesta.data.idMovimiento

      const guardadas: Array<{ idFoto: number; url: string }> = []
      for (const foto of fotos) {
        const subida = await subirFotoMovimiento(idMovimiento, foto)
        guardadas.push({ idFoto: subida.data.idFoto, url: subida.data.url })
      }

      const resultados: Array<{ url: string; resultado: DeteccionDaniosResponse }> = []
      let fallos = 0

      if (analizarIA) {
        for (const foto of guardadas) {
          try {
            const resultado = await detectarDaniosMovimiento(idMovimiento, foto.idFoto)
            resultados.push({ url: foto.url, resultado })
          } catch {
            fallos += 1
          }
        }
      }

      setModalIngreso(false)
      limpiarFotos()
      setResultadosIA(resultados)
      setFallosIA(fallos)
      setVersion((actual) => actual + 1)

      if (analizarIA) {
        setModalIA(true)
      } else {
        setAviso(`${respuesta.message} ${guardadas.length} fotografía(s) guardada(s).`)
      }
    } catch (fallo) {
      setVersion((actual) => actual + 1)
      if (idMovimiento !== null) {
        setModalIngreso(false)
        limpiarFotos()
        setAviso('El ingreso quedó registrado, pero no se pudieron subir todas las fotografías.')
      } else {
        setErrorModal(fallo instanceof ApiError ? fallo.message : 'No se pudo registrar el ingreso.')
      }
    } finally {
      setGuardando(false)
    }
  }

  function abrirFotosMovimiento(movimiento: MovimientoMensual) {
    setErrorAnalisis(null)
    setFotosMovimiento(movimiento)
  }

  function aplicarDeteccion(idMovimiento: number, idFoto: number, resultado: DeteccionDaniosResponse) {
    const actualizarFotos = (fotosActuales: MovimientoMensual['fotos']) =>
      fotosActuales.map((foto) =>
        foto.idFoto === idFoto
          ? {
              ...foto,
              modelo: resultado.modelo,
              ancho: resultado.ancho,
              alto: resultado.alto,
              ms: resultado.ms,
              detecciones: resultado.detecciones,
            }
          : foto,
      )

    setFotosMovimiento((actual) =>
      actual && actual.idMovimiento === idMovimiento
        ? { ...actual, fotos: actualizarFotos(actual.fotos) }
        : actual,
    )

    setDatos((actual) =>
      actual
        ? {
            ...actual,
            data: actual.data.map((movimiento) =>
              movimiento.idMovimiento === idMovimiento
                ? { ...movimiento, fotos: actualizarFotos(movimiento.fotos) }
                : movimiento,
            ),
          }
        : actual,
    )
  }

  async function analizarFoto(idFoto: number) {
    if (!fotosMovimiento || analizandoFoto !== null || analizandoTodas) return
    setAnalizandoFoto(idFoto)
    setErrorAnalisis(null)

    try {
      const resultado = await detectarDaniosMovimiento(fotosMovimiento.idMovimiento, idFoto)
      aplicarDeteccion(fotosMovimiento.idMovimiento, idFoto, resultado)
    } catch (fallo) {
      setErrorAnalisis(
        fallo instanceof ApiError ? fallo.message : 'No se pudo analizar la fotografía.',
      )
    } finally {
      setAnalizandoFoto(null)
    }
  }

  async function analizarTodasLasFotos() {
    if (!fotosMovimiento || analizandoFoto !== null || analizandoTodas) return
    setAnalizandoTodas(true)
    setErrorAnalisis(null)
    let fallos = 0

    for (const foto of fotosMovimiento.fotos) {
      try {
        const resultado = await detectarDaniosMovimiento(fotosMovimiento.idMovimiento, foto.idFoto)
        aplicarDeteccion(fotosMovimiento.idMovimiento, foto.idFoto, resultado)
      } catch {
        fallos += 1
      }
    }

    if (fallos > 0) {
      setErrorAnalisis(`${fallos} fotografía(s) no se pudieron analizar.`)
    }
    setAnalizandoTodas(false)
  }

  function abrirSalida(movimiento: MovimientoMensual) {
    setSalida(movimiento)
    setFormSalida({ fechaSalida: fechaHoy(), horaSalida: horaAhora() })
    setErrorModal(null)
  }

  async function guardarSalida(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!salida) return
    setGuardando(true)
    setErrorModal(null)
    setAviso(null)

    try {
      const respuesta = await registrarSalidaMovimiento(salida.idMovimiento, formSalida)
      setSalida(null)
      setAviso(respuesta.message)
      setVersion((actual) => actual + 1)
    } catch (fallo) {
      setErrorModal(fallo instanceof ApiError ? fallo.message : 'No se pudo registrar la salida.')
    } finally {
      setGuardando(false)
    }
  }

  function aplicarFiltros(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setPagina(1)
    setBuscarAplicado(buscar.trim())
  }

  function limpiarFiltros() {
    setBuscar('')
    setBuscarAplicado('')
    setEstado('todos')
    setPagina(1)
  }

  const registros = datos?.data ?? []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold">Ingresos y salidas</h1>
          <p className="text-sm text-pc-muted">Control de entradas y salidas de clientes mensuales.</p>
        </div>
        <button type="button" className="pc-btn-primary" onClick={abrirIngreso}>
          <FontAwesomeIcon icon={faArrowRightToBracket} className="h-4 w-4" /> Registrar ingreso
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">Dentro del estacionamiento</p>
          <p className="mt-2 text-3xl font-bold text-pc-mint">{datos?.resumen.dentro ?? 0}</p>
          <p className="mt-1 text-xs text-pc-muted">vehículos sin salida registrada</p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">Salidas registradas</p>
          <p className="mt-2 text-3xl font-bold">{datos?.resumen.fuera ?? 0}</p>
          <p className="mt-1 text-xs text-pc-muted">movimientos completados</p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">Movimientos</p>
          <p className="mt-2 text-3xl font-bold">{datos?.meta.total ?? 0}</p>
          <p className="mt-1 text-xs text-pc-muted">registros históricos</p>
        </div>
      </div>

      <form onSubmit={aplicarFiltros} className="pc-card p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <label htmlFor="movBuscar" className="pc-label">Buscar</label>
            <input
              id="movBuscar"
              className="pc-input"
              value={buscar}
              maxLength={80}
              onChange={(evento) => setBuscar(evento.target.value)}
              placeholder="Cliente, RUT o patente"
            />
          </div>
          <div>
            <label htmlFor="movEstado" className="pc-label">Estado</label>
            <select
              id="movEstado"
              className="pc-input"
              value={estado}
              onChange={(evento) => {
                setEstado(evento.target.value)
                setPagina(1)
              }}
            >
              <option value="todos">Todos</option>
              <option value="dentro">Dentro</option>
              <option value="fuera">Fuera</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="submit" className="pc-btn-primary" disabled={cargando}>Filtrar</button>
          <button type="button" className="pc-btn-ghost" onClick={limpiarFiltros}>Limpiar</button>
          {datos && <span className="text-xs text-pc-muted">{datos.meta.total} movimiento(s)</span>}
        </div>
      </form>

      <div className="pc-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-left text-sm">
            <thead className="border-b border-pc-border bg-pc-panel2/60 text-[11px] uppercase tracking-wider text-pc-muted">
              <tr>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Vehículo</th>
                <th className="px-4 py-3">Ingreso</th>
                <th className="px-4 py-3">Salida</th>
                <th className="px-4 py-3">Fotos</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pc-border/70">
              {registros.map((item) => (
                <tr key={item.idMovimiento} className="align-top hover:bg-pc-panel2/60">
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.cliente.nombre}</div>
                    <div className="text-xs text-pc-muted">{item.cliente.rut ?? 'Sin RUT'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs font-bold tracking-wider">{item.vehiculo.patente ?? '—'}</div>
                    <div className="text-xs text-pc-muted">{item.vehiculo.marca} {item.vehiculo.modelo}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{formatearFechaHora(item.fechaIngreso, item.horaIngreso)}</td>
                  <td className="px-4 py-3 text-xs">{formatearFechaHora(item.fechaSalida, item.horaSalida)}</td>
                  <td className="px-4 py-3">
                    <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold text-pc-mint hover:underline" onClick={() => abrirFotosMovimiento(item)}>
                      <FontAwesomeIcon icon={faImages} className="h-3 w-3" /> {item.fotos.length} foto(s)
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded border px-2 py-1 text-[10px] font-bold uppercase ${
                      item.estado === 'dentro'
                        ? 'border-pc-mint/40 bg-pc-mint/10 text-pc-mint'
                        : 'border-pc-border bg-pc-panel2 text-pc-muted'
                    }`}>
                      {item.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {item.estado === 'dentro' ? (
                      <button type="button" className="pc-btn-ghost px-3 text-xs" onClick={() => abrirSalida(item)}>
                        <FontAwesomeIcon icon={faArrowRightFromBracket} className="h-3 w-3" /> Registrar salida
                      </button>
                    ) : (
                      <span className="text-xs text-pc-muted">Completado</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!cargando && registros.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-pc-muted">
            No hay ingresos registrados. Usa “Registrar ingreso” para comenzar.
          </div>
        )}
        {cargando && <div className="px-4 py-8 text-center text-sm text-pc-muted">Cargando movimientos…</div>}
      </div>

      {datos && datos.meta.last_page > 1 && (
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="pc-btn-ghost text-xs" disabled={pagina <= 1 || cargando} onClick={() => setPagina((actual) => Math.max(1, actual - 1))}>
            Anterior
          </button>
          <span className="text-xs text-pc-muted">Página {datos.meta.current_page} de {datos.meta.last_page}</span>
          <button type="button" className="pc-btn-ghost text-xs" disabled={pagina >= datos.meta.last_page || cargando} onClick={() => setPagina((actual) => actual + 1)}>
            Siguiente
          </button>
        </div>
      )}

      {(aviso || error) && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4">
          <div role="alertdialog" aria-modal="true" className="pc-card w-full max-w-md p-6 text-center">
            <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${aviso ? 'bg-pc-mint/10 text-pc-mint' : 'bg-pc-danger/10 text-pc-danger'}`}>
              <FontAwesomeIcon icon={aviso ? faArrowRightToBracket : faArrowRightFromBracket} className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-base font-bold">{aviso ? 'Movimiento registrado' : 'No se pudo completar'}</h2>
            <p className={`mt-2 text-sm ${aviso ? 'text-pc-text' : 'text-pc-danger'}`}>{aviso ?? error}</p>
            <button type="button" className="pc-btn-primary mt-5 w-full" onClick={() => { setAviso(null); setError(null) }}>
              Aceptar
            </button>
          </div>
        </div>
      )}

      <Modal abierto={modalIngreso} titulo="Registrar ingreso" onCerrar={cerrarIngreso} ancho="max-w-2xl">
        <form onSubmit={(evento) => void guardarIngreso(evento)} className="space-y-4">
          <SeccionMovimiento icono={faUser} titulo="Cliente mensual">
            <label htmlFor="movCliente" className="pc-label">Cliente y vehículo *</label>
            <select
              id="movCliente"
              className="pc-input"
              required
              value={formIngreso.idSuscripcion}
              disabled={cargandoActivos}
              onChange={(evento) => setFormIngreso((previo) => ({ ...previo, idSuscripcion: evento.target.value }))}
            >
              <option value="">{cargandoActivos ? 'Cargando clientes…' : 'Selecciona un cliente mensual'}</option>
              {activos.map((item) => (
                <option key={item.idSuscripcion} value={item.idSuscripcion}>
                  {item.cliente.nombre} · {item.vehiculo.patente} · vence {formatearFecha(item.fechaFin)}
                </option>
              ))}
            </select>
            {!cargandoActivos && activos.length === 0 && (
              <p className="mt-2 text-xs text-pc-danger">No hay mensualidades activas. Registra primero un cliente mensual.</p>
            )}
          </SeccionMovimiento>

          <SeccionMovimiento icono={faCalendarDays} titulo="Fecha de ingreso">
            <div>
              <label htmlFor="movFecha" className="pc-label">Fecha *</label>
              <input id="movFecha" type="date" className="pc-input max-w-xs" required value={formIngreso.fechaIngreso} onChange={(evento) => setFormIngreso((previo) => ({ ...previo, fechaIngreso: evento.target.value }))} />
              <p className="mt-2 text-xs text-pc-muted">La hora de ingreso se registra automáticamente al confirmar.</p>
            </div>
          </SeccionMovimiento>

          <SeccionMovimiento icono={faCamera} titulo="Fotos del vehículo">
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                className="flex min-h-[96px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-pc-mint/40 bg-pc-mint/5 px-4 py-4 text-center transition hover:bg-pc-mint/10"
                onClick={abrirCamara}
              >
                <FontAwesomeIcon icon={faCamera} className="h-5 w-5 text-pc-mint" />
                <span className="text-sm font-semibold text-pc-mint">Tomar foto</span>
                <span className="text-xs text-pc-muted">Usa la cámara del dispositivo.</span>
              </button>
              <input
                ref={capturaNativa}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(evento) => {
                  const archivo = evento.target.files?.[0]
                  if (archivo) agregarArchivos([archivo])
                  evento.target.value = ''
                }}
              />

              <label className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-pc-border bg-pc-panel2/40 px-4 py-4 text-center transition hover:border-pc-mint/50 hover:bg-pc-panel2">
                <FontAwesomeIcon icon={faImages} className="h-5 w-5 text-pc-muted" />
                <span className="text-sm font-semibold text-pc-text">Subir archivo</span>
                <span className="text-xs text-pc-muted">Selecciona una o varias imágenes.</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={agregarFotos} />
              </label>
            </div>
            <p className="mt-2 text-xs text-pc-muted">
              La cámara requiere HTTPS o abrir la aplicación en localhost.
            </p>

            {previews.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {previews.map((url, indice) => (
                  <div key={url} className="group relative overflow-hidden rounded-lg border border-pc-border bg-pc-panel2">
                    <img src={url} alt={`Fotografía ${indice + 1}`} className="h-28 w-full object-cover" />
                    <button
                      type="button"
                      className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-xs font-bold text-white"
                      onClick={() => quitarFoto(indice)}
                      aria-label={`Quitar fotografía ${indice + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-2 text-xs text-pc-muted">{fotos.length} fotografía(s) seleccionada(s).</p>

            <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-pc-mint/25 bg-pc-mint/5 p-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[#0F766E]"
                checked={analizarIA}
                onChange={(evento) => setAnalizarIA(evento.target.checked)}
              />
              <span className="flex items-center gap-1.5 text-sm font-semibold text-pc-text">
                <FontAwesomeIcon icon={faRobot} className="h-3.5 w-3.5 text-pc-mint" />
                Analizar daños con IA
              </span>
            </label>
          </SeccionMovimiento>

          {errorModal && (
            <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-3 py-2 text-sm text-pc-danger">{errorModal}</div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" className="pc-btn-ghost" onClick={cerrarIngreso} disabled={guardando}>Cancelar</button>
            <button type="submit" className="pc-btn-primary" disabled={guardando || activos.length === 0}>
              <FontAwesomeIcon icon={faArrowRightToBracket} className="h-4 w-4" />
              {guardando ? (analizarIA ? 'Guardando y analizando…' : 'Guardando…') : 'Registrar ingreso'}
            </button>
          </div>
        </form>
      </Modal>

      <CamaraFoto
        abierto={camaraAbierta}
        onCerrar={() => setCamaraAbierta(false)}
        onCapturar={capturarFoto}
      />

      <Modal abierto={modalIA} titulo="Detección de daños" onCerrar={() => setModalIA(false)} ancho="max-w-3xl">
        <div className="space-y-4">
          <div className="rounded-lg border border-pc-mint/30 bg-pc-mint/5 px-4 py-3 text-sm text-pc-text">
            El ingreso quedó registrado. La IA analizó {resultadosIA.length} fotografía(s).
          </div>

          {fallosIA > 0 && (
            <div className="rounded-lg border border-pc-warn/40 bg-pc-warn/10 px-3 py-2 text-xs text-pc-warn">
              {fallosIA} fotografía(s) no se pudieron analizar. Puedes revisarlas más tarde.
            </div>
          )}

          {resultadosIA.map(({ url, resultado }) => {
            const danios = resultado.detecciones ?? []
            return (
              <div key={resultado.idFoto} className="space-y-1.5">
                <FotoDetectada
                  url={url}
                  ancho={resultado.ancho}
                  alto={resultado.alto}
                  detecciones={danios}
                  clase="h-56"
                  alt="Vehículo analizado por IA"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className={danios.length > 0 ? 'font-semibold text-pc-warn' : 'font-semibold text-pc-mint'}>
                    {danios.length > 0 ? `${danios.length} daño(s) detectado(s)` : 'Sin daños detectados'}
                  </span>
                  <span className="text-pc-muted">
                    {resultado.modelo} · {Math.round(resultado.ms ?? 0)} ms
                  </span>
                </div>
              </div>
            )
          })}

          {resultadosIA.length === 0 && (
            <p className="rounded-lg border border-pc-border bg-pc-panel2 px-4 py-6 text-center text-sm text-pc-muted">
              No se pudo completar el análisis de las fotografías.
            </p>
          )}

          <p className="text-xs text-pc-muted">
            La detección es asistida: el recepcionista debe confirmar cada daño.
          </p>

          <div className="flex justify-end">
            <button type="button" className="pc-btn-primary" onClick={() => setModalIA(false)}>
              Aceptar
            </button>
          </div>
        </div>
      </Modal>

      <Modal abierto={salida !== null} titulo="Registrar salida" onCerrar={() => !guardando && setSalida(null)} ancho="max-w-lg">
        {salida && (
          <form onSubmit={(evento) => void guardarSalida(evento)} className="space-y-4">
            <div className="rounded-xl border border-pc-border bg-pc-panel2/40 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <FontAwesomeIcon icon={faCar} className="h-4 w-4 text-pc-mint" /> {salida.vehiculo.patente}
              </div>
              <p className="mt-1 text-xs text-pc-muted">{salida.cliente.nombre} · Ingresó {formatearFechaHora(salida.fechaIngreso, salida.horaIngreso)}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="salFecha" className="pc-label">Fecha de salida *</label>
                <input id="salFecha" type="date" className="pc-input" required value={formSalida.fechaSalida} onChange={(evento) => setFormSalida((previo) => ({ ...previo, fechaSalida: evento.target.value }))} />
              </div>
              <div>
                <label htmlFor="salHora" className="pc-label">Hora de salida *</label>
                <div className="relative">
                  <FontAwesomeIcon icon={faClock} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pc-muted" />
                  <input id="salHora" type="time" className="pc-input pl-9" required value={formSalida.horaSalida} onChange={(evento) => setFormSalida((previo) => ({ ...previo, horaSalida: evento.target.value }))} />
                </div>
              </div>
            </div>
            {errorModal && (
              <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-3 py-2 text-sm text-pc-danger">{errorModal}</div>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className="pc-btn-ghost" onClick={() => setSalida(null)} disabled={guardando}>Cancelar</button>
              <button type="submit" className="pc-btn-primary" disabled={guardando}>
                <FontAwesomeIcon icon={faArrowRightFromBracket} className="h-4 w-4" />
                {guardando ? 'Guardando…' : 'Confirmar salida'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal abierto={fotosMovimiento !== null} titulo="Fotos del vehículo" onCerrar={() => setFotosMovimiento(null)} ancho="max-w-3xl">
        {fotosMovimiento && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-pc-muted">
                {fotosMovimiento.fotos.length} fotografía(s) del ingreso.
              </p>
              {fotosMovimiento.fotos.length > 0 && (
                <button
                  type="button"
                  className="pc-btn-ghost px-3 text-xs"
                  onClick={() => void analizarTodasLasFotos()}
                  disabled={analizandoTodas || analizandoFoto !== null}
                >
                  <FontAwesomeIcon icon={faRobot} className="h-3.5 w-3.5" />
                  {analizandoTodas ? 'Analizando…' : 'Analizar todas'}
                </button>
              )}
            </div>

            {errorAnalisis && (
              <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-3 py-2 text-xs text-pc-danger">
                {errorAnalisis}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {fotosMovimiento.fotos.map((foto) => {
                const analizada = Boolean(foto.modelo)
                const danios = foto.detecciones ?? []
                return (
                  <div key={foto.idFoto} className="space-y-1.5">
                    <FotoDetectada
                      url={foto.url}
                      ancho={foto.ancho}
                      alto={foto.alto}
                      detecciones={danios}
                      clase="h-40"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <p className={`text-[11px] ${danios.length ? 'font-semibold text-pc-warn' : analizada ? 'font-semibold text-pc-mint' : 'text-pc-muted'}`}>
                        {danios.length
                          ? `${danios.length} daño(s)`
                          : analizada
                            ? 'Sin daños detectados'
                            : 'Sin análisis IA'}
                      </p>
                      <button
                        type="button"
                        className="text-[10px] font-bold uppercase tracking-wide text-pc-mint hover:underline disabled:opacity-50"
                        onClick={() => void analizarFoto(foto.idFoto)}
                        disabled={analizandoTodas || analizandoFoto !== null}
                      >
                        {analizandoFoto === foto.idFoto ? 'Analizando…' : analizada ? 'Reanalizar' : 'Analizar IA'}
                      </button>
                    </div>
                  </div>
                )
              })}
              {fotosMovimiento.fotos.length === 0 && (
                <p className="col-span-full py-6 text-center text-sm text-pc-muted">Este movimiento no tiene fotografías.</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
