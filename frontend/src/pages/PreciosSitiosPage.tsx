import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCashRegister, faChair, faFloppyDisk } from '@fortawesome/free-solid-svg-icons'
import { actualizarConfiguracion, actualizarFila, ApiError, listarFilas, obtenerConfiguracion } from '../lib/api'
import type { ConfiguracionData, Fila } from '../types'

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

export function PreciosSitiosPage() {
  const [datos, setDatos] = useState<ConfiguracionData | null>(null)
  const [filas, setFilas] = useState<Fila[]>([])
  const [tab, setTab] = useState<'precios' | 'sitios'>('precios')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [capacidades, setCapacidades] = useState<Record<number, string>>({})

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const [config, filasRespuesta] = await Promise.all([obtenerConfiguracion(), listarFilas()])
      setDatos(config)
      setFilas(filasRespuesta.data)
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

  async function guardarPrecios(evento: FormEvent<HTMLFormElement>) {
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

  if (cargando) {
    return <div className="pc-card p-8 text-center text-sm text-pc-muted">Cargando precios y sitios…</div>
  }

  if (!datos) {
    return <div className="pc-card p-8 text-center text-sm text-pc-danger">{error ?? 'No se pudo cargar la información.'}</div>
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Precios y sitios</h1>
        <p className="text-sm text-pc-muted">Tarifas de atención y capacidad de los patios.</p>
      </div>

      {aviso && <div className="rounded-lg border border-pc-mint/40 bg-pc-mint/10 px-4 py-3 text-sm text-pc-mint">{aviso}</div>}
      {error && <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-4 py-3 text-sm text-pc-danger">{error}</div>}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={tab === 'precios' ? 'pc-btn-primary' : 'pc-btn-ghost'} onClick={() => setTab('precios')}>
          <FontAwesomeIcon icon={faCashRegister} className="h-4 w-4" /> Precios
        </button>
        <button type="button" className={tab === 'sitios' ? 'pc-btn-primary' : 'pc-btn-ghost'} onClick={() => setTab('sitios')}>
          <FontAwesomeIcon icon={faChair} className="h-4 w-4" /> Sitios
        </button>
      </div>

      {tab === 'precios' && (
        <form onSubmit={(evento) => void guardarPrecios(evento)} className="space-y-5">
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
                        <input type="number" min="0" className="pc-input ml-auto max-w-[160px] text-right" value={tarifa.precio} onChange={(evento) => actualizarEstadia(tarifa.idTarifaEstadia, Number(evento.target.value))} />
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
              {guardando ? 'Guardando…' : 'Guardar precios'}
            </button>
          </div>
        </form>
      )}

      {tab === 'sitios' && (
        <section className="pc-card p-5">
          <h2 className="text-sm font-semibold">Capacidad de sitios</h2>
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
                  <button type="button" className="pc-btn-ghost text-xs" onClick={() => void guardarCapacidad(fila)} disabled={guardando}>Guardar</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
