import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCar, faClipboardList, faMoneyBillWave, faUsers } from '@fortawesome/free-solid-svg-icons'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const iconos: Record<string, string> = {
  inicio: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
  usuarios: 'M16 21v-2a4 4 0 0 0-8 0v2M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8',
  perfil: 'M20 21a8 8 0 1 0-16 0M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8',
  inspeccion: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2',
  historial: 'M3 12a9 9 0 1 0 3-6.7M3 3v6h6M12 7v5l3 2',
  recepcion: 'M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4M2 6h4M2 10h4M2 14h4M2 18h4M21.4 4.6a2 2 0 0 0-2.8-2.8l-5.6 5.6V11h3.6z',
  vehiculos: 'M3 13h18M5 13V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M7 13v5m10-5v5M7 16h2m6 0h2',
  filas: 'M4 5h16M4 12h16M4 19h16',
  mensuales: 'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM8 12h3M8 16h6',
  movimientos: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3',
  clientes: 'M16 21v-2a4 4 0 0 0-8 0v2M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8',
  reportes: 'M4 19V5m0 14h16M8 15v-4m4 4V9m4 6v-7',
  salir: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
}

const menu = [
  { clave: 'inicio', texto: 'Inicio', ruta: '/', disponible: true },
  { clave: 'usuarios', texto: 'Usuarios', ruta: '/usuarios', disponible: true },
  { clave: 'precios', texto: 'Precios y sitios', ruta: '/precios-sitios', disponible: true },
  { clave: 'recepcion', texto: 'Recepción en patio', ruta: '/recepcion', disponible: true },
  { clave: 'vehiculos', texto: 'Vehículos activos', ruta: '/vehiculos', disponible: true },
  { clave: 'historial', texto: 'Historial de recepción', ruta: '/historial', disponible: true },
  { clave: 'incidencias', texto: 'Incidencias', ruta: '/incidencias', disponible: true },
  { clave: 'mensuales', texto: 'Clientes mensuales', ruta: '/mensuales', disponible: true },
  { clave: 'movimientos', texto: 'Ingresos y salidas', ruta: '/movimientos', disponible: true },
  { clave: 'reportes', texto: 'Supervisión & KPIs', ruta: '/jefatura', disponible: true },
  { clave: 'perfil', texto: 'Mi perfil', ruta: '/perfil', disponible: true },
]

const iconosFontAwesome: Record<string, IconDefinition> = {
  usuarios: faUsers,
  vehiculos: faCar,
  precios: faMoneyBillWave,
  incidencias: faClipboardList,
}

