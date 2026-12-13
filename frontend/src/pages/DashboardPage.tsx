import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError, listarFilas, listarHistorial, listarIngresos } from '../lib/api'
import type { Fila, HistorialItem, IngresoResumen, Paginated } from '../types'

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

function duracion(minutos: number): string {
  const total = Math.max(0, Math.abs(minutos))
  if (total < 60) return `${total} min`

  const horas = Math.floor(total / 60)
  const restoMinutos = total % 60
  if (horas < 24) {
    return restoMinutos > 0 ? `${horas} h ${restoMinutos} min` : `${horas} h`
  }

  const dias = Math.floor(horas / 24)
  const restoHoras = horas % 24
  return restoHoras > 0 ? `${dias} d ${restoHoras} h` : `${dias} d`
}

function textoLlegada(
  fecha: string | null,
  hora: string | null,
  ahora: number,
): { texto: string; atrasado: boolean } {
  if (!fecha || !hora) return { texto: 'Sin programar', atrasado: false }

  const destino = new Date(`${fecha}T${hora}:00`).getTime()
  const minutos = Math.round((destino - ahora) / 60000)

  if (minutos < 0) {
    return { texto: `Atrasado ${duracion(minutos)}`, atrasado: true }
  }
  if (minutos === 0) {
    return { texto: 'Ahora', atrasado: false }
  }

  return { texto: `En ${duracion(minutos)}`, atrasado: false }
}

