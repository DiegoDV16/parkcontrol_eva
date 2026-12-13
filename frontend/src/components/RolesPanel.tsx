import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPen, faPlus, faTrash, faUsers } from '@fortawesome/free-solid-svg-icons'
import { actualizarRol, ApiError, crearRol, eliminarRol, listarRoles } from '../lib/api'
import type { Rol, RolPayload } from '../types'

const niveles = [
  { valor: 1, texto: 'Administrador' },
  { valor: 2, texto: 'Recepcionista' },
  { valor: 3, texto: 'Jefatura' },
]

const rolInicial: RolPayload = { rol: '', descripcion: '', nivelAcceso: 2 }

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

export function RolesPanel({ onCambio }: { onCambio?: () => void }) {
  const [roles, setRoles] = useState<Rol[]>([])
  const [form, setForm] = useState<RolPayload>(rolInicial)
  const [editando, setEditando] = useState<Rol | null>(null)
  const [formAbierto, setFormAbierto] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    try {
      const respuesta = await listarRoles()
      setRoles(respuesta.data)
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  function nuevo() {
    setEditando(null)
    setForm(rolInicial)
    setFormAbierto(true)
    setError(null)
  }

  function editar(rol: Rol) {
    setEditando(rol)
    setForm({
      rol: rol.rol,
      descripcion: rol.descripcion ?? '',
      nivelAcceso: rol.nivelAcceso ?? 2,
    })
    setFormAbierto(true)
    setError(null)
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setGuardando(true)
    setError(null)
    try {
      if (editando) {
        await actualizarRol(editando.idRol, form)
        setAviso('Rol actualizado correctamente.')
      } else {
        await crearRol(form)
        setAviso('Rol creado correctamente.')
      }
      setFormAbierto(false)
      await cargar()
      onCambio?.()
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setGuardando(false)
    }
  }

  async function borrar(rol: Rol) {
    if (!window.confirm(`¿Eliminar el rol ${rol.rol}?`)) return
    setError(null)
    try {
      await eliminarRol(rol.idRol)
      setAviso('Rol eliminado correctamente.')
      await cargar()
      onCambio?.()
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    }
  }

  return (
    <section className="pc-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">Roles</h2>
          <p className="mt-1 text-xs text-pc-muted">
            Agrega roles con el mismo nivel de acceso de Administrador, Recepcionista o Jefatura.
          </p>
        </div>
        <button type="button" className="pc-btn-primary" onClick={nuevo}>
          <FontAwesomeIcon icon={faPlus} className="h-4 w-4" /> Nuevo rol
        </button>
      </div>

      {aviso && <div className="mt-3 rounded-lg border border-pc-mint/40 bg-pc-mint/10 px-3 py-2 text-sm text-pc-mint">{aviso}</div>}
      {error && <div className="mt-3 rounded-lg border border-pc-danger/40 bg-pc-danger/10 px-3 py-2 text-sm text-pc-danger">{error}</div>}

      {formAbierto && (
        <form onSubmit={(evento) => void guardar(evento)} className="mt-4 space-y-3 rounded-lg border border-pc-border bg-pc-panel2/30 p-4">
          <h3 className="text-sm font-semibold">{editando ? 'Editar rol' : 'Nuevo rol'}</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="pc-label">Nombre *</label>
              <input className="pc-input" required maxLength={30} value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })} />
            </div>
            <div>
              <label className="pc-label">Descripción</label>
              <input className="pc-input" maxLength={100} value={form.descripcion ?? ''} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
            </div>
            <div>
              <label className="pc-label">Nivel de acceso *</label>
              <select className="pc-input" value={form.nivelAcceso} onChange={(e) => setForm({ ...form, nivelAcceso: Number(e.target.value) })}>
                {niveles.map((nivel) => <option key={nivel.valor} value={nivel.valor}>{nivel.texto}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="pc-btn-ghost" onClick={() => setFormAbierto(false)} disabled={guardando}>Cancelar</button>
            <button type="submit" className="pc-btn-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar rol'}</button>
          </div>
        </form>
      )}

      <div className="mt-4 divide-y divide-pc-border/70">
        {roles.map((rol) => (
          <div key={rol.idRol} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <FontAwesomeIcon icon={faUsers} className="h-3.5 w-3.5 text-pc-muted" />
                {rol.rol}
                {rol.sistema && <span className="text-[10px] font-normal uppercase tracking-wide text-pc-muted">base</span>}
              </p>
              <p className="mt-0.5 text-xs text-pc-muted">
                {rol.descripcion || 'Sin descripción'} · {niveles.find((n) => n.valor === rol.nivelAcceso)?.texto ?? 'Sin nivel'} · {rol.usuarios ?? 0} usuario(s)
              </p>
            </div>
            <div className="flex gap-1">
              <button type="button" className="pc-btn-ghost px-2 text-xs" onClick={() => editar(rol)}>
                <FontAwesomeIcon icon={faPen} className="h-3 w-3" /> Editar
              </button>
              {!rol.sistema && (
                <button type="button" className="pc-btn-ghost px-2 text-xs text-pc-danger" onClick={() => void borrar(rol)}>
                  <FontAwesomeIcon icon={faTrash} className="h-3 w-3" /> Eliminar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
