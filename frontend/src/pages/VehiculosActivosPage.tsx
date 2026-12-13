import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCamera, faCar, faKey, faMoneyBillWave, faRotateRight } from '@fortawesome/free-solid-svg-icons'
import { CobroModal } from '../components/CobroModal'
import { ApiError, listarIngresos } from '../lib/api'
import type { IngresoResumen } from '../types'

function mensajeDeError(fallo: unknown): string {
  if (fallo instanceof ApiError) {
    if (fallo.errors) {
      const primero = Object.values(fallo.errors)[0]
      if (Array.isArray(primero) && primero.length > 0) return primero[0]
    }
    return fallo.message
  }
  return 'No se pudieron cargar los vehículos activos.'
}

export function VehiculosActivosPage() {
  const navegar = useNavigate()
  const [ingresos, setIngresos] = useState<IngresoResumen[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [buscar, setBuscar] = useState('')
  const [cobro, setCobro] = useState<IngresoResumen | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const respuesta = await listarIngresos()
      setIngresos(respuesta.data)
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  const filtrados = useMemo(() => {
    const texto = buscar.trim().toLowerCase()
    if (!texto) return ingresos
    return ingresos.filter((item) =>
      [item.vehiculo.patente, item.cliente.nombre, item.cliente.rut, item.fila ?? '']
        .join(' ')
        .toLowerCase()
        .includes(texto),
    )
  }, [buscar, ingresos])

  const conLlaves = ingresos.filter((item) => Boolean(item.llaves)).length
  const sinFotos = ingresos.filter((item) => (item.inspeccionFotos?.length ?? 0) === 0).length

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold">Vehículos activos</h1>
          <p className="text-sm text-pc-muted">Vehículos que permanecen actualmente en el patio.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="pc-btn-ghost" onClick={() => void cargar()} disabled={cargando}>
            <FontAwesomeIcon icon={faRotateRight} className="h-4 w-4" /> Actualizar
          </button>
          <Link to="/recepcion" className="pc-btn-primary">
            Nueva recepción
          </Link>
        </div>
      </div>

      {ok && (
        <div className="rounded-lg border border-pc-mint/40 bg-pc-mint/10 px-4 py-3 text-sm text-pc-mint">
          {ok}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-4 py-3 text-sm text-pc-danger">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">En patio</p>
          <p className="mt-2 text-3xl font-bold">{ingresos.length}</p>
          <p className="mt-1 text-xs text-pc-muted">vehículos activos</p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">Con llaves</p>
          <p className="mt-2 text-3xl font-bold">{conLlaves}</p>
          <p className="mt-1 text-xs text-pc-muted">llaves en custodia</p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pc-muted">Sin fotos</p>
          <p className="mt-2 text-3xl font-bold text-pc-warn">{sinFotos}</p>
          <p className="mt-1 text-xs text-pc-muted">revisar inspección</p>
        </div>
      </div>

      <div className="pc-card p-4">
        <label htmlFor="activosBuscar" className="pc-label">Buscar vehículo</label>
        <input
          id="activosBuscar"
          className="pc-input"
          value={buscar}
          onChange={(evento) => setBuscar(evento.target.value)}
          placeholder="Patente, cliente, RUT o fila"
        />
      </div>

      <div className="pc-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-pc-border bg-pc-panel2/60 text-[11px] uppercase tracking-wider text-pc-muted">
              <tr>
                <th className="px-4 py-3">Patente</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Fila</th>
                <th className="px-4 py-3">Entrada</th>
                <th className="px-4 py-3">Servicio</th>
                <th className="px-4 py-3">Días</th>
                <th className="px-4 py-3 text-right">Monto proyectado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pc-border/70">
              {cargando && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-pc-muted">Cargando vehículos…</td>
                </tr>
              )}
              {!cargando && filtrados.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-pc-muted">
                    {ingresos.length === 0
                      ? 'No hay vehículos activos en este momento.'
                      : 'No hay vehículos que coincidan con la búsqueda.'}
                  </td>
                </tr>
              )}
              {!cargando && filtrados.map((ingreso) => (
                <tr key={ingreso.idIngreso} className="align-top hover:bg-pc-panel2/60">
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs font-bold tracking-wider">{ingreso.vehiculo.patente}</div>
                    <div className="text-xs text-pc-muted">{ingreso.vehiculo.marca} {ingreso.vehiculo.modelo}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{ingreso.cliente.nombre}</div>
                    <div className="text-xs text-pc-muted">{ingreso.cliente.rut}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{ingreso.fila ?? '—'}</td>
                  <td className="px-4 py-3 text-xs">
                    {ingreso.fechaInicio} · {ingreso.horaInicio.slice(0, 5)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>{ingreso.servicioLavado ?? 'Sin servicio'}</div>
                    <div className="text-pc-muted">
                      {ingreso.categoriaServicio ?? 'Sin tarifa'}
                      {ingreso.muySucio ? ' · muy sucio' : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3">{ingreso.dias}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    ${ingreso.montoProyectado.toLocaleString('es-CL')}
                    {Boolean(ingreso.llaves) && (
                      <div className="mt-1 text-[10px] font-normal text-pc-muted">
                        <FontAwesomeIcon icon={faKey} className="mr-1 h-3 w-3" /> Con llaves
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1">
                      <button
                        type="button"
                        className="pc-btn-ghost px-2 text-xs"
                        onClick={() => navegar(`/inspeccion?ingreso=${ingreso.idIngreso}`)}
                      >
                        <FontAwesomeIcon icon={faCamera} className="h-3 w-3" /> Fotos
                      </button>
                      <button
                        type="button"
                        className="pc-btn-ghost px-2 text-xs"
                        onClick={() => setCobro(ingreso)}
                      >
                        <FontAwesomeIcon icon={faMoneyBillWave} className="h-3 w-3" /> Cobrar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-2 border-t border-pc-border px-4 py-3 text-xs text-pc-muted">
          <FontAwesomeIcon icon={faCar} className="h-3 w-3" /> {filtrados.length} vehículo(s) mostrado(s)
        </div>
      </div>

      {cobro && (
        <CobroModal
          ingreso={cobro}
          onCerrar={() => setCobro(null)}
          onCobrado={(mensaje) => {
            setCobro(null)
            setOk(mensaje)
            void cargar()
          }}
        />
      )}
    </div>
  )
}
