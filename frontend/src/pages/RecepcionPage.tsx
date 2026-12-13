import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCar, faKey, faPlaneArrival, faUser, faUserPen } from '@fortawesome/free-solid-svg-icons'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { useAuth } from '../auth/AuthContext'
import { FotosVehiculo, type FotoPendiente } from '../components/inspeccion/FotosVehiculo'
import {
  ApiError,
  crearIngreso,
  estimarIngreso,
  listarFilas,
  obtenerCatalogos,
  subirFotoInspeccion,
} from '../lib/api'
import type { Catalogos, Fila } from '../types'

function mensajeDeError(fallo: unknown): string {
  if (fallo instanceof ApiError) {
    if (fallo.errors) {
      const primero = Object.values(fallo.errors)[0]
      if (Array.isArray(primero) && primero.length > 0) return primero[0]
    }
    return fallo.message
  }
  return 'Ocurrió un error inesperado.'
}

function fechaHoy(): string {
  return new Date().toISOString().slice(0, 10)
}

function horaAhora(): string {
  return new Date().toTimeString().slice(0, 5)
}

function normalizarRut(valor: string): string {
  const limpio = valor.replace(/[^0-9kK]/g, '').toUpperCase()
  if (limpio.length < 2) return limpio

  const cuerpo = limpio.slice(0, -1)
  const dv = limpio.slice(-1)

  return `${cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${dv}`
}

function formularioInicial() {
  return {
    rut: '',
    nombres: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    telefono: '',
    correo: '',
    retiraOtraPersona: false,
    retiraRut: '',
    retiraNombres: '',
    retiraApellidoPaterno: '',
    retiraApellidoMaterno: '',
    retiraTelefono: '',
    patente: '',
    idMarca: '',
    idModelo: '',
    idTipoServicioLavado: '',
    idFila: '',
    muySucio: false,
    accesorios: [] as number[],
    fechaInicio: fechaHoy(),
    horaInicio: horaAhora(),
    fechaRegreso: '',
    horaRegreso: '',
    numeroVuelo: '',
    llaves: false,
    observacion: '',
  }
}

type IconoSeccionNombre =
  | 'cliente'
  | 'contacto'
  | 'auto'
  | 'tarifa'
  | 'servicio'
  | 'estadia'
  | 'ubicacion'
  | 'vuelo'
  | 'llaves'
  | 'accesorios'
  | 'observacion'
  | 'camara'
  | 'resumen'

// Adaptador para usar la sintaxis de Font Awesome Kit: byPrefixAndName.fas['car'].
const byPrefixAndName = {
  fas: {
    car: faCar,
    key: faKey,
    planeArrival: faPlaneArrival,
    user: faUser,
    userPen: faUserPen,
  },
}

const ICONOS_SECCION: Record<IconoSeccionNombre, string> = {
  cliente: 'M16 21v-2a4 4 0 0 0-8 0v2M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8',
  contacto: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.8.3 1.6.5 2.4a2 2 0 0 1-.4 2.1L8 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.8.2 1.6.4 2.4.5a2 2 0 0 1 2 2z',
  auto: 'M3 13h18M5 13l1.5-5h11L19 13M7 13v6m10-6v6M6 16h2m8 0h2M8 8l1-3h6l1 3',
  tarifa: 'M20 12l-8 8-8-8V4h8zM9 8h.01',
  servicio: 'M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM19 16l.7 1.8L21.5 18l-1.8.7L19 20.5l-.7-1.8L16.5 18l1.8-.7z',
  estadia: 'M7 3v4M17 3v4M4 7h16v14H4zM4 11h16',
  ubicacion: 'M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  vuelo: 'M2 16l20-6-20-6 4 6-4 6zM6 10h8',
  llaves: 'M14 7a4 4 0 1 1-3 6l-5 5H3v-3l5-5a4 4 0 0 1 6-3zM16 9h.01',
  accesorios: 'M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z',
  observacion: 'M4 4h16v12H7l-3 3zM8 8h8M8 12h5',
  camara: 'M4 7h4l2-2h4l2 2h4v12H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  resumen: 'M6 3h12v18H6zM8 7h8M8 11h2m3 0h2m-7 4h2m3 0h2m-7 4h2m3 0h2',
}

