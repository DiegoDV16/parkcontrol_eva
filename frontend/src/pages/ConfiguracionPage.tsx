import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCashRegister,
  faChair,
  faFloppyDisk,
  faPen,
  faPlus,
  faTrash,
  faUsers,
} from '@fortawesome/free-solid-svg-icons'
import { ApiError, actualizarConfiguracion, actualizarFila, crearRol, eliminarRol, listarFilas, listarRoles, obtenerConfiguracion, actualizarRol } from '../lib/api'
import type { ConfiguracionData, Fila, Rol, RolPayload } from '../types'

function clp(valor: number): string {
  return `$${Math.round(valor || 0).toLocaleString('es-CL')}`
}

function mensajeDeError(fallo: unknown): string {
  if (fallo instanceof ApiError) {
    if (fallo.errors) {
      const primero = Object.values(fallo.errors)[0]
      if (Array.isArray(primero) && primero.length > 0) return primero[0]
    }
    return fallo.message
  }
  return 'No se pudo completar la operación.'
}

const niveles = [
  { valor: 1, texto: 'Administrador' },
  { valor: 2, texto: 'Recepcionista' },
  { valor: 3, texto: 'Jefatura' },
]

const rolInicial: RolPayload = { rol: '', descripcion: '', nivelAcceso: 2 }

