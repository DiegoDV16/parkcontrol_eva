import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError, listarHistorial } from '../lib/api'
import type { HistorialItem, Paginated } from '../types'

function formatearClp(valor: number): string {
  return `$${Math.round(valor).toLocaleString('es-CL')}`
}

function formatearFecha(fecha: string | null): string {
  if (!fecha) return '—'
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}-${mes}-${anio}`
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
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [pagina, setPagina] = useState(1)
  const [datos, setDatos] = useState<Paginated<HistorialItem> | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const puedeInspeccionar = usuario?.idRol === 1 || usuario?.idRol === 2

  useEffect(() => {
    setCargando(true)
    setError(null)
    listarHistorial({ buscar: buscarAplicado, estado, desde, hasta, page: pagina })
      .then((respuesta) => setDatos(respuesta))
      .catch((fallo) => {
        setError(fallo instanceof ApiError ? fallo.message : 'No se pudo cargar el historial.')
      })
      .finally(() => setCargando(false))
  }, [buscarAplicado, estado, desde, hasta, pagina])

  function aplicarFiltros(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setPagina(1)
    setBuscarAplicado(buscar.trim())
  }

  function limpiarFiltros() {
    setBuscar('')
    setBuscarAplicado('')
    setEstado('todos')
    setDesde('')
    setHasta('')
    setPagina(1)
  }

  const registros = datos?.data ?? []

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Historial de recepción</h1>
        <p className="text-sm text-pc-muted">
          Recepciones registradas, servicios, estadía, regreso y daños del vehículo.
        </p>
      </div>

      <form onSubmit={aplicarFiltros} className="pc-card p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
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
          {datos && (
            <span className="text-xs text-pc-muted">
              {datos.meta.total} recepción(es) encontrada(s)
            </span>
          )}
        </div>
      </form>

      {error && (
        <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-4 py-3 text-sm text-pc-danger">
          {error}
        </div>
      )}

      <div className="pc-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] text-left text-sm">
            <thead className="border-b border-pc-border bg-pc-panel2/60 text-[11px] uppercase tracking-wider text-pc-muted">
              <tr>
                <th className="px-4 py-3">Quién retira</th>
                <th className="px-4 py-3">Patente</th>
                <th className="px-4 py-3">Marca / modelo</th>
                <th className="px-4 py-3">Servicios</th>
                <th className="px-4 py-3 text-right">Total estadía</th>
                <th className="px-4 py-3">Vuelo</th>
                <th className="px-4 py-3">Regreso</th>
                <th className="px-4 py-3">Daños</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-pc-border/70">
              {registros.map((item) => (
                <tr key={item.idIngreso} className="align-top hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.cliente.nombre || 'Sin nombre'}</div>
                    <div className="text-xs text-pc-muted">{item.cliente.rut}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded border border-pc-border bg-pc-panel2 px-2 py-1 font-mono text-xs font-bold tracking-wider">
                      {item.vehiculo.patente}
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
                      {formatearFecha(item.fechaRegreso)}
                      {item.horaRegreso ? ` · ${item.horaRegreso}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {item.danios.total === 0 ? (
                      <span className="text-xs text-pc-muted">Sin daños</span>
                    ) : (
                      <div className="max-w-[240px]">
                        <div className="flex flex-wrap gap-1">
                          {item.danios.clases.map((clase) => (
                            <span
                              key={clase.clase}
                              className="rounded border border-pc-warn/30 bg-pc-warn/5 px-2 py-0.5 text-[11px] text-pc-warn"
                            >
                              {clase.nombre} ×{clase.cantidad}
                            </span>
                          ))}
                        </div>
                        {item.danios.origen === 'ia' && (
                          <div className="mt-1 text-[10px] uppercase text-pc-muted">Sugerido por IA</div>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded border px-2 py-1 text-[10px] font-bold uppercase ${estadoEstilo(item.estado)}`}>
                      {item.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {item.estado === 'abierto' && puedeInspeccionar ? (
                      <Link
                        to={`/inspeccion?ingreso=${item.idIngreso}`}
                        className="pc-btn-ghost whitespace-nowrap text-xs"
                      >
                        Inspeccionar
                      </Link>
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
            No hay recepciones que coincidan con los filtros.
          </div>
        )}

        {cargando && (
          <div className="px-4 py-8 text-center text-sm text-pc-muted">Cargando historial…</div>
        )}
      </div>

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