function IconoSeccion({ nombre, className = 'h-5 w-5' }: { nombre: IconoSeccionNombre; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <path d={ICONOS_SECCION[nombre]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SeccionFormulario({
  icono,
  fontAwesomeIcon,
  titulo,
  descripcion,
  children,
}: {
  icono: IconoSeccionNombre
  fontAwesomeIcon?: IconDefinition
  titulo: string
  descripcion: string
  children: ReactNode
}) {
  return (
    <section className="pc-card overflow-hidden">
      <div className="flex items-start gap-3 border-b border-pc-border bg-pc-panel2/25 px-4 py-3.5 sm:px-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-pc-mint/30 bg-pc-mint/10 text-pc-mint">
          {fontAwesomeIcon
            ? <FontAwesomeIcon icon={fontAwesomeIcon} className="h-5 w-5" />
            : <IconoSeccion nombre={icono} />}
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">{titulo}</h2>
          <p className="text-xs text-pc-muted">{descripcion}</p>
        </div>
      </div>
      <div className="space-y-4 p-4 sm:p-5">{children}</div>
    </section>
  )
}

function Subseccion({
  icono,
  fontAwesomeIcon,
  titulo,
  children,
}: {
  icono: IconoSeccionNombre
  fontAwesomeIcon?: IconDefinition
  titulo: string
  children: ReactNode
}) {
  return (
    <div className="rounded-lg border border-pc-border/80 bg-pc-panel2/20 p-4">
      <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-pc-muted">
        {fontAwesomeIcon
          ? <FontAwesomeIcon icon={fontAwesomeIcon} className="h-4 w-4 text-pc-mint" />
          : <IconoSeccion nombre={icono} className="h-4 w-4 text-pc-mint" />}
        {titulo}
      </div>
      {children}
    </div>
  )
}

export function RecepcionPage() {
  const { usuario } = useAuth()
  const esJefatura = (usuario?.nivelAcceso ?? usuario?.idRol) === 3

  const [catalogos, setCatalogos] = useState<Catalogos | null>(null)
  const [filas, setFilas] = useState<Fila[]>([])
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [form, setForm] = useState(formularioInicial())
  const [estimacion, setEstimacion] = useState<{
    dias: number
    monto: number
    precioServicio: number
    accesorios: number
    origenTarifa: string
  } | null>(null)
  const [fotos, setFotos] = useState<FotoPendiente[]>([])
  const [abrirFotos, setAbrirFotos] = useState(false)

  const cargar = useCallback(async () => {
    setError(null)

    try {
      const [cat, fil] = await Promise.all([
        obtenerCatalogos(),
        listarFilas(),
      ])
      setCatalogos(cat)
      setFilas(fil.data)
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  useEffect(() => {
    if (!form.idModelo || !form.idTipoServicioLavado || !catalogos) {
      setEstimacion(null)
      return
    }

    const temporizador = window.setTimeout(() => {
      estimarIngreso({
        idModelo: Number(form.idModelo),
        idTipoServicioLavado: Number(form.idTipoServicioLavado),
        muySucio: form.muySucio,
        accesorios: form.accesorios.map((id) => ({ idServicioExtra: id, cantidad: 1 })),
        fechaInicio: form.fechaInicio,
        horaInicio: form.horaInicio,
        fechaRegreso: form.fechaRegreso || undefined,
        horaRegreso: form.horaRegreso || undefined,
      })
        .then((respuesta) => setEstimacion({
          dias: respuesta.dias,
          monto: respuesta.monto,
          precioServicio: respuesta.precioServicio,
          accesorios: respuesta.accesorios,
          origenTarifa: respuesta.origenTarifa ?? '',
        }))
        .catch(() => setEstimacion(null))
    }, 350)

    return () => window.clearTimeout(temporizador)
  }, [
    catalogos,
    form.idModelo,
    form.idTipoServicioLavado,
    form.muySucio,
    form.accesorios,
    form.fechaInicio,
    form.horaInicio,
    form.fechaRegreso,
    form.horaRegreso,
  ])

  function campo<K extends keyof ReturnType<typeof formularioInicial>>(
    nombre: K,
    valor: ReturnType<typeof formularioInicial>[K],
  ) {
    setForm((previo) => ({ ...previo, [nombre]: valor }))
  }

  const modelos = catalogos?.marcas.find((marca) => String(marca.idMarca) === form.idMarca)?.modelos ?? []
  const filaSeleccionada = filas.find((fila) => String(fila.idFila) === form.idFila)
  const modeloSeleccionado = modelos.find((modelo) => String(modelo.idModelo) === form.idModelo)

  const tarifasServicio = (catalogos?.tarifasLavado ?? []).filter(
    (tarifa) => tarifa.idCategoriaServicio === modeloSeleccionado?.idCategoriaServicio,
  )
  const serviciosDisponibles = (catalogos?.serviciosLavado ?? []).flatMap((servicio) => {
    const tarifa = tarifasServicio.find(
      (item) => item.idTipoServicioLavado === servicio.idTipoServicioLavado,
    )
    return tarifa ? [{ ...servicio, ...tarifa }] : []
  })
  const servicioSeleccionado = serviciosDisponibles.find(
    (servicio) => String(servicio.idTipoServicioLavado) === form.idTipoServicioLavado,
  )

  function seleccionarModelo(valor: string) {
    const servicioPorDefecto = catalogos?.serviciosLavado.find(
      (servicio) => servicio.codigo === 'lavado',
    )
    setForm((previo) => ({
      ...previo,
      idModelo: valor,
      idTipoServicioLavado: previo.idTipoServicioLavado
        || (servicioPorDefecto ? String(servicioPorDefecto.idTipoServicioLavado) : ''),
    }))
  }

  function alternarAccesorio(idServicioExtra: number) {
    setForm((previo) => ({
      ...previo,
      accesorios: previo.accesorios.includes(idServicioExtra)
        ? previo.accesorios.filter((id) => id !== idServicioExtra)
        : [...previo.accesorios, idServicioExtra],
    }))
  }

  function agregarFotos(archivos: File[]) {
    const nuevas = archivos.map((archivo) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      archivo,
      url: URL.createObjectURL(archivo),
    }))
    setFotos((previas) => [...previas, ...nuevas])
  }

  function quitarFoto(id: string) {
    setFotos((previas) => {
      const foto = previas.find((item) => item.id === id)
      if (foto) URL.revokeObjectURL(foto.url)
      return previas.filter((item) => item.id !== id)
    })
  }

  function limpiarFotos() {
    setFotos((previas) => {
      previas.forEach((foto) => URL.revokeObjectURL(foto.url))
      return []
    })
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setEnviando(true)
    setError(null)
    setOk(null)

    try {
      const respuesta = await crearIngreso({
        rut: form.rut.trim(),
        nombres: form.nombres.trim(),
        apellidoPaterno: form.apellidoPaterno.trim(),
        apellidoMaterno: form.apellidoMaterno.trim() || null,
        telefono: form.telefono.trim() || null,
        correo: form.correo.trim() || null,
        retiraOtraPersona: form.retiraOtraPersona,
        retiraRut: form.retiraOtraPersona ? form.retiraRut.trim() || null : null,
        retiraNombres: form.retiraOtraPersona ? form.retiraNombres.trim() || null : null,
        retiraApellidoPaterno: form.retiraOtraPersona ? form.retiraApellidoPaterno.trim() || null : null,
        retiraApellidoMaterno: form.retiraOtraPersona ? form.retiraApellidoMaterno.trim() || null : null,
        retiraTelefono: form.retiraOtraPersona ? form.retiraTelefono.trim() || null : null,
        patente: form.patente.trim().toUpperCase(),
        idModelo: Number(form.idModelo),
        idFila: Number(form.idFila),
        idTipoServicioLavado: Number(form.idTipoServicioLavado),
        muySucio: form.muySucio,
        accesorios: form.accesorios.map((id) => ({ idServicioExtra: id, cantidad: 1 })),
        fechaInicio: form.fechaInicio,
        horaInicio: form.horaInicio,
        fechaRegreso: form.fechaRegreso || null,
        horaRegreso: form.horaRegreso || null,
        numeroVuelo: form.numeroVuelo.trim() || null,
        llaves: form.llaves ? 1 : 0,
        observacion: form.observacion.trim() || null,
      })

      let aviso = ''
      if (fotos.length > 0) {
        let subidas = 0
        for (const foto of fotos) {
          try {
            await subirFotoInspeccion(respuesta.data.idIngreso, foto.archivo)
            subidas += 1
          } catch {
            // Se informa al final cuántas fotografías se guardaron.
          }
        }
        aviso = subidas === fotos.length
          ? ` ${subidas} fotografía(s) guardada(s).`
          : ` Se guardaron ${subidas} de ${fotos.length} fotografías.`
        limpiarFotos()
      }

      setOk(
        `Ingreso #${respuesta.data.idIngreso} registrado para ${respuesta.data.vehiculo.patente} `
        + `en la fila ${respuesta.data.fila}. Monto proyectado: $${respuesta.data.montoProyectado.toLocaleString('es-CL')}.${aviso}`,
      )
      setForm(formularioInicial())
      await cargar()
    } catch (fallo) {
      setError(mensajeDeError(fallo))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Recepción en patio</h1>
        <p className="text-sm text-pc-muted">
          Registra cliente, vehículo y fila. El cliente se reutiliza por RUT y el vehículo por patente.
        </p>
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

      {esJefatura ? (
        <div className="pc-card p-6 text-sm text-pc-muted">
          Tu rol es de solo lectura. La recepción la realizan recepcionistas o administradores.
        </div>
      ) : (
                <form onSubmit={enviar} className="space-y-4" noValidate>
          <SeccionFormulario
            icono="cliente"
            fontAwesomeIcon={byPrefixAndName.fas['userPen']}
            titulo="Datos del cliente"
            descripcion="Identificación y datos de contacto"
          >
            <Subseccion
              icono="cliente"
              fontAwesomeIcon={byPrefixAndName.fas['user']}
              titulo="Identificación"
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="rRut" className="pc-label">RUT *</label>
                  <input id="rRut" className="pc-input" maxLength={13} required value={form.rut}
                    onChange={(evento) => campo('rut', evento.target.value)}
                    onBlur={() => campo('rut', normalizarRut(form.rut))} placeholder="12.345.678-9" />
                </div>
                <div>
                  <label htmlFor="rNombres" className="pc-label">Nombres *</label>
                  <input id="rNombres" className="pc-input" maxLength={65} required value={form.nombres}
                    onChange={(evento) => campo('nombres', evento.target.value)} />
                </div>
                <div>
                  <label htmlFor="rApellidoPaterno" className="pc-label">Apellido paterno *</label>
                  <input id="rApellidoPaterno" className="pc-input" maxLength={30} required value={form.apellidoPaterno}
                    onChange={(evento) => campo('apellidoPaterno', evento.target.value)} />
                </div>
                <div>
                  <label htmlFor="rApellidoMaterno" className="pc-label">Apellido materno</label>
                  <input id="rApellidoMaterno" className="pc-input" maxLength={30} value={form.apellidoMaterno}
                    onChange={(evento) => campo('apellidoMaterno', evento.target.value)} />
                </div>
              </div>
            </Subseccion>

            <Subseccion icono="contacto" titulo="Contacto">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="rTelefono" className="pc-label">Teléfono</label>
                  <input id="rTelefono" className="pc-input" maxLength={13} value={form.telefono}
                    onChange={(evento) => campo('telefono', evento.target.value)} placeholder="+56912345678" />
                </div>
                <div>
                  <label htmlFor="rCorreo" className="pc-label">Correo</label>
                  <input id="rCorreo" type="email" className="pc-input" maxLength={65} value={form.correo}
                    onChange={(evento) => campo('correo', evento.target.value)} />
                </div>
              </div>
            </Subseccion>
          </SeccionFormulario>

          <SeccionFormulario
            icono="cliente"
            fontAwesomeIcon={byPrefixAndName.fas['user']}
            titulo="¿Retira otra persona?"
            descripcion="Indica si el vehículo será retirado por alguien distinto al cliente"
          >
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-pc-border bg-pc-panel2/30 p-4 transition hover:border-pc-mint/40">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[#0F766E]"
                checked={form.retiraOtraPersona}
                onChange={(evento) => campo('retiraOtraPersona', evento.target.checked)}
              />
              <span>
                <span className="block text-sm font-semibold text-pc-text">
                  Sí, retira otra persona
                </span>
                <span className="mt-0.5 block text-xs text-pc-muted">
                  Si está marcado, registra el RUT, nombre y teléfono de quien retira.
                </span>
              </span>
            </label>

            {form.retiraOtraPersona && (
              <Subseccion
                icono="cliente"
                fontAwesomeIcon={byPrefixAndName.fas['user']}
                titulo="Datos de quien retira"
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label htmlFor="rRetiraRut" className="pc-label">RUT *</label>
                    <input
                      id="rRetiraRut"
                      className="pc-input"
                      maxLength={13}
                      required={form.retiraOtraPersona}
                      value={form.retiraRut}
                      onChange={(evento) => campo('retiraRut', evento.target.value)}
                      onBlur={() => campo('retiraRut', normalizarRut(form.retiraRut))}
                      placeholder="12.345.678-9"
                    />
                  </div>
                  <div>
                    <label htmlFor="rRetiraNombres" className="pc-label">Nombres *</label>
                    <input
                      id="rRetiraNombres"
                      className="pc-input"
                      maxLength={65}
                      required={form.retiraOtraPersona}
                      value={form.retiraNombres}
                      onChange={(evento) => campo('retiraNombres', evento.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="rRetiraApellidoPaterno" className="pc-label">Apellido paterno *</label>
                    <input
                      id="rRetiraApellidoPaterno"
                      className="pc-input"
                      maxLength={30}
                      required={form.retiraOtraPersona}
                      value={form.retiraApellidoPaterno}
                      onChange={(evento) => campo('retiraApellidoPaterno', evento.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="rRetiraApellidoMaterno" className="pc-label">Apellido materno</label>
                    <input
                      id="rRetiraApellidoMaterno"
                      className="pc-input"
                      maxLength={30}
                      value={form.retiraApellidoMaterno}
                      onChange={(evento) => campo('retiraApellidoMaterno', evento.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="rRetiraTelefono" className="pc-label">Teléfono</label>
                    <input
                      id="rRetiraTelefono"
                      className="pc-input"
                      maxLength={13}
                      value={form.retiraTelefono}
                      onChange={(evento) => campo('retiraTelefono', evento.target.value)}
                      placeholder="+56912345678"
                    />
                  </div>
                </div>
              </Subseccion>
            )}
          </SeccionFormulario>

          <SeccionFormulario
            icono="auto"
            fontAwesomeIcon={byPrefixAndName.fas['car']}
            titulo="Vehículo"
            descripcion="Patente, marca y modelo. El tipo y la tarifa se asignan automáticamente"
          >
            <Subseccion
              icono="auto"
              fontAwesomeIcon={byPrefixAndName.fas['car']}
              titulo="Identificación del vehículo"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="rPatente" className="pc-label">Patente *</label>
                  <input id="rPatente" className="pc-input text-uppercase" maxLength={7} required value={form.patente}
                    onChange={(evento) => campo('patente', evento.target.value.toUpperCase())} placeholder="BBBB12" />
                </div>
                <div>
                  <label htmlFor="rMarca" className="pc-label">Marca *</label>
                  <select id="rMarca" className="pc-input" required value={form.idMarca}
                    onChange={(evento) => setForm((previo) => ({
                      ...previo,
                      idMarca: evento.target.value,
                      idModelo: '',
                      idTipoServicioLavado: '',
                    }))}>
                    <option value="">Selecciona</option>
                    {catalogos?.marcas.map((marca) => (
                      <option key={marca.idMarca} value={marca.idMarca}>{marca.marca}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rModelo" className="pc-label">Modelo *</label>
                  <select id="rModelo" className="pc-input" required value={form.idModelo}
                    onChange={(evento) => seleccionarModelo(evento.target.value)}>
                    <option value="">Selecciona</option>
                    {modelos.map((modelo) => (
                      <option key={modelo.idModelo} value={modelo.idModelo}>{modelo.modelo}</option>
                    ))}
                  </select>
                </div>
              </div>
            </Subseccion>

            <Subseccion icono="tarifa" titulo="Clasificación automática">
              <div className="rounded-lg border border-pc-border bg-pc-panel/60 px-4 py-3">
                {modeloSeleccionado ? (
                  modeloSeleccionado.idCategoriaServicio && modeloSeleccionado.idTipoVehiculo ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wide text-pc-muted">Tipo de vehículo</p>
                        <p className="font-semibold text-pc-text">{modeloSeleccionado.tipoVehiculo}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wide text-pc-muted">Categoría de tarifa</p>
                        <p className="font-semibold text-pc-mint">{modeloSeleccionado.categoria}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-pc-danger">
                      Este modelo aún no tiene tipo y tarifa configurados. Avisa a administración.
                    </p>
                  )
                ) : (
                  <p className="text-sm text-pc-muted">
                    Selecciona marca y modelo para conocer el tipo y la categoría de tarifa.
                  </p>
                )}
              </div>
            </Subseccion>
          </SeccionFormulario>

          <SeccionFormulario
            icono="servicio"
            titulo="Servicios extras"
            descripcion="Servicio de lavado, aspirado y accesorios adicionales"
          >
            <Subseccion icono="servicio" titulo="Servicio realizado">
              {modeloSeleccionado ? (
                <>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {serviciosDisponibles.map((servicio) => {
                      const seleccionado = String(servicio.idTipoServicioLavado) === form.idTipoServicioLavado
                      const precio = form.muySucio && servicio.precioMuySucio !== null
                        ? servicio.precioMuySucio
                        : servicio.precioNormal
                      return (
                        <label
                          key={servicio.idTipoServicioLavado}
                          className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-3 text-sm transition ${
                            seleccionado
                              ? 'border-pc-mint bg-pc-mint/10'
                              : 'border-pc-border bg-pc-panel2/30 hover:border-pc-muted'
                          }`}
                        >
                          <input
                            type="radio"
                            name="servicioLavado"
                            className="mt-1"
                            value={servicio.idTipoServicioLavado}
                            checked={seleccionado}
                            onChange={() => campo('idTipoServicioLavado', String(servicio.idTipoServicioLavado))}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold">{servicio.nombre}</span>
                            <span className="block text-xs text-pc-muted">{servicio.descripcion}</span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-semibold text-pc-mint">
                              ${precio.toLocaleString('es-CL')}
                            </span>
                            {form.muySucio && servicio.precioMuySucio !== null && (
                              <span className="text-[10px] text-pc-muted">muy sucio</span>
                            )}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                  {serviciosDisponibles.length === 0 && (
                    <p className="text-sm text-pc-danger">
                      No hay tarifas de servicio configuradas para esta categoría.
                    </p>
                  )}
                  <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-pc-border bg-pc-panel2/20 px-4 py-2 text-sm">
                    <input type="checkbox" checked={form.muySucio}
                      onChange={(evento) => campo('muySucio', evento.target.checked)} />
                    Vehículo muy sucio: aplica el recargo del servicio seleccionado
                  </label>
                </>
              ) : (
                <p className="text-sm text-pc-muted">
                  Primero selecciona marca y modelo para cargar los servicios y sus precios.
                </p>
              )}
            </Subseccion>

            <Subseccion icono="accesorios" titulo="Accesorios adicionales">
              <div className="grid gap-2 sm:grid-cols-2">
                {catalogos?.servicios.map((servicio) => {
                  const seleccionado = form.accesorios.includes(servicio.idServicioExtra)
                  return (
                    <label
                      key={servicio.idServicioExtra}
                      className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition ${
                        seleccionado
                          ? 'border-pc-mint bg-pc-mint/10'
                          : 'border-pc-border bg-pc-panel2/30 hover:border-pc-muted'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={seleccionado}
                        onChange={() => alternarAccesorio(servicio.idServicioExtra)}
                      />
                      <span className="flex-1">{servicio.servicioExtra}</span>
                      <span className="font-semibold text-pc-mint">
                        ${Number(servicio.valor).toLocaleString('es-CL')}
                      </span>
                    </label>
                  )
                })}
                {(catalogos?.servicios.length ?? 0) === 0 && (
                  <span className="text-xs text-pc-muted">Sin accesorios disponibles.</span>
                )}
              </div>
            </Subseccion>
          </SeccionFormulario>

          <SeccionFormulario
            icono="estadia"
            titulo="Estadía y ubicación"
            descripcion="Fila, fechas, vuelo y entrega de llaves"
          >
            <Subseccion icono="ubicacion" titulo="Fila y fechas">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label htmlFor="rFila" className="pc-label">Fila *</label>
                  <select id="rFila" className="pc-input" required value={form.idFila}
                    onChange={(evento) => campo('idFila', evento.target.value)}>
                    <option value="">Selecciona</option>
                    {filas.map((fila) => (
                      <option key={fila.idFila} value={fila.idFila} disabled={fila.libres <= 0}>
                        {fila.fila} · {fila.libres} libres
                      </option>
                    ))}
                  </select>
                  {filaSeleccionada && (
                    <p className="mt-1 text-xs text-pc-muted">
                      Ocupación: {filaSeleccionada.ocupadas}/{filaSeleccionada.capacidadTotal} · {filaSeleccionada.libres} libres
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="rFechaInicio" className="pc-label">Fecha inicio *</label>
                  <input id="rFechaInicio" type="date" className="pc-input" required value={form.fechaInicio}
                    onChange={(evento) => campo('fechaInicio', evento.target.value)} />
                </div>
                <div>
                  <label htmlFor="rHoraInicio" className="pc-label">Hora inicio *</label>
                  <input id="rHoraInicio" type="time" className="pc-input" required value={form.horaInicio}
                    onChange={(evento) => campo('horaInicio', evento.target.value)} />
                </div>
                <div>
                  <label htmlFor="rFechaRegreso" className="pc-label">Fecha regreso</label>
                  <input id="rFechaRegreso" type="date" className="pc-input" value={form.fechaRegreso}
                    onChange={(evento) => campo('fechaRegreso', evento.target.value)} />
                </div>
                <div>
                  <label htmlFor="rHoraRegreso" className="pc-label">Hora regreso</label>
                  <input id="rHoraRegreso" type="time" className="pc-input" value={form.horaRegreso}
                    onChange={(evento) => campo('horaRegreso', evento.target.value)} />
                </div>
              </div>
            </Subseccion>

            <Subseccion
              icono="vuelo"
              fontAwesomeIcon={byPrefixAndName.fas['planeArrival']}
              titulo="Vuelo y entrega"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="rVuelo" className="pc-label">Número de vuelo</label>
                  <input id="rVuelo" className="pc-input" maxLength={12} value={form.numeroVuelo}
                    onChange={(evento) => campo('numeroVuelo', evento.target.value)} placeholder="Ej. LA501" />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
                    <input type="checkbox" checked={form.llaves}
                      onChange={(evento) => campo('llaves', evento.target.checked)} />
                    <span className="flex items-center gap-2">
                      <FontAwesomeIcon icon={byPrefixAndName.fas['key']} className="h-4 w-4 text-pc-mint" />
                      Se retienen las llaves
                    </span>
                  </label>
                </div>
              </div>
            </Subseccion>

            <Subseccion icono="observacion" titulo="Observaciones">
              <textarea id="rObservacion" className="pc-input" rows={2} maxLength={500} value={form.observacion}
                onChange={(evento) => campo('observacion', evento.target.value)}
                placeholder="Detalles de entrega, daños visibles u otra información relevante." />
            </Subseccion>
          </SeccionFormulario>

          <SeccionFormulario
            icono="camara"
            titulo="Inspección fotográfica"
            descripcion="Registra el estado del vehículo antes de guardarlo"
          >
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-pc-border bg-pc-panel2/20 px-4 py-3">
              <button type="button" className="pc-btn-ghost" onClick={() => setAbrirFotos(true)}>
                <span className="flex items-center gap-2">
                  <IconoSeccion nombre="camara" className="h-4 w-4" />
                  Fotografías del vehículo
                </span>
              </button>
              <span className="text-xs text-pc-muted">
                {fotos.length > 0
                  ? `${fotos.length} fotografía(s) pendiente(s) de guardar.`
                  : 'Toma fotos del estado del vehículo; se suben junto con el ingreso.'}
              </span>
            </div>
          </SeccionFormulario>

          <SeccionFormulario
            icono="resumen"
            titulo="Resumen del ingreso"
            descripcion="Verifica días, servicio y monto antes de confirmar"
          >
            <div className="rounded-lg border border-pc-mint/30 bg-pc-mint/5 px-4 py-4">
              {estimacion ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-pc-muted">Días cobrables</p>
                    <p className="text-xl font-bold">{estimacion.dias}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-pc-muted">Servicio</p>
                    <p className="text-sm font-semibold">{servicioSeleccionado?.nombre ?? 'Sin seleccionar'}</p>
                    <p className="text-xs text-pc-muted">
                      ${estimacion.precioServicio.toLocaleString('es-CL')}
                      {estimacion.accesorios > 0
                        ? ` + accesorios $${estimacion.accesorios.toLocaleString('es-CL')}`
                        : ''}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[11px] uppercase tracking-wide text-pc-muted">Total estimado</p>
                    <p className="text-2xl font-bold text-pc-mint">${estimacion.monto.toLocaleString('es-CL')}</p>
                    {estimacion.origenTarifa && (
                      <span className="mt-1 inline-block rounded-full border border-pc-mint/40 bg-pc-mint/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pc-mint">
                        {estimacion.origenTarifa}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-pc-muted">
                  Completa vehículo, servicio y fechas para ver el monto estimado.
                </p>
              )}
            </div>

            {modeloSeleccionado && (
              <p className="text-xs text-pc-muted">
                {modeloSeleccionado.modelo} · Tipo: {modeloSeleccionado.tipoVehiculo ?? 'sin tipo'} · Tarifa:{' '}
                {modeloSeleccionado.categoria ?? 'sin tarifa'} · Servicio:{' '}
                {servicioSeleccionado?.nombre ?? 'sin servicio'}
                {form.accesorios.length > 0 ? ` · ${form.accesorios.length} accesorio(s)` : ''}.
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-pc-border pt-4">
              <button
                type="button"
                className="pc-btn-ghost"
                onClick={() => { setForm(formularioInicial()); setEstimacion(null); limpiarFotos() }}
                disabled={enviando}
              >
                Limpiar formulario
              </button>
              <button type="submit" className="pc-btn-primary" disabled={enviando}>
                {enviando ? 'Registrando…' : 'Registrar ingreso'}
              </button>
            </div>
          </SeccionFormulario>
        </form>
      )}

      {abrirFotos && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-pc-bg">
          <div className="mx-auto w-full max-w-4xl px-4 py-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Fotografías del vehículo</h2>
                <p className="text-sm text-pc-muted">
                  Toma fotos del estado actual; se subirán al registrar el ingreso.
                </p>
              </div>
              <button
                type="button"
                className="pc-btn-ghost"
                onClick={() => setAbrirFotos(false)}
              >
                Cerrar ✕
              </button>
            </div>

            <FotosVehiculo
              fotos={[]}
              pendientes={fotos}
              onAgregar={agregarFotos}
              onQuitarPendiente={quitarFoto}
              nota="Máximo 8 MB por fotografía. Se guardan en el servidor al confirmar el ingreso."
            />
          </div>
        </div>
      )}
    </div>
  )
}
