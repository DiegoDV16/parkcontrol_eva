import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRightToBracket,
  faCamera,
  faCar,
  faCircleExclamation,
  faEnvelope,
  faLock,
  faShieldHalved,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/api'

function MarcaParkControl({ compacto = false }: { compacto?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex items-center justify-center rounded-xl bg-[#67E8C7] font-black text-[#0B2B2D] ${
          compacto ? 'h-11 w-11 text-xl' : 'h-12 w-12 text-2xl'
        }`}
      >
        P
      </span>
      <div>
        <p className={`font-heading font-extrabold tracking-tight ${compacto ? 'text-lg' : 'text-xl'}`}>
          ParkControl
        </p>
        <p className="text-[10px] uppercase tracking-[0.22em] text-[#94B3B5]">
          Larga estadía · aeropuerto
        </p>
      </div>
    </div>
  )
}

const caracteristicas = [
  { icono: faCar, titulo: 'Recepción y entrega', detalle: 'Cada vehículo con su historial.' },
  { icono: faArrowRightToBracket, titulo: 'Ingresos y salidas', detalle: 'Movimientos claros y ordenados.' },
  { icono: faCamera, titulo: 'Inspección asistida', detalle: 'Fotos y daños en un mismo flujo.' },
]

export function LoginPage() {
  const { usuario, iniciarSesion } = useAuth()
  const navegar = useNavigate()

  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (usuario) {
    return <Navigate to="/" replace />
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(null)
    setEnviando(true)

    try {
      await iniciarSesion(correo.trim(), contrasena)
      navegar('/', { replace: true })
    } catch (fallo) {
      if (fallo instanceof ApiError) {
        setError(fallo.message)
      } else {
        setError('No se pudo iniciar sesión. Inténtalo nuevamente.')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="grid min-h-screen overflow-x-hidden bg-pc-bg lg:grid-cols-[0.92fr_1.08fr]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#0B2B2D] px-10 py-10 text-white lg:flex lg:flex-col xl:px-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(115deg, #ffffff 0, #ffffff 1px, transparent 1px, transparent 58px)',
          }}
        />
        <div className="pointer-events-none absolute -right-24 top-16 h-80 w-80 rounded-full bg-[#67E8C7]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-[#0F766E]/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-52 w-52 border-l border-t border-white/[0.06]" />
        <div className="pointer-events-none absolute bottom-12 right-12 h-32 w-32 border-l border-t border-white/[0.06]" />

        <div className="relative z-10">
          <MarcaParkControl />
        </div>

        <div className="relative z-10 my-auto max-w-md py-14">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#67E8C7]">
            Operación de patio
          </p>
          <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
            El patio,
            <br />
            bajo control.
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-6 text-[#94B3B5]">
            Recepciones, mensualidades e inspecciones desde un solo lugar, con la información
            siempre a la vista.
          </p>

          <div className="mt-9 space-y-2.5">
            {caracteristicas.map((item) => (
              <div
                key={item.titulo}
                className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.035] px-3.5 py-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#67E8C7]/10 text-[#67E8C7]">
                  <FontAwesomeIcon icon={item.icono} className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.titulo}</p>
                  <p className="text-xs text-[#94B3B5]">{item.detalle}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#67E8C7]">
                <FontAwesomeIcon icon={faCar} className="h-3 w-3" /> Vista del patio
              </p>
              <span className="text-[10px] uppercase tracking-[0.12em] text-[#94B3B5]">
                Filas A–E
              </span>
            </div>
            <div className="mt-3 grid grid-cols-10 gap-1.5" aria-hidden="true">
              {[1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1].map((ocupado, indice) => (
                <span
                  key={indice}
                  className={`h-2.5 rounded-[2px] ${
                    ocupado ? 'bg-[#67E8C7]/70' : 'bg-white/15'
                  }`}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 text-[10px] text-[#94B3B5]">
              <span>Espacios y ocupación</span>
              <span>siempre a la vista</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-[10px] uppercase tracking-[0.16em] text-[#94B3B5]">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#67E8C7]" /> Acceso interno
          </span>
          <span>ParkControl · EFT</span>
        </div>
      </aside>

      <main className="relative flex min-h-screen min-w-0 items-center justify-center overflow-hidden px-4 py-10 sm:px-8 lg:px-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'radial-gradient(#E2E0D8 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pc-mint/10 blur-3xl" />

        <div className="relative z-10 w-full min-w-0 max-w-md">
          <div className="mb-7 flex justify-center lg:hidden">
            <MarcaParkControl compacto />
          </div>

          <div className="pc-card min-w-0 p-6 sm:p-8">
            <div className="mb-7">
              <div className="mb-4 h-1 w-12 rounded-full bg-pc-mint" />
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-pc-mint">
                <span className="h-1.5 w-1.5 rounded-full bg-pc-mint" />
                Acceso al sistema
              </p>
              <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-pc-text sm:text-[28px]">
                Bienvenido de nuevo
              </h2>
              <p className="mt-2 text-sm leading-6 text-pc-muted">
                Ingresa con tu cuenta corporativa para continuar.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-pc-danger/30 bg-pc-danger/5 px-3.5 py-3 text-sm text-pc-danger"
              >
                <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={enviar} className="space-y-4" noValidate>
              <div>
                <label htmlFor="correo" className="pc-label">
                  Correo corporativo
                </label>
                <div className="relative">
                  <FontAwesomeIcon
                    icon={faEnvelope}
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-pc-muted"
                  />
                  <input
                    id="correo"
                    type="email"
                    autoComplete="username"
                    className="pc-input pl-10"
                    placeholder="usuario@parkcontrol.cl"
                    value={correo}
                    onChange={(evento) => setCorreo(evento.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contrasena" className="pc-label">
                  Contraseña
                </label>
                <div className="relative">
                  <FontAwesomeIcon
                    icon={faLock}
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-pc-muted"
                  />
                  <input
                    id="contrasena"
                    type={verClave ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="pc-input pl-10 pr-20"
                    placeholder="••••••••••"
                    value={contrasena}
                    onChange={(evento) => setContrasena(evento.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setVerClave((valor) => !valor)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-pc-muted transition hover:text-pc-mint"
                  >
                    {verClave ? 'Ocultar' : 'Ver'}
                  </button>
                </div>
              </div>

              <button type="submit" className="pc-btn-primary mt-1 w-full" disabled={enviando}>
                {enviando ? (
                  <>
                    <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" />
                    Ingresando…
                  </>
                ) : (
                  'Ingresar al sistema'
                )}
              </button>
            </form>

            <div className="mt-6 flex items-start gap-2.5 border-t border-pc-border pt-5 text-xs leading-5 text-pc-muted">
              <FontAwesomeIcon icon={faShieldHalved} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pc-mint" />
              <div>
                <p>
                  El rol se valida en el servidor. Tres intentos fallidos bloquean la cuenta
                  temporalmente.
                </p>
                <p className="mt-2 text-pc-muted/80">
                  ¿Problemas para ingresar? Contacta al administrador del sistema.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] uppercase tracking-[0.14em] text-pc-muted">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-pc-mint" /> Acceso seguro
            </span>
            <span>ParkControl · Larga estadía</span>
          </div>
        </div>
      </main>
    </div>
  )
}