function Icono({ nombre }: { nombre: string }) {
  const fontAwesome = iconosFontAwesome[nombre]

  if (fontAwesome) {
    return <FontAwesomeIcon icon={fontAwesome} className="h-5 w-5" />
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <path d={iconos[nombre] ?? iconos.inicio} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AppLayout() {
  const { usuario, salir } = useAuth()
  const navegar = useNavigate()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [barraOculta, setBarraOculta] = useState(() => {
    try {
      return localStorage.getItem('pc_barra_oculta') === '1'
    } catch {
      return false
    }
  })

  const nombre = usuario ? `${usuario.nombres} ${usuario.apellidoPaterno}` : ''
  const nivel = usuario?.nivelAcceso ?? usuario?.idRol
  const rol = usuario?.rol ?? ''

  function alternarBarra() {
    setBarraOculta((actual) => {
      const siguiente = !actual
      try {
        localStorage.setItem('pc_barra_oculta', siguiente ? '1' : '0')
      } catch {
        // Si el navegador bloquea el almacenamiento, solo se oculta en esta sesión.
      }
      return siguiente
    })
  }

  async function cerrarSesion() {
    await salir()
    navegar('/login', { replace: true })
  }

  const navegacion = (
    <nav className="mt-6 flex flex-col gap-1">
      {menu
        .filter((item) => item.clave !== 'usuarios' || nivel === 1)
        .filter((item) => item.clave !== 'precios' || nivel === 1)
        .filter((item) => item.clave !== 'recepcion' || nivel === 2)
        .filter((item) => item.clave !== 'vehiculos' || nivel === 2)
        .filter((item) => item.clave !== 'mensuales' || nivel === 2)
        .filter((item) => item.clave !== 'movimientos' || nivel === 2)
        .filter((item) => item.clave !== 'historial' || nivel === 2 || nivel === 3)
        .filter((item) => item.clave !== 'incidencias' || nivel === 2)
        .filter((item) => item.clave !== 'reportes' || nivel === 1 || nivel === 3)
        .map((item) =>
        item.disponible ? (
          <NavLink
            key={item.clave}
            to={item.ruta}
            onClick={() => setMenuAbierto(false)}
            className={({ isActive }) =>
              `flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-white/10 text-[#67E8C7]'
                  : 'text-[#94B3B5] hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icono nombre={item.clave} />
            {item.texto}
          </NavLink>
        ) : (
          <span
            key={item.clave}
            className="flex min-h-[44px] cursor-not-allowed items-center gap-3 rounded-lg px-3 text-sm text-[#94B3B5]/50"
            title="Disponible en una fase posterior"
          >
            <Icono nombre={item.clave} />
            {item.texto}
            <span className="ml-auto rounded bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wide">
              Pronto
            </span>
          </span>
        ),
      )}

      <button
        type="button"
        onClick={() => void cerrarSesion()}
        className="mt-2 flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#F87171] transition hover:bg-[#F87171]/10"
      >
        <Icono nombre="salir" />
        Cerrar sesión
      </button>
    </nav>
  )

  return (
    <div className="min-h-screen lg:flex lg:h-screen lg:overflow-hidden">
      {/* Sidebar escritorio */}
      {!barraOculta && (
      <aside className="hidden w-64 shrink-0 border-r border-[#1C494C] bg-[#0B2B2D] p-5 text-[#F8FAFC] lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">
        <div className="flex items-center gap-3">
          <img src="/brand/logo-mark.svg" alt="ParkControl" className="h-10 w-10 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold tracking-[0.08em]">PARKCONTROL</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#94B3B5]">Larga estadía</p>
          </div>
          <button
            type="button"
            onClick={alternarBarra}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1C494C] text-[#94B3B5] transition hover:bg-white/5 hover:text-white"
            aria-label="Ocultar menú lateral"
            title="Ocultar menú lateral"
          >
            «
          </button>
        </div>

        {navegacion}

        <div className="mt-auto border-t border-[#1C494C] pt-4">
          <p className="text-xs font-semibold text-[#F8FAFC]">{nombre}</p>
          <p className="text-[11px] text-[#94B3B5]">{rol}</p>
        </div>
      </aside>
      )}

      {/* Drawer móvil/tablet */}
      {menuAbierto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMenuAbierto(false)}
          />
          <aside className="relative z-50 h-full w-72 border-r border-[#1C494C] bg-[#0B2B2D] p-5 text-[#F8FAFC]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src="/brand/logo-mark.svg" alt="" className="h-8 w-8 rounded-lg" />
                <span className="text-sm font-bold tracking-[0.08em]">PARKCONTROL</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuAbierto(false)}
                className="min-h-[44px] min-w-[44px] rounded-lg border border-[#1C494C] text-[#94B3B5]"
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
            {navegacion}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-hidden">
        {barraOculta && (
          <button
            type="button"
            className="fixed left-0 top-1/2 z-40 hidden -translate-y-1/2 rounded-r-lg border border-l-0 border-pc-border bg-pc-panel px-2 py-4 text-pc-muted shadow-lg transition hover:text-pc-text lg:block"
            onClick={alternarBarra}
            aria-label="Mostrar menú lateral"
            title="Mostrar menú lateral"
          >
            »
          </button>
        )}

        <header className="sticky top-0 z-30 flex shrink-0 items-center gap-3 border-b border-pc-border bg-pc-bg/85 px-4 py-3 backdrop-blur lg:px-8">
          <button
            type="button"
            className="pc-btn-ghost min-h-[44px] px-3 lg:hidden"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
          >
            ☰
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Panel de control</p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden rounded-full border border-pc-mint/40 bg-pc-mint/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-pc-mint sm:inline">
              {rol}
            </span>
            <span className="hidden text-right text-xs sm:block">
              <span className="block font-semibold">{nombre}</span>
              <span className="block text-pc-muted">{usuario?.correo}</span>
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:overflow-y-auto lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
