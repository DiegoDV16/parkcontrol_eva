import { useEffect, useState, type FormEvent, type MouseEvent as ReactMouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from '../components/Modal'
import { useAuth } from '../auth/AuthContext'
import { ApiError, actualizarIngreso, listarFilas, listarHistorial } from '../lib/api'
import type { Fila, HistorialItem, Paginated } from '../types'

interface MenuAcciones {
  item: HistorialItem
  left: number
  top: number
}

interface FormEdicion {
  nombres: string
  apellidoPaterno: string
  apellidoMaterno: string
  telefono: string
  correo: string
  fechaRegreso: string
  horaRegreso: string
  numeroVuelo: string
  idFilaEstacionamiento: string
  llaves: '1' | '0'
  observacion: string
}

function formatearClp(valor: number): string {
  return `$${Math.round(valor).toLocaleString('es-CL')}`
}

function formatearFecha(fecha: string | null): string {
  if (!fecha) return '—'
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}-${mes}-${anio}`
}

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

function estadoEstilo(estado: string): string {
  if (estado === 'abierto') return 'border-pc-mint/40 bg-pc-mint/10 text-pc-mint'
  if (estado === 'anulado') return 'border-pc-danger/40 bg-pc-danger/10 text-pc-danger'
  return 'border-pc-border bg-pc-panel2 text-pc-muted'
}

export function HistorialPage() {
  const { usuario } = useAuth()
  const [buscar, setBuscar] = useState('')
  const [buscarAplicado, setBuscarAplicado] = useState('')
  const [estado, setEstado] = useState('todos')
  const [campoFecha, setCampoFecha] = useState<'ingreso' | 'regreso'>('ingreso')
  const [desde, setDesde] = useState(fechaHoy)
  const [hasta, setHasta] = useState(fechaHoy)
  const [pagina, setPagina] = useState(1)
  const [datos, setDatos] = useState<Paginated<HistorialItem> | null>(null)
  const [cargando, setCargando] = useState(true)
  const [exportando, setExportando] = useState(false)
  const [mensajeExport, setMensajeExport] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const [editando, setEditando] = useState<HistorialItem | null>(null)
  const [formEdicion, setFormEdicion] = useState<FormEdicion | null>(null)
  const [filas, setFilas] = useState<Fila[]>([])
  const [guardandoEdicion, setGuardandoEdicion] = useState(false)
  const [errorEdicion, setErrorEdicion] = useState<string | null>(null)
  const [menuAcciones, setMenuAcciones] = useState<MenuAcciones | null>(null)
  const puedeInspeccionar = usuario?.idRol === 1 || usuario?.idRol === 2

  useEffect(() => {
    setCargando(true)
    setError(null)
    setMensajeExport(null)
    listarHistorial({ buscar: buscarAplicado, estado, campo_fecha: campoFecha, desde, hasta, page: pagina })
      .then((respuesta) => setDatos(respuesta))
      .catch((fallo) => {
        setError(fallo instanceof ApiError ? fallo.message : 'No se pudo cargar el historial.')
      })
      .finally(() => setCargando(false))
  }, [buscarAplicado, estado, campoFecha, desde, hasta, pagina, version])

  useEffect(() => {
    listarFilas()
      .then((respuesta) => setFilas(respuesta.data))
      .catch(() => setFilas([]))
  }, [])

  useEffect(() => {
    if (!menuAcciones) return

    function cerrarMenu(evento: MouseEvent) {
      const objetivo = evento.target as HTMLElement
      if (objetivo.closest('[data-menu-acciones], [data-menu-trigger]')) return
      setMenuAcciones(null)
    }

    function cerrarConEscape(evento: KeyboardEvent) {
      if (evento.key === 'Escape') setMenuAcciones(null)
    }

    function cerrarPorScroll() {
      setMenuAcciones(null)
    }

    document.addEventListener('mousedown', cerrarMenu)
    document.addEventListener('keydown', cerrarConEscape)
    window.addEventListener('scroll', cerrarPorScroll, true)
    window.addEventListener('resize', cerrarPorScroll)

    return () => {
      document.removeEventListener('mousedown', cerrarMenu)
      document.removeEventListener('keydown', cerrarConEscape)
      window.removeEventListener('scroll', cerrarPorScroll, true)
      window.removeEventListener('resize', cerrarPorScroll)
    }
  }, [menuAcciones])

  function aplicarFiltros(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setPagina(1)
    setBuscarAplicado(buscar.trim())
  }

  function limpiarFiltros() {
    setBuscar('')
    setBuscarAplicado('')
    setEstado('todos')
    setCampoFecha('ingreso')
    setDesde('')
    setHasta('')
    setPagina(1)
    setMensajeExport(null)
  }

  function filtrarHoy() {
    setDesde(fechaHoy())
    setHasta(fechaHoy())
    setPagina(1)
  }

  function abrirMenu(evento: ReactMouseEvent<HTMLButtonElement>, item: HistorialItem) {
    evento.stopPropagation()

    if (menuAcciones?.item.idIngreso === item.idIngreso) {
      setMenuAcciones(null)
      return
    }

    const rect = evento.currentTarget.getBoundingClientRect()
    const anchoMenu = 176
    const left = Math.max(8, Math.min(rect.right - anchoMenu, window.innerWidth - anchoMenu - 8))
    const top = Math.min(rect.bottom + 4, window.innerHeight - 120)

    setMenuAcciones({ item, left, top })
  }

  function abrirEdicion(item: HistorialItem) {
    setEditando(item)
    setErrorEdicion(null)
    setFormEdicion({
      nombres: item.cliente.nombres ?? '',
      apellidoPaterno: item.cliente.apellidoPaterno ?? '',
      apellidoMaterno: item.cliente.apellidoMaterno ?? '',
      telefono: item.cliente.telefono ?? '',
      correo: item.cliente.correo ?? '',
      fechaRegreso: item.fechaRegreso ?? '',
      horaRegreso: item.horaRegreso ?? '',
      numeroVuelo: item.numeroVuelo ?? '',
      idFilaEstacionamiento: item.idFila ? String(item.idFila) : '',
      llaves: item.llaves ? '1' : '0',
      observacion: item.observacion ?? '',
    })
  }

  function cerrarEdicion() {
    if (guardandoEdicion) return
    setEditando(null)
    setFormEdicion(null)
    setErrorEdicion(null)
  }

  function campoEdicion<K extends keyof FormEdicion>(nombre: K, valor: FormEdicion[K]) {
    setFormEdicion((previo) => (previo ? { ...previo, [nombre]: valor } : previo))
  }

  async function guardarEdicion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!editando || !formEdicion) return

    const idFila = Number(formEdicion.idFilaEstacionamiento)
    if (!idFila) {
      setErrorEdicion('Selecciona una fila.')
      return
    }

    setGuardandoEdicion(true)
    setErrorEdicion(null)

    try {
      const respuesta = await actualizarIngreso(editando.idIngreso, {
        nombres: formEdicion.nombres.trim(),
        apellidoPaterno: formEdicion.apellidoPaterno.trim(),
        apellidoMaterno: formEdicion.apellidoMaterno.trim() || null,
        telefono: formEdicion.telefono.trim() || null,
        correo: formEdicion.correo.trim() || null,
        fechaRegreso: formEdicion.fechaRegreso,
        horaRegreso: formEdicion.horaRegreso,
        numeroVuelo: formEdicion.numeroVuelo.trim() || null,
        idFilaEstacionamiento: idFila,
        llaves: formEdicion.llaves === '1',
        observacion: formEdicion.observacion.trim() || null,
      })

      const cambioMonto = respuesta.diferencia === 0
        ? 'El monto no cambió.'
        : `Cobro reajustado: ${formatearClp(respuesta.montoAnterior)} → ${formatearClp(respuesta.montoNuevo)}.`
      setAviso(`Recepción actualizada. ${cambioMonto}`)
      setEditando(null)
      setFormEdicion(null)
      setVersion((actual) => actual + 1)
    } catch (fallo) {
      setErrorEdicion(fallo instanceof ApiError ? fallo.message : 'No se pudo actualizar la recepción.')
    } finally {
      setGuardandoEdicion(false)
    }
  }

  async function exportarExcel() {
    setExportando(true)
    setMensajeExport(null)
    setError(null)

    try {
      const respuesta = await listarHistorial({
        buscar: buscarAplicado,
        estado,
        campo_fecha: campoFecha,
        desde,
        hasta,
        page: 1,
        per_page: 500,
      })
      const XLSX = await import('xlsx')
      const filas = respuesta.data.map((item) => ({
        'Quién retira': item.personaRetira?.nombre || item.cliente.nombre || 'Sin nombre',
        Teléfono: item.personaRetira?.telefono ?? item.cliente.telefono ?? '',
        Fila: item.fila ?? '',
        Marca: item.vehiculo.marca ?? '',
        Modelo: item.vehiculo.modelo ?? '',
        'Número de vuelo': item.numeroVuelo ?? '',
        'Hora de llegada': item.horaRegreso ?? '',
      }))

      const hoja = XLSX.utils.json_to_sheet(filas)
      hoja['!cols'] = [
        { wch: 30 },
        { wch: 18 },
        { wch: 8 },
        { wch: 16 },
        { wch: 20 },
        { wch: 16 },
        { wch: 16 },
      ]
      const libro = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(libro, hoja, 'Historial')
      XLSX.writeFile(libro, `historial-recepcion-${new Date().toISOString().slice(0, 10)}.xlsx`)
      setMensajeExport(`${filas.length} recepción(es) exportada(s) a Excel.`)
    } catch (fallo) {
      setError(fallo instanceof ApiError ? fallo.message : 'No se pudo generar el archivo Excel.')
    } finally {
      setExportando(false)
    }
  }

  const registros = datos?.data ?? []

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Historial de recepción</h1>
        <p className="text-sm text-pc-muted">
          Recepciones registradas, servicios, fila, estadía y regreso del vehículo.
        </p>
      </div>

      <form onSubmit={aplicarFiltros} className="pc-card p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <div className="xl:col-span-2">
            <label htmlFor="hBuscar" className="pc-label">Buscar</label>
            <input
              id="hBuscar"
              className="pc-input"
              value={buscar}
              maxLength={80}
              onChange={(evento) => setBuscar(evento.target.value)}
              placeholder="Nombre, RUT, patente, marca, modelo o vuelo"
            />
          </div>
          <div>
            <label htmlFor="hEstado" className="pc-label">Estado</label>
            <select
              id="hEstado"
              className="pc-input"
              value={estado}
              onChange={(evento) => {
                setEstado(evento.target.value)
                setPagina(1)
              }}
            >
              <option value="todos">Todos</option>
              <option value="abierto">Abiertos</option>
              <option value="cerrado">Cerrados</option>
              <option value="anulado">Anulados</option>
            </select>
          </div>
          <div>
            <label htmlFor="hCampoFecha" className="pc-label">Filtrar fecha de</label>
            <select
              id="hCampoFecha"
              className="pc-input"
              value={campoFecha}
              onChange={(evento) => {
                setCampoFecha(evento.target.value as 'ingreso' | 'regreso')
                setPagina(1)
              }}
            >
              <option value="ingreso">Ingreso</option>
              <option value="regreso">Regreso</option>
            </select>
          </div>
          <div>
            <label htmlFor="hDesde" className="pc-label">Desde</label>
            <input
              id="hDesde"
              type="date"
              className="pc-input"
              value={desde}
              onChange={(evento) => {
                setDesde(evento.target.value)
                setPagina(1)
              }}
            />
          </div>
          <div>
            <label htmlFor="hHasta" className="pc-label">Hasta</label>
            <input
              id="hHasta"
              type="date"
              className="pc-input"
              value={hasta}
              onChange={(evento) => {
                setHasta(evento.target.value)
                setPagina(1)
              }}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="submit" className="pc-btn-primary" disabled={cargando}>
            Filtrar
          </button>
          <button type="button" className="pc-btn-ghost" onClick={limpiarFiltros}>
            Limpiar
          </button>
          <button type="button" className="pc-btn-ghost" onClick={filtrarHoy}>
            Hoy
          </button>
          <button
            type="button"
            className="pc-btn-ghost"
            disabled={cargando || exportando || registros.length === 0}
            onClick={() => void exportarExcel()}
          >
            {exportando ? 'Generando Excel…' : 'Exportar Excel'}
          </button>
          {datos && (
            <span className="text-xs text-pc-muted">
              {datos.meta.total} recepción(es) encontrada(s)
              {desde && hasta
                ? ` · ${campoFecha === 'ingreso' ? 'ingreso' : 'regreso'} ${formatearFecha(desde)}`
                : ''}
            </span>
          )}
        </div>
        {mensajeExport && <p className="mt-2 text-xs text-pc-mint">{mensajeExport}</p>}
      </form>

      {error && (
        <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-4 py-3 text-sm text-pc-danger">
          {error}
        </div>
      )}
      {aviso && (
        <div className="rounded-lg border border-pc-mint/40 bg-pc-mint/10 px-4 py-3 text-sm text-pc-mint">
          {aviso}
        </div>
      )}

      <div className="pc-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1140px] text-left text-sm">
            <thead className="border-b border-pc-border bg-pc-panel2/60 text-[11px] uppercase tracking-wider text-pc-muted">
              <tr>
                <th className="px-4 py-3">Quién retira</th>
                <th className="px-4 py-3">Patente</th>
                <th className="px-4 py-3">Fila</th>
                <th className="px-4 py-3">Llaves</th>
                <th className="px-4 py-3">Marca / modelo</th>
                <th className="px-4 py-3">Servicios</th>
                <th className="px-4 py-3 text-right">Total estadía</th>
                <th className="px-4 py-3">Vuelo</th>
                <th className="px-4 py-3">Ingreso</th>
                <th className="px-4 py-3">Regreso</th>
                <th className="px-4 py-3">Estado</th>
                <th className="sticky right-0 z-10 bg-pc-panel2 px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-pc-border/70">
              {registros.map((item) => (
                <tr key={item.idIngreso} className="align-top hover:bg-pc-panel2/60">
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.personaRetira?.nombre || item.cliente.nombre || 'Sin nombre'}</div>
                    <div className="text-xs text-pc-muted">{item.personaRetira?.rut ?? item.cliente.rut}</div>
                    {item.personaRetira && (
                      <div className="mt-0.5 text-[10px] text-pc-muted">Cliente: {item.cliente.nombre}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded border border-pc-border bg-pc-panel2 px-2 py-1 font-mono text-xs font-bold tracking-wider">
                      {item.vehiculo.patente}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex min-w-8 items-center justify-center rounded border border-pc-mint/30 bg-pc-mint/10 px-2 py-1 text-xs font-bold text-pc-mint">
                      {item.fila ?? '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded border px-2 py-1 text-[11px] font-bold ${item.llaves ? 'border-pc-mint/30 bg-pc-mint/10 text-pc-mint' : 'border-pc-border bg-pc-panel2 text-pc-muted'}`}>
                      {item.llaves ? 'Sí' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.vehiculo.marca ?? '—'}</div>
                    <div className="text-xs text-pc-muted">{item.vehiculo.modelo ?? '—'}</div>
                  </td>
                  <td className="px-4 py-3">
                    {item.servicios.length === 0 ? (
                      <span className="text-xs text-pc-muted">Sin servicio</span>
                    ) : (
                      <div className="flex max-w-[220px] flex-wrap gap-1">
                        {item.servicios.map((servicio) => (
                          <span
                            key={servicio}
                            className="rounded border border-pc-mint/25 bg-pc-mint/5 px-2 py-0.5 text-[11px] text-pc-mint"
                          >
                            {servicio}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-pc-text">
                    {formatearClp(item.montoProyectado)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs">{item.numeroVuelo || '—'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs">
                      {formatearFecha(item.fechaInicio)}
                      {item.horaInicio ? ` · ${item.horaInicio}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs">
                      {formatearFecha(item.fechaRegreso)}
                      {item.horaRegreso ? ` · ${item.horaRegreso}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded border px-2 py-1 text-[10px] font-bold uppercase ${estadoEstilo(item.estado)}`}>
                      {item.estado}
                    </span>
                  </td>
                  <td className="sticky right-0 z-10 bg-pc-panel px-3 py-3 text-right shadow-[-8px_0_12px_rgba(15,23,42,0.04)]">
                    {puedeInspeccionar ? (
                      <button
                        type="button"
                        className="pc-btn-ghost min-h-[40px] min-w-[40px] px-2 text-lg leading-none"
                        data-menu-trigger
                        aria-label="Acciones de la recepción"
                        aria-haspopup="menu"
                        aria-expanded={menuAcciones?.item.idIngreso === item.idIngreso}
                        title="Acciones"
                        onClick={(evento) => abrirMenu(evento, item)}
                      >
                        ⋮
                      </button>
                    ) : (
                      <span className="text-xs text-pc-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!cargando && registros.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-pc-muted">
            <p>No hay recepciones que coincidan con los filtros.</p>
            <button type="button" className="pc-btn-ghost mt-3 text-xs" onClick={limpiarFiltros}>
              Ver todo el historial
            </button>
          </div>
        )}

        {cargando && (
          <div className="px-4 py-8 text-center text-sm text-pc-muted">Cargando historial…</div>
        )}
      </div>

      {menuAcciones && (
        <div
          data-menu-acciones
          role="menu"
          className="fixed z-[60] w-44 overflow-hidden rounded-lg border border-pc-border bg-pc-panel shadow-2xl"
          style={{ left: menuAcciones.left, top: menuAcciones.top }}
        >
          <button
            type="button"
            role="menuitem"
            className="block w-full px-3 py-2.5 text-left text-sm hover:bg-white/5"
            onClick={() => {
              const item = menuAcciones.item
              setMenuAcciones(null)
              abrirEdicion(item)
            }}
          >
            Editar
          </button>
          {menuAcciones.item.estado === 'abierto' && (
            <Link
              role="menuitem"
              to={`/inspeccion?ingreso=${menuAcciones.item.idIngreso}`}
              className="block w-full border-t border-pc-border/70 px-3 py-2.5 text-left text-sm hover:bg-white/5"
              onClick={() => setMenuAcciones(null)}
            >
              Inspeccionar
            </Link>
          )}
        </div>
      )}

      <Modal
        abierto={editando !== null}
        titulo="Editar recepción"
        onCerrar={cerrarEdicion}
        ancho="max-w-2xl"
      >
        {editando && formEdicion && (
          <form onSubmit={(evento) => void guardarEdicion(evento)} className="space-y-4">
            <div className="rounded-lg border border-pc-border bg-pc-panel2/30 px-3 py-2 text-xs text-pc-muted">
              <span className="font-semibold text-pc-text">{editando.vehiculo.patente}</span>
              {' · '}
              {editando.vehiculo.marca} {editando.vehiculo.modelo}
              {' · Ingreso '}
              {formatearFecha(editando.fechaInicio)} {editando.horaInicio}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="eNombres" className="pc-label">Nombres *</label>
                <input
                  id="eNombres"
                  className="pc-input"
                  required
                  maxLength={65}
                  value={formEdicion.nombres}
                  onChange={(evento) => campoEdicion('nombres', evento.target.value)}
                />
              </div>
              <div>
                <label htmlFor="eApellidoPaterno" className="pc-label">Apellido paterno *</label>
                <input
                  id="eApellidoPaterno"
                  className="pc-input"
                  required
                  maxLength={30}
                  value={formEdicion.apellidoPaterno}
                  onChange={(evento) => campoEdicion('apellidoPaterno', evento.target.value)}
                />
              </div>
              <div>
                <label htmlFor="eApellidoMaterno" className="pc-label">Apellido materno</label>
                <input
                  id="eApellidoMaterno"
                  className="pc-input"
                  maxLength={30}
                  value={formEdicion.apellidoMaterno}
                  onChange={(evento) => campoEdicion('apellidoMaterno', evento.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="eTelefono" className="pc-label">Teléfono</label>
                <input
                  id="eTelefono"
                  className="pc-input"
                  maxLength={13}
                  value={formEdicion.telefono}
                  onChange={(evento) => campoEdicion('telefono', evento.target.value)}
                />
              </div>
              <div>
                <label htmlFor="eCorreo" className="pc-label">Correo</label>
                <input
                  id="eCorreo"
                  type="email"
                  className="pc-input"
                  maxLength={65}
                  value={formEdicion.correo}
                  onChange={(evento) => campoEdicion('correo', evento.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="eFechaRegreso" className="pc-label">Fecha de regreso *</label>
                <input
                  id="eFechaRegreso"
                  type="date"
                  className="pc-input"
                  required
                  min={editando.fechaInicio}
                  value={formEdicion.fechaRegreso}
                  onChange={(evento) => campoEdicion('fechaRegreso', evento.target.value)}
                />
              </div>
              <div>
                <label htmlFor="eHoraRegreso" className="pc-label">Hora de regreso *</label>
                <input
                  id="eHoraRegreso"
                  type="time"
                  className="pc-input"
                  required
                  value={formEdicion.horaRegreso}
                  onChange={(evento) => campoEdicion('horaRegreso', evento.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="eNumeroVuelo" className="pc-label">Número de vuelo</label>
                <input
                  id="eNumeroVuelo"
                  className="pc-input"
                  maxLength={12}
                  value={formEdicion.numeroVuelo}
                  onChange={(evento) => campoEdicion('numeroVuelo', evento.target.value)}
                />
              </div>
              <div>
                <label htmlFor="eFila" className="pc-label">Fila *</label>
                <select
                  id="eFila"
                  className="pc-input"
                  required
                  value={formEdicion.idFilaEstacionamiento}
                  onChange={(evento) => campoEdicion('idFilaEstacionamiento', evento.target.value)}
                >
                  <option value="">Selecciona una fila</option>
                  {filas.map((fila) => (
                    <option key={fila.idFila} value={fila.idFila}>
                      {fila.fila} · {fila.libres} libres
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="eLlaves" className="pc-label">Llaves *</label>
                <select
                  id="eLlaves"
                  className="pc-input"
                  required
                  value={formEdicion.llaves}
                  onChange={(evento) => campoEdicion('llaves', evento.target.value as '1' | '0')}
                >
                  <option value="1">Sí, dejó llaves</option>
                  <option value="0">No dejó llaves</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="eObservacion" className="pc-label">Observación</label>
              <textarea
                id="eObservacion"
                className="pc-input min-h-20"
                maxLength={500}
                value={formEdicion.observacion}
                onChange={(evento) => campoEdicion('observacion', evento.target.value)}
              />
            </div>

            <div className="rounded-lg border border-pc-warn/30 bg-pc-warn/5 px-3 py-2 text-xs text-pc-warn">
              {editando.estado === 'abierto'
                ? 'Si cambias la fecha u hora de regreso, el total se recalcula automáticamente.'
                : 'Este ingreso está cerrado. Si cambias la fecha de regreso, se reajustará el monto y el pago registrado.'}
            </div>

            {errorEdicion && (
              <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-3 py-2 text-sm text-pc-danger">
                {errorEdicion}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button type="button" className="pc-btn-ghost" onClick={cerrarEdicion} disabled={guardandoEdicion}>
                Cancelar
              </button>
              <button type="submit" className="pc-btn-primary" disabled={guardandoEdicion}>
                {guardandoEdicion ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {datos && datos.meta.last_page > 1 && (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            className="pc-btn-ghost text-xs"
            disabled={pagina <= 1 || cargando}
            onClick={() => setPagina((actual) => Math.max(1, actual - 1))}
          >
            Anterior
          </button>
          <span className="text-xs text-pc-muted">
            Página {datos.meta.current_page} de {datos.meta.last_page}
          </span>
          <button
            type="button"
            className="pc-btn-ghost text-xs"
            disabled={pagina >= datos.meta.last_page || cargando}
            onClick={() => setPagina((actual) => actual + 1)}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  )
}