function IconoKpi({ tipo }: { tipo: 'car' | 'gauge' | 'plane' | 'check' }) {
  const paths = {
    car: 'M3 13h18M5 13V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M7 13v5m10-5v5M7 16h2m6 0h2',
    gauge: 'M12 14l4-4M4.9 19a9 9 0 1 1 14.2 0',
    plane: 'M2 16l20-6-9-4-1 6-4-2-1 3 4 2z',
    check: 'M9 12l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
      <path d={paths[tipo]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function KpiCard({
  etiqueta,
  valor,
  detalle,
  icono,
}: {
  etiqueta: string
  valor: string | number
  detalle: string
  icono: 'car' | 'gauge' | 'plane' | 'check'
}) {
  return (
    <div className="pc-card p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-pc-muted">{etiqueta}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-pc-mint/10 text-pc-mint">
          <IconoKpi tipo={icono} />
        </span>
      </div>
      <p className="mt-1 text-3xl font-bold">{valor}</p>
      <p className="mt-1 text-xs text-pc-muted">{detalle}</p>
    </div>
  )
}

function InicioOperador() {
  const hoy = fechaHoy()
  const [ingresos, setIngresos] = useState<Paginated<IngresoResumen> | null>(null)
  const [filas, setFilas] = useState<Fila[]>([])
  const [historial, setHistorial] = useState<Paginated<HistorialItem> | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ahora, setAhora] = useState(() => Date.now())

  useEffect(() => {
    const intervalo = window.setInterval(() => setAhora(Date.now()), 60_000)
    return () => window.clearInterval(intervalo)
  }, [])

  useEffect(() => {
    let activo = true

    Promise.all([
      listarIngresos(),
      listarFilas(),
      listarHistorial({
        campo_fecha: 'ingreso',
        desde: hoy,
        hasta: hoy,
        page: 1,
        per_page: 5,
      }),
    ])
      .then(([respuestaIngresos, respuestaFilas, respuestaHistorial]) => {
        if (!activo) return
        setIngresos(respuestaIngresos)
        setFilas(respuestaFilas.data)
        setHistorial(respuestaHistorial)
      })
      .catch((fallo) => {
        if (activo) {
          setError(fallo instanceof ApiError ? fallo.message : 'No se pudo cargar el inicio.')
        }
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [hoy])

  const activos = ingresos?.data ?? []
  const capacidad = filas.reduce((suma, fila) => suma + fila.capacidadTotal, 0)
  const ocupadas = filas.reduce((suma, fila) => suma + fila.ocupadas, 0)
  const porcentajeOcupacion = capacidad > 0 ? Math.round((ocupadas / capacidad) * 100) : 0
  const sinFotos = activos.filter((ingreso) => (ingreso.inspeccionFotos?.length ?? 0) === 0).length
  const filasLlenas = filas.filter((fila) => fila.libres === 0).length
  const llegadasProgramadas = activos.filter(
    (ingreso) => ingreso.fechaRegreso && ingreso.horaRegreso,
  )
  const llegadas = llegadasProgramadas
    .map((ingreso) => ({
      ingreso,
      ...textoLlegada(ingreso.fechaRegreso, ingreso.horaRegreso, ahora),
      timestamp: new Date(`${ingreso.fechaRegreso}T${ingreso.horaRegreso}:00`).getTime(),
    }))
    .sort((a, b) => Math.abs(a.timestamp - ahora) - Math.abs(b.timestamp - ahora))
    .slice(0, 5)

  return (
    <div className="space-y-5">
      <section className="pc-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-pc-muted">Inicio del recepcionista</p>
            <h1 className="mt-1 text-2xl font-bold">Buenos días, Recepcionista</h1>
            <p className="mt-1 text-sm text-pc-muted">
              Resumen del patio y tareas pendientes para hoy.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/recepcion" className="pc-btn-primary">Nueva recepción</Link>
            <Link to="/historial" className="pc-btn-ghost">Ver historial</Link>
            <Link to="/mensuales" className="pc-btn-ghost">Clientes mensuales</Link>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-4 py-3 text-sm text-pc-danger">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          etiqueta="Vehículos en patio"
          valor={ocupadas}
          detalle={`de ${capacidad} espacios`}
          icono="car"
        />
        <KpiCard
          etiqueta="Ocupación"
          valor={`${porcentajeOcupacion} %`}
          detalle={`${Math.max(0, capacidad - ocupadas)} espacios libres`}
          icono="gauge"
        />
        <KpiCard
          etiqueta="Llegadas próximas"
          valor={llegadasProgramadas.length}
          detalle="programadas en el patio"
          icono="plane"
        />
        <KpiCard
          etiqueta="Recepciones de hoy"
          valor={historial?.meta.total ?? 0}
          detalle={formatearFecha(hoy)}
          icono="check"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="pc-card p-4 sm:p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Próximas llegadas</h2>
              <p className="text-xs text-pc-muted">Vehículos con regreso programado.</p>
            </div>
            <Link to="/historial" className="text-xs font-semibold text-pc-mint hover:underline">
              Ver historial
            </Link>
          </div>

          {cargando ? (
            <p className="py-8 text-sm text-pc-muted">Cargando llegadas…</p>
          ) : llegadas.length === 0 ? (
            <p className="py-8 text-sm text-pc-muted">No hay llegadas programadas.</p>
          ) : (
            <div className="mt-3 divide-y divide-pc-border/70">
              {llegadas.map(({ ingreso, texto, atrasado }) => (
                <div key={ingreso.idIngreso} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold tracking-wider">{ingreso.vehiculo.patente}</span>
                      <span className="text-sm font-medium">{ingreso.cliente.nombre}</span>
                      <span className="rounded border border-pc-border px-1.5 py-0.5 text-[10px] text-pc-muted">
                        Fila {ingreso.fila ?? '—'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-pc-muted">
                      {ingreso.numeroVuelo ? `Vuelo ${ingreso.numeroVuelo} · ` : ''}
                      {formatearFecha(ingreso.fechaRegreso)} {ingreso.horaRegreso}
                    </p>
                  </div>
                  <span className={`whitespace-nowrap text-xs font-semibold ${atrasado ? 'text-pc-danger' : 'text-pc-warn'}`}>
                    {texto}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="pc-card p-4 sm:p-5">
          <div>
            <h2 className="text-sm font-semibold">Ocupación por fila</h2>
            <p className="text-xs text-pc-muted">Disponibilidad actual.</p>
          </div>

          <div className="mt-4 space-y-4">
            {filas.length === 0 ? (
              <p className="text-sm text-pc-muted">Sin datos de filas.</p>
            ) : filas.map((fila) => {
              const porcentaje = fila.capacidadTotal > 0
                ? Math.min(100, Math.round((fila.ocupadas / fila.capacidadTotal) * 100))
                : 0
              return (
                <div key={fila.idFila}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">Fila {fila.fila}</span>
                    <span className={fila.libres === 0 ? 'font-semibold text-pc-danger' : 'text-pc-muted'}>
                      {fila.ocupadas}/{fila.capacidadTotal} · {fila.libres === 0 ? 'Llena' : `${fila.libres} libres`}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-pc-border">
                    <div
                      className={`h-full rounded-full ${fila.libres === 0 ? 'bg-pc-danger' : 'bg-pc-mint'}`}
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="pc-card p-4 sm:p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Recepciones de hoy</h2>
              <p className="text-xs text-pc-muted">Últimos vehículos registrados.</p>
            </div>
            <Link to="/historial" className="text-xs font-semibold text-pc-mint hover:underline">
              Ver todas
            </Link>
          </div>

          {cargando ? (
            <p className="py-8 text-sm text-pc-muted">Cargando recepciones…</p>
          ) : (historial?.data.length ?? 0) === 0 ? (
            <p className="py-8 text-sm text-pc-muted">Aún no hay recepciones registradas hoy.</p>
          ) : (
            <div className="mt-3 divide-y divide-pc-border/70">
              {historial?.data.map((item) => (
                <div key={item.idIngreso} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold tracking-wider">{item.vehiculo.patente}</span>
                      <span className="text-sm font-medium">{item.cliente.nombre}</span>
                      <span className="rounded border border-pc-border px-1.5 py-0.5 text-[10px] text-pc-muted">
                        Fila {item.fila ?? '—'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-pc-muted">
                      {item.horaInicio} · {item.vehiculo.marca} {item.vehiculo.modelo} · Llaves: {item.llaves ? 'Sí' : 'No'}
                    </p>
                  </div>
                  <span className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${
                    item.estado === 'abierto'
                      ? 'border-pc-mint/40 bg-pc-mint/10 text-pc-mint'
                      : 'border-pc-border text-pc-muted'
                  }`}>
                    {item.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="pc-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Atención del patio</h2>
          <p className="text-xs text-pc-muted">Datos que conviene revisar.</p>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-pc-border px-3 py-2.5">
              <span className="text-sm">Vehículos sin fotos</span>
              <span className={`text-lg font-bold ${sinFotos > 0 ? 'text-pc-warn' : 'text-pc-mint'}`}>
                {sinFotos}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-pc-border px-3 py-2.5">
              <span className="text-sm">Filas llenas</span>
              <span className={`text-lg font-bold ${filasLlenas > 0 ? 'text-pc-danger' : 'text-pc-mint'}`}>
                {filasLlenas}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-pc-border px-3 py-2.5">
              <span className="text-sm">Vehículos con llaves</span>
              <span className="text-lg font-bold text-pc-mint">
                {activos.filter((ingreso) => ingreso.llaves).length}
              </span>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-pc-mint/25 bg-pc-mint/5 px-3 py-2.5">
            <p className="text-xs text-pc-muted">
              Revisa las fotos y confirma los daños antes de cerrar una recepción.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-pc-border/60 py-2 last:border-0">
      <span className="text-xs uppercase tracking-wide text-pc-muted">{etiqueta}</span>
      <span className="text-right text-sm font-medium">{valor}</span>
    </div>
  )
}

export function DashboardPage() {
  const { usuario } = useAuth()

  if (!usuario) return null

  if ((usuario.nivelAcceso ?? usuario.idRol) === 2) {
    return <InicioOperador />
  }

  const nombreCompleto = [usuario.nombres, usuario.apellidoPaterno, usuario.apellidoMaterno]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="space-y-6">
      <section className="pc-card p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-pc-muted">Bienvenido</p>
            <h1 className="mt-1 text-2xl font-bold">{nombreCompleto}</h1>
            <p className="mt-1 text-sm text-pc-muted">
              Sesión iniciada con el rol <span className="font-semibold text-pc-mint">{usuario.rol}</span>.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-pc-mint/40 bg-pc-mint/10 px-3 py-1 text-xs font-semibold text-pc-mint">
            <span className="h-2 w-2 rounded-full bg-pc-mint" /> Token Sanctum activo
          </span>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="pc-card p-5">
          <h2 className="mb-3 text-sm font-semibold">Tu cuenta</h2>
          <Dato etiqueta="RUT" valor={usuario.rut} />
          <Dato etiqueta="Correo" valor={usuario.correo} />
          <Dato etiqueta="Rol" valor={`${usuario.rol} (#${usuario.idRol})`} />
          <Dato etiqueta="Estado" valor={usuario.estado === 1 ? 'Activo' : 'Inactivo'} />
        </section>

        <section className="pc-card p-5">
          <h2 className="mb-3 text-sm font-semibold">Conexión</h2>
          <Dato etiqueta="API" valor="Laravel 12 · /api" />
          <Dato etiqueta="Autenticación" valor="Sanctum (Bearer)" />
          <Dato etiqueta="Base de datos" valor="Operativa" />
          <Dato etiqueta="Sesión" valor="Token persistido" />
        </section>

        <section className="pc-card p-5">
          <h2 className="mb-3 text-sm font-semibold">Sistema</h2>
          <ul className="space-y-2 text-sm text-pc-muted">
            {[
              'Recepción y cobro en patio',
              'Historial y edición de recepciones',
              'Filas y ocupación en tiempo real',
              'Detección asistida de daños',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-pc-mint" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