export function ConfiguracionPage() {
  const [datos, setDatos] = useState<ConfiguracionData | null>(null)
  const [filas, setFilas] = useState<Fila[]>([])
  const [roles, setRoles] = useState<Rol[]>([])
  const [tab, setTab] = useState<'tarifas' | 'patios' | 'usuarios' | 'roles'>('tarifas')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [capacidades, setCapacidades] = useState<Record<number, string>>({})
  const [rolForm, setRolForm] = useState<RolPayload>(rolInicial)
  const [rolEditando, setRolEditando] = useState<Rol | null>(null)
  const [rolFormAbierto, setRolFormAbierto] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const [config, filasRespuesta, rolesRespuesta] = await Promise.all([
        obtenerConfiguracion(),
        listarFilas(),
        listarRoles(),
      ])
      setDatos(config)
      setFilas(filasRespuesta.data)
      setRoles(rolesRespuesta.data)
      setCapacidades(
        Object.fromEntries(filasRespuesta.data.map((fila) => [fila.idFila, String(fila.capacidadTotal)])),
      )
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  useEffect(() => {
    if (!aviso && !error) return
    const timer = window.setTimeout(() => {
      setAviso(null)
      setError(null)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [aviso, error])

  const categoriasPorId = useMemo(
    () => new Map((datos?.categorias ?? []).map((categoria) => [categoria.idCategoriaServicio, categoria])),
    [datos],
  )
  const lavadosPorId = useMemo(
    () => new Map((datos?.serviciosLavado ?? []).map((servicio) => [servicio.idTipoServicioLavado, servicio])),
    [datos],
  )

  function actualizarEstadia(id: number, precio: number) {
    setDatos((actual) =>
      actual
        ? {
            ...actual,
            tarifasEstadia: actual.tarifasEstadia.map((tarifa) =>
              tarifa.idTarifaEstadia === id ? { ...tarifa, precio } : tarifa,
            ),
          }
        : actual,
    )
  }

  function actualizarCategoria(id: number, campo: 'precioNormal' | 'precioMuySucio', valor: number | null) {
    setDatos((actual) =>
      actual
        ? {
            ...actual,
            categorias: actual.categorias.map((categoria) =>
              categoria.idCategoriaServicio === id ? { ...categoria, [campo]: valor } : categoria,
            ),
          }
        : actual,
    )
  }

  function actualizarLavado(id: number, campo: 'precioNormal' | 'precioMuySucio', valor: number | null) {
    setDatos((actual) =>
      actual
        ? {
            ...actual,
            tarifasLavado: actual.tarifasLavado.map((tarifa) =>
              tarifa.idTarifaServicioLavado === id ? { ...tarifa, [campo]: valor } : tarifa,
            ),
          }
        : actual,
    )
  }

  function actualizarExtra(id: number, valor: number) {
    setDatos((actual) =>
      actual
        ? {
            ...actual,
            extras: actual.extras.map((extra) =>
              extra.idServicioExtra === id ? { ...extra, valor } : extra,
            ),
          }
        : actual,
    )
  }

  async function guardarTarifas(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!datos) return
    setGuardando(true)
    setError(null)
    setAviso(null)
    try {
      const respuesta = await actualizarConfiguracion({
        tarifasEstadia: datos.tarifasEstadia.map((tarifa) => ({
          idTarifaEstadia: tarifa.idTarifaEstadia,
          precio: Number(tarifa.precio),
        })),
        categorias: datos.categorias.map((categoria) => ({
          idCategoriaServicio: categoria.idCategoriaServicio,
          precioNormal: Number(categoria.precioNormal),
          precioMuySucio: categoria.precioMuySucio === null ? null : Number(categoria.precioMuySucio),
        })),
        tarifasLavado: datos.tarifasLavado.map((tarifa) => ({
          idTarifaServicioLavado: tarifa.idTarifaServicioLavado,
          precioNormal: Number(tarifa.precioNormal),
          precioMuySucio: tarifa.precioMuySucio === null ? null : Number(tarifa.precioMuySucio),
        })),
        extras: datos.extras.map((extra) => ({
          idServicioExtra: extra.idServicioExtra,
          valor: Number(extra.valor),
        })),
        mensualidad: Number(datos.mensualidad),
      })
      setDatos(respuesta.data)
      setAviso(respuesta.message)
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setGuardando(false)
    }
  }

  async function guardarCapacidad(fila: Fila) {
    setGuardando(true)
    setError(null)
    setAviso(null)
    try {
      await actualizarFila(fila.idFila, Number(capacidades[fila.idFila]))
      setAviso(`Capacidad de la fila ${fila.fila} actualizada.`)
      await cargar()
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setGuardando(false)
    }
  }

  function editarRol(rol: Rol) {
    setRolEditando(rol)
    setRolForm({
      rol: rol.rol,
      descripcion: rol.descripcion ?? '',
      nivelAcceso: rol.nivelAcceso ?? 2,
    })
    setRolFormAbierto(true)
  }

  function nuevoRol() {
    setRolEditando(null)
    setRolForm(rolInicial)
    setRolFormAbierto(true)
  }

  async function guardarRol(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setGuardando(true)
    setError(null)
    try {
      if (rolEditando) {
        await actualizarRol(rolEditando.idRol, rolForm)
      } else {
        await crearRol(rolForm)
      }
      setRolFormAbierto(false)
      setAviso(rolEditando ? 'Rol actualizado.' : 'Rol creado.')
      const respuesta = await listarRoles()
      setRoles(respuesta.data)
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setGuardando(false)
    }
  }

  async function borrarRol(rol: Rol) {
    if (!window.confirm(`¿Eliminar el rol ${rol.rol}?`)) return
    setError(null)
    try {
      await eliminarRol(rol.idRol)
      setAviso('Rol eliminado.')
      const respuesta = await listarRoles()
      setRoles(respuesta.data)
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    }
  }

  if (cargando) {
    return <div className="pc-card p-8 text-center text-sm text-pc-muted">Cargando configuración…</div>
  }

  if (!datos) {
    return <div className="pc-card p-8 text-center text-sm text-pc-danger">{error ?? 'No se pudo cargar la configuración.'}</div>
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Configuración</h1>
        <p className="text-sm text-pc-muted">Tarifas, capacidad del patio, usuarios y roles del sistema.</p>
      </div>

      {aviso && <div className="rounded-lg border border-pc-mint/40 bg-pc-mint/10 px-4 py-3 text-sm text-pc-mint">{aviso}</div>}
      {error && <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-4 py-3 text-sm text-pc-danger">{error}</div>}

      <div className="flex flex-wrap gap-2">
        {[
          ['tarifas', 'Tarifas', faCashRegister],
          ['patios', 'Patios', faChair],
          ['usuarios', 'Usuarios', faUsers],
          ['roles', 'Roles', faUsers],
        ].map(([clave, texto, icono]) => (
          <button
            key={clave as string}
            type="button"
            className={tab === clave ? 'pc-btn-primary' : 'pc-btn-ghost'}
            onClick={() => setTab(clave as typeof tab)}
          >
            <FontAwesomeIcon icon={icono as typeof faCashRegister} className="h-4 w-4" />
            {texto as string}
          </button>
        ))}
      </div>

      {tab === 'tarifas' && (
        <form onSubmit={(evento) => void guardarTarifas(evento)} className="space-y-5">
          <section className="pc-card p-5">
            <h2 className="text-sm font-semibold">Estadía ocasional</h2>
            <p className="mt-1 text-xs text-pc-muted">Valores aplicados a clientes ocasionales.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-pc-border text-[11px] uppercase tracking-wide text-pc-muted">
                  <tr><th className="px-3 py-2">Días</th><th className="px-3 py-2">Cobro</th><th className="px-3 py-2 text-right">Precio</th></tr>
                </thead>
                <tbody className="divide-y divide-pc-border/70">
                  {datos.tarifasEstadia.map((tarifa) => (
                    <tr key={tarifa.idTarifaEstadia}>
                      <td className="px-3 py-3">{tarifa.desdeDia}–{tarifa.hastaDia === 9999 ? 'más' : tarifa.hastaDia}</td>
                      <td className="px-3 py-3 text-xs text-pc-muted">{tarifa.porDia ? 'Por día' : 'Valor fijo'}</td>
                      <td className="px-3 py-3 text-right">
                        <input
                          type="number"
                          min="0"
                          className="pc-input ml-auto max-w-[160px] text-right"
                          value={tarifa.precio}
                          onChange={(evento) => actualizarEstadia(tarifa.idTarifaEstadia, Number(evento.target.value))}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="pc-card p-5">
            <h2 className="text-sm font-semibold">Servicio por categoría</h2>
            <p className="mt-1 text-xs text-pc-muted">Precio normal y recargo por vehículo muy sucio.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-pc-border text-[11px] uppercase tracking-wide text-pc-muted">
                  <tr><th className="px-3 py-2">Categoría</th><th className="px-3 py-2">Normal</th><th className="px-3 py-2">Muy sucio</th></tr>
                </thead>
                <tbody className="divide-y divide-pc-border/70">
                  {datos.categorias.map((categoria) => (
                    <tr key={categoria.idCategoriaServicio}>
                      <td className="px-3 py-3">{categoria.categoria}</td>
                      <td className="px-3 py-3">
                        <input type="number" min="0" className="pc-input max-w-[160px]" value={categoria.precioNormal} onChange={(e) => actualizarCategoria(categoria.idCategoriaServicio, 'precioNormal', Number(e.target.value))} />
                      </td>
                      <td className="px-3 py-3">
                        <input type="number" min="0" className="pc-input max-w-[160px]" value={categoria.precioMuySucio ?? ''} placeholder="Sin recargo" onChange={(e) => actualizarCategoria(categoria.idCategoriaServicio, 'precioMuySucio', e.target.value === '' ? null : Number(e.target.value))} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="pc-card p-5">
            <h2 className="text-sm font-semibold">Lavados</h2>
            <p className="mt-1 text-xs text-pc-muted">Precio de cada servicio de lavado por categoría.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-pc-border text-[11px] uppercase tracking-wide text-pc-muted">
                  <tr><th className="px-3 py-2">Categoría</th><th className="px-3 py-2">Servicio</th><th className="px-3 py-2">Normal</th><th className="px-3 py-2">Muy sucio</th></tr>
                </thead>
                <tbody className="divide-y divide-pc-border/70">
                  {datos.tarifasLavado.map((tarifa) => (
                    <tr key={tarifa.idTarifaServicioLavado}>
                      <td className="px-3 py-3">{categoriasPorId.get(tarifa.idCategoriaServicio)?.categoria ?? `Categoría ${tarifa.idCategoriaServicio}`}</td>
                      <td className="px-3 py-3 text-xs text-pc-muted">{lavadosPorId.get(tarifa.idTipoServicioLavado)?.nombre ?? `Servicio ${tarifa.idTipoServicioLavado}`}</td>
                      <td className="px-3 py-3"><input type="number" min="0" className="pc-input max-w-[150px]" value={tarifa.precioNormal} onChange={(e) => actualizarLavado(tarifa.idTarifaServicioLavado, 'precioNormal', Number(e.target.value))} /></td>
                      <td className="px-3 py-3"><input type="number" min="0" className="pc-input max-w-[150px]" value={tarifa.precioMuySucio ?? ''} placeholder="Sin recargo" onChange={(e) => actualizarLavado(tarifa.idTarifaServicioLavado, 'precioMuySucio', e.target.value === '' ? null : Number(e.target.value))} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="pc-card p-5">
              <h2 className="text-sm font-semibold">Servicios extras</h2>
              <div className="mt-4 space-y-3">
                {datos.extras.map((extra) => (
                  <div key={extra.idServicioExtra} className="flex items-center justify-between gap-3">
                    <span className="text-sm">{extra.servicioExtra}</span>
                    <input type="number" min="0" className="pc-input max-w-[160px] text-right" value={extra.valor} onChange={(e) => actualizarExtra(extra.idServicioExtra, Number(e.target.value))} />
                  </div>
                ))}
              </div>
            </section>

            <section className="pc-card p-5">
              <h2 className="text-sm font-semibold">Mensualidad</h2>
              <p className="mt-1 text-xs text-pc-muted">Valor que se cobra a clientes mensuales.</p>
              <div className="mt-4">
                <label htmlFor="cfgMensualidad" className="pc-label">Valor mensual</label>
                <input id="cfgMensualidad" type="number" min="0" className="pc-input" value={datos.mensualidad} onChange={(e) => setDatos({ ...datos, mensualidad: Number(e.target.value) })} />
                <p className="mt-2 text-xs text-pc-muted">Actual: {clp(datos.mensualidad)}</p>
              </div>
            </section>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="pc-btn-primary" disabled={guardando}>
              <FontAwesomeIcon icon={faFloppyDisk} className="h-4 w-4" />
              {guardando ? 'Guardando…' : 'Guardar tarifas'}
            </button>
          </div>
        </form>
      )}

      {tab === 'patios' && (
        <section className="pc-card p-5">
          <h2 className="text-sm font-semibold">Capacidad de patios</h2>
          <p className="mt-1 text-xs text-pc-muted">No se puede reducir por debajo de los vehículos activos.</p>
          <div className="mt-4 space-y-3">
            {filas.map((fila) => (
              <div key={fila.idFila} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-pc-border bg-pc-panel2/30 p-3">
                <div>
                  <p className="text-sm font-semibold">Fila {fila.fila}</p>
                  <p className="text-xs text-pc-muted">{fila.ocupadas} ocupados · {fila.libres} libres</p>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" min="1" className="pc-input w-28" value={capacidades[fila.idFila] ?? String(fila.capacidadTotal)} onChange={(e) => setCapacidades((actual) => ({ ...actual, [fila.idFila]: e.target.value }))} />
                  <button type="button" className="pc-btn-ghost text-xs" onClick={() => void guardarCapacidad(fila)} disabled={guardando}>
                    Guardar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'usuarios' && (
        <section className="pc-card p-6">
          <h2 className="text-sm font-semibold">Usuarios</h2>
          <p className="mt-2 text-sm text-pc-muted">Crea, edita, desactiva o desbloquea usuarios desde la gestión de usuarios.</p>
          <Link to="/usuarios" className="pc-btn-primary mt-4">Gestionar usuarios</Link>
        </section>
      )}

      {tab === 'roles' && (
        <section className="pc-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Roles</h2>
              <p className="mt-1 text-xs text-pc-muted">Los roles nuevos heredan uno de los tres niveles de acceso.</p>
            </div>
            <button type="button" className="pc-btn-primary" onClick={nuevoRol}>
              <FontAwesomeIcon icon={faPlus} className="h-4 w-4" /> Nuevo rol
            </button>
          </div>

          {rolFormAbierto && (
            <form onSubmit={(evento) => void guardarRol(evento)} className="mt-4 space-y-3 rounded-lg border border-pc-border bg-pc-panel2/30 p-4">
              <h3 className="text-sm font-semibold">{rolEditando ? 'Editar rol' : 'Nuevo rol'}</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <div><label className="pc-label">Nombre *</label><input className="pc-input" required maxLength={30} value={rolForm.rol} onChange={(e) => setRolForm({ ...rolForm, rol: e.target.value })} /></div>
                <div><label className="pc-label">Descripción</label><input className="pc-input" maxLength={100} value={rolForm.descripcion ?? ''} onChange={(e) => setRolForm({ ...rolForm, descripcion: e.target.value })} /></div>
                <div><label className="pc-label">Nivel de acceso *</label><select className="pc-input" value={rolForm.nivelAcceso} onChange={(e) => setRolForm({ ...rolForm, nivelAcceso: Number(e.target.value) })}>{niveles.map((nivel) => <option key={nivel.valor} value={nivel.valor}>{nivel.texto}</option>)}</select></div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="pc-btn-ghost" onClick={() => setRolFormAbierto(false)} disabled={guardando}>Cancelar</button>
                <button type="submit" className="pc-btn-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar rol'}</button>
              </div>
            </form>
          )}

          <div className="mt-4 divide-y divide-pc-border/70">
            {roles.map((rol) => (
              <div key={rol.idRol} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold">{rol.rol} {rol.sistema && <span className="ml-1 text-[10px] uppercase text-pc-muted">base</span>}</p>
                  <p className="text-xs text-pc-muted">{rol.descripcion || 'Sin descripción'} · {niveles.find((n) => n.valor === rol.nivelAcceso)?.texto ?? 'Sin nivel'} · {rol.usuarios ?? 0} usuario(s)</p>
                </div>
                <div className="flex gap-1">
                  <button type="button" className="pc-btn-ghost px-2 text-xs" onClick={() => editarRol(rol)}><FontAwesomeIcon icon={faPen} className="h-3 w-3" /> Editar</button>
                  {!rol.sistema && <button type="button" className="pc-btn-ghost px-2 text-xs text-pc-danger" onClick={() => void borrarRol(rol)}><FontAwesomeIcon icon={faTrash} className="h-3 w-3" /> Eliminar</button>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
