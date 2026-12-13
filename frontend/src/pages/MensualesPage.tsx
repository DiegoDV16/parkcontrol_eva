import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAddressBook, faCalendarDays, faCar, faMoneyBillWave, faUser } from '@fortawesome/free-solid-svg-icons'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { Modal } from '../components/Modal'
import { useAuth } from '../auth/AuthContext'
import { ApiError, crearMensualidad, listarMensualidades, obtenerCatalogos } from '../lib/api'
import type { Catalogos, Mensualidad, MensualidadesPagina } from '../types'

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

function formatearFecha(fecha: string | null): string {
  if (!fecha) return '—'
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}-${mes}-${anio}`
}

function formatearClp(valor: number): string {
  return `$${Math.round(valor).toLocaleString('es-CL')}`
}

function calcularFin(fechaInicio: string): string {
  if (!fechaInicio) return ''
  const [anio, mes, dia] = fechaInicio.split('-').map(Number)
  const ultimoDiaMesSiguiente = new Date(anio, mes + 1, 0).getDate()
  const diaFin = Math.min(dia, ultimoDiaMesSiguiente)
  const mesFin = mes === 12 ? 1 : mes + 1
  const anioFin = mes === 12 ? anio + 1 : anio
  return `${anioFin}-${String(mesFin).padStart(2, '0')}-${String(diaFin).padStart(2, '0')}`
}

function estiloEstado(estado: Mensualidad['estado']): string {
  if (estado === 'activa') return 'border-pc-mint/40 bg-pc-mint/10 text-pc-mint'
  if (estado === 'cancelada') return 'border-pc-border bg-pc-panel2 text-pc-muted'
  return 'border-pc-danger/40 bg-pc-danger/10 text-pc-danger'
}

interface FormMensual {
  rut: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno: string
  telefono: string
  correo: string
  patente: string
  idMarca: string
  idModelo: string
  fechaInicio: string
}

const formInicial = (): FormMensual => ({
  rut: '',
  nombres: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  telefono: '',
  correo: '',
  patente: '',
  idMarca: '',
  idModelo: '',
  fechaInicio: fechaHoy(),
})

function SeccionMensual({
  icono,
  titulo,
  descripcion,
  children,
}: {
  icono: IconDefinition
  titulo: string
  descripcion: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-pc-border bg-pc-panel2/25 p-3 sm:p-4">
      <div className="mb-3 flex items-start gap-3 border-b border-pc-border/70 pb-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-pc-mint/25 bg-pc-mint/10 text-pc-mint">
          <FontAwesomeIcon icon={icono} className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold">{titulo}</h3>
          <p className="text-xs text-pc-muted">{descripcion}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

export function MensualesPage() {
  const { usuario } = useAuth()
  const [datos, setDatos] = useState<MensualidadesPagina | null>(null)
  const [catalogos, setCatalogos] = useState<Catalogos | null>(null)
  const [buscar, setBuscar] = useState('')
  const [buscarAplicado, setBuscarAplicado] = useState('')
  const [estado, setEstado] = useState('todas')
  const [pagina, setPagina] = useState(1)
  const [version, setVersion] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [form, setForm] = useState<FormMensual>(formInicial)
  const [guardando, setGuardando] = useState(false)
  const [errorModal, setErrorModal] = useState<string | null>(null)

  useEffect(() => {
    if (!aviso && !error) return
    const temporizador = window.setTimeout(() => {
      setAviso(null)
      setError(null)
    }, 5000)
    return () => window.clearTimeout(temporizador)
  }, [aviso, error])

  useEffect(() => {
    setCargando(true)
    setError(null)
    listarMensualidades({ buscar: buscarAplicado, estado, page: pagina })
      .then((respuesta) => setDatos(respuesta))
      .catch((fallo) => setError(fallo instanceof ApiError ? fallo.message : 'No se pudieron cargar los clientes mensuales.'))
      .finally(() => setCargando(false))
  }, [buscarAplicado, estado, pagina, version])

  useEffect(() => {
    obtenerCatalogos()
      .then((respuesta) => setCatalogos(respuesta))
      .catch(() => setError('No se pudieron cargar los modelos de vehículos.'))
  }, [])

  const modelos = catalogos?.marcas.find((marca) => String(marca.idMarca) === form.idMarca)?.modelos ?? []
  const finPreview = calcularFin(form.fechaInicio)
  const puedeCrear = usuario?.idRol === 1 || usuario?.idRol === 2

  function abrirModal() {
    setForm(formInicial())
    setErrorModal(null)
    setModalAbierto(true)
  }

  function cerrarModal() {
    if (guardando) return
    setModalAbierto(false)
    setErrorModal(null)
  }

  function campo<K extends keyof FormMensual>(nombre: K, valor: FormMensual[K]) {
    setForm((previo) => ({ ...previo, [nombre]: valor }))
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!form.idModelo) {
      setErrorModal('Selecciona la marca y el modelo del vehículo.')
      return
    }

    setGuardando(true)
    setErrorModal(null)
    setAviso(null)

    try {
      const respuesta = await crearMensualidad({
        rut: form.rut.trim(),
        nombres: form.nombres.trim(),
        apellidoPaterno: form.apellidoPaterno.trim(),
        apellidoMaterno: form.apellidoMaterno.trim() || null,
        telefono: form.telefono.trim() || null,
        correo: form.correo.trim() || null,
        patente: form.patente.trim().toUpperCase(),
        idModelo: Number(form.idModelo),
        fechaInicio: form.fechaInicio,
      })
      setModalAbierto(false)
      setAviso(`${respuesta.message} Vence el ${formatearFecha(respuesta.data.fechaFin)}.`)
      setVersion((actual) => actual + 1)
    } catch (fallo) {
      setErrorModal(fallo instanceof ApiError ? fallo.message : 'No se pudo registrar el cliente mensual.')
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
    setEstado('todas')
    setPagina(1)
  }

  const registros = datos?.data ?? []
  const montoMensual = datos?.resumen.montoMensual ?? 60000

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold">Clientes mensuales</h1>
          <p className="text-sm text-pc-muted">
            Mensualidad de {formatearClp(montoMensual)} · vence el mismo día del mes siguiente.
          </p>
        </div>
        {puedeCrear && (
          <button type="button" className="pc-btn-primary" onClick={abrirModal}>
            Nuevo cliente mensual
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">Activos</p>
          <p className="mt-2 text-3xl font-bold">{datos?.resumen.activas ?? 0}</p>
          <p className="mt-1 text-xs text-pc-muted">mensualidades vigentes</p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">Vencidos</p>
          <p className="mt-2 text-3xl font-bold text-pc-danger">{datos?.resumen.vencidas ?? 0}</p>
          <p className="mt-1 text-xs text-pc-muted">requieren renovación</p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">Ingreso mensual</p>
          <p className="mt-2 text-3xl font-bold">{formatearClp(datos?.resumen.ingresoMensual ?? 0)}</p>
          <p className="mt-1 text-xs text-pc-muted">según mensualidades activas</p>
        </div>
      </div>

      <form onSubmit={aplicarFiltros} className="pc-card p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <label htmlFor="mBuscar" className="pc-label">Buscar</label>
            <input
              id="mBuscar"
              className="pc-input"
              value={buscar}
              maxLength={80}
              onChange={(evento) => setBuscar(evento.target.value)}
              placeholder="Nombre, RUT, patente, marca o modelo"
            />
          </div>
          <div>
            <label htmlFor="mEstado" className="pc-label">Estado</label>
            <select
              id="mEstado"
              className="pc-input"
              value={estado}
              onChange={(evento) => {
                setEstado(evento.target.value)
                setPagina(1)
              }}
            >
              <option value="todas">Todas</option>
              <option value="activas">Activas</option>
              <option value="vencidas">Vencidas</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="submit" className="pc-btn-primary" disabled={cargando}>Filtrar</button>
          <button type="button" className="pc-btn-ghost" onClick={limpiarFiltros}>Limpiar</button>
          {datos && <span className="text-xs text-pc-muted">{datos.meta.total} cliente(s) mensual(es)</span>}
        </div>
      </form>

      <div className="pc-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-pc-border bg-pc-panel2/60 text-[11px] uppercase tracking-wider text-pc-muted">
              <tr>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Vehículo</th>
                <th className="px-4 py-3">Inicio</th>
                <th className="px-4 py-3">Vence</th>
                <th className="px-4 py-3">Días restantes</th>
                <th className="px-4 py-3 text-right">Mensualidad</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pc-border/70">
              {registros.map((item) => (
                <tr key={item.idSuscripcion} className="align-top hover:bg-pc-panel2/60">
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.cliente.nombre}</div>
                    <div className="text-xs text-pc-muted">{item.cliente.rut} · {item.cliente.telefono || 'Sin teléfono'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs font-bold tracking-wider">{item.vehiculo.patente}</div>
                    <div className="text-xs text-pc-muted">{item.vehiculo.marca} {item.vehiculo.modelo}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{formatearFecha(item.fechaInicio)}</td>
                  <td className="px-4 py-3 text-xs">{formatearFecha(item.fechaFin)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold ${item.estado === 'activa' ? 'text-pc-mint' : 'text-pc-danger'}`}>
                      {item.estado === 'activa' ? `${item.diasRestantes} día(s)` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatearClp(item.monto)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded border px-2 py-1 text-[10px] font-bold uppercase ${estiloEstado(item.estado)}`}>
                      {item.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!cargando && registros.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-pc-muted">
            No hay clientes mensuales registrados.
          </div>
        )}
        {cargando && <div className="px-4 py-8 text-center text-sm text-pc-muted">Cargando clientes mensuales…</div>}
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
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={aviso ? 'Registro exitoso' : 'No se pudo completar'}
            className="pc-card w-full max-w-md p-6 text-center"
          >
            <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
              aviso ? 'bg-pc-mint/10 text-pc-mint' : 'bg-pc-danger/10 text-pc-danger'
            }`}>
              {aviso ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                  <path d="M9 12l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                  <path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <h2 className="mt-3 text-base font-bold">
              {aviso ? 'Registro exitoso' : 'No se pudo completar'}
            </h2>
            <p className={`mt-2 text-sm ${aviso ? 'text-pc-text' : 'text-pc-danger'}`}>
              {aviso ?? error}
            </p>
            <button
              type="button"
              className="pc-btn-primary mt-5 w-full"
              onClick={() => {
                setAviso(null)
                setError(null)
              }}
            >
              Aceptar
            </button>
          </div>
        </div>
      )}

      <Modal abierto={modalAbierto} titulo="Nuevo cliente mensual" onCerrar={cerrarModal} ancho="max-w-3xl">
        <form onSubmit={(evento) => void guardar(evento)} className="space-y-4">
          <SeccionMensual
            icono={faUser}
            titulo="Datos personales"
            descripcion="Identificación de quien contrata la mensualidad"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="mRut" className="pc-label">RUT *</label>
                <input id="mRut" className="pc-input" required maxLength={13} value={form.rut} onChange={(e) => campo('rut', e.target.value)} placeholder="12.345.678-9" />
              </div>
              <div>
                <label htmlFor="mNombres" className="pc-label">Nombres *</label>
                <input id="mNombres" className="pc-input" required maxLength={65} value={form.nombres} onChange={(e) => campo('nombres', e.target.value)} />
              </div>
              <div>
                <label htmlFor="mApellidoPaterno" className="pc-label">Apellido paterno *</label>
                <input id="mApellidoPaterno" className="pc-input" required maxLength={30} value={form.apellidoPaterno} onChange={(e) => campo('apellidoPaterno', e.target.value)} />
              </div>
              <div>
                <label htmlFor="mApellidoMaterno" className="pc-label">Apellido materno</label>
                <input id="mApellidoMaterno" className="pc-input" maxLength={30} value={form.apellidoMaterno} onChange={(e) => campo('apellidoMaterno', e.target.value)} />
              </div>
            </div>
          </SeccionMensual>

          <SeccionMensual
            icono={faAddressBook}
            titulo="Contacto"
            descripcion="Datos para avisos y renovaciones"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="mTelefono" className="pc-label">Teléfono</label>
                <input id="mTelefono" className="pc-input" maxLength={13} value={form.telefono} onChange={(e) => campo('telefono', e.target.value)} placeholder="+56912345678" />
              </div>
              <div>
                <label htmlFor="mCorreo" className="pc-label">Correo</label>
                <input id="mCorreo" type="email" className="pc-input" maxLength={65} value={form.correo} onChange={(e) => campo('correo', e.target.value)} />
              </div>
            </div>
          </SeccionMensual>

          <SeccionMensual
            icono={faCar}
            titulo="Vehículo"
            descripcion="Vehículo asociado a la mensualidad"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="mPatente" className="pc-label">Patente *</label>
                <input id="mPatente" className="pc-input text-uppercase" required maxLength={7} value={form.patente} onChange={(e) => campo('patente', e.target.value.toUpperCase())} placeholder="BBBB12" />
              </div>
              <div>
                <label htmlFor="mMarca" className="pc-label">Marca *</label>
                <select id="mMarca" className="pc-input" required value={form.idMarca} onChange={(e) => setForm((previo) => ({ ...previo, idMarca: e.target.value, idModelo: '' }))}>
                  <option value="">Selecciona</option>
                  {catalogos?.marcas.map((marca) => <option key={marca.idMarca} value={marca.idMarca}>{marca.marca}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="mModelo" className="pc-label">Modelo *</label>
                <select id="mModelo" className="pc-input" required value={form.idModelo} onChange={(e) => campo('idModelo', e.target.value)}>
                  <option value="">Selecciona</option>
                  {modelos.map((modelo) => <option key={modelo.idModelo} value={modelo.idModelo}>{modelo.modelo}</option>)}
                </select>
              </div>
            </div>
          </SeccionMensual>

          <SeccionMensual
            icono={faCalendarDays}
            titulo="Mensualidad"
            descripcion="Período de cobertura y valor del plan"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="relative rounded-lg border border-pc-mint/30 bg-pc-mint/5 px-3 py-2 focus-within:border-pc-mint focus-within:ring-2 focus-within:ring-pc-mint/20">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-pc-muted">
                  <FontAwesomeIcon icon={faCalendarDays} className="h-3 w-3" /> Inicio *
                </p>
                <p className="mt-1 text-sm font-bold text-pc-mint">{formatearFecha(form.fechaInicio)}</p>
                <input
                  id="mFechaInicio"
                  type="date"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  required
                  aria-label="Fecha de inicio de la mensualidad"
                  value={form.fechaInicio}
                  onChange={(e) => campo('fechaInicio', e.target.value)}
                />
              </div>
              <div className="rounded-lg border border-pc-mint/30 bg-pc-mint/5 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-pc-muted">
                  <FontAwesomeIcon icon={faCalendarDays} className="h-3 w-3" /> Vence
                </p>
                <p className="mt-1 text-sm font-bold text-pc-mint">{formatearFecha(finPreview)}</p>
              </div>
              <div className="rounded-lg border border-pc-mint/30 bg-pc-mint/5 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-pc-muted">
                  <FontAwesomeIcon icon={faMoneyBillWave} className="h-3 w-3" /> Valor mensual
                </p>
                <p className="mt-1 text-sm font-bold text-pc-mint">{formatearClp(montoMensual)}</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-pc-muted">
              Si el inicio es un día que no existe en el mes siguiente, la mensualidad vence el último día de ese mes.
            </p>
          </SeccionMensual>

          {errorModal && (
            <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-3 py-2 text-sm text-pc-danger">{errorModal}</div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" className="pc-btn-ghost" onClick={cerrarModal} disabled={guardando}>Cancelar</button>
            <button type="submit" className="pc-btn-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Registrar mensualidad'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
