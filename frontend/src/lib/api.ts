import type {
  Catalogos,
  CobroPayload,
  ConfiguracionData,
  Fila,
  DeteccionDaniosResponse,
  FotoInspeccion,
  HistorialItem,
  Incidencia,
  IncidenciaPayload,
  IngresoPayload,
  IngresoResumen,
  JefaturaResumen,
  Mensualidad,
  MensualidadPayload,
  MensualidadesPagina,
  MovimientoFoto,
  MovimientoMensual,
  MovimientoPayload,
  MovimientosPagina,
  LoginResponse,
  OcupacionCursor,
  Paginated,
  PerfilPayload,
  PerfilResponse,
  PreviewCobro,
  Rol,
  RolPayload,
  Usuario,
  UsuarioPayload,
} from '../types'

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api'
const API_ORIGIN = API_URL.replace(/\/api\/?$/, '')
const TOKEN_KEY = 'pc_token'

/**
 * En desarrollo las fotos se sirven con el proxy de Vite.
 * En producción viven en el dominio de la API, no en el sitio estático.
 */
export function urlArchivo(url: string | null | undefined): string {
  if (!url) return ''
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url
  }

  const ruta = url.startsWith('/') ? url : `/${url}`
  return `${API_ORIGIN}${ruta}`
}

export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(path: string, options: RequestInit = {}, withAuth = true): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = getToken()
  if (withAuth && token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor.')
  }

  const texto = await response.text()
  let datos: unknown = null
  if (texto) {
    try {
      datos = JSON.parse(texto)
    } catch {
      datos = null
    }
  }

  if (!response.ok) {
    const cuerpo = (datos ?? {}) as { message?: string; errors?: Record<string, string[]> }
    throw new ApiError(response.status, cuerpo.message ?? 'Ocurrió un error inesperado.', cuerpo.errors)
  }

  return datos as T
}

export function login(correo: string, contrasena: string): Promise<LoginResponse> {
  return request<LoginResponse>(
    '/login',
    { method: 'POST', body: JSON.stringify({ correo, contrasena }) },
    false,
  )
}

export function obtenerPerfil(): Promise<PerfilResponse> {
  return request<PerfilResponse>('/user')
}

export function cerrarSesion(): Promise<{ message: string }> {
  return request<{ message: string }>('/logout', { method: 'POST' })
}

function queryString(params: Record<string, string | number | undefined>): string {
  const partes = Object.entries(params)
    .filter(([, valor]) => valor !== undefined && valor !== '')
    .map(([clave, valor]) => `${encodeURIComponent(clave)}=${encodeURIComponent(String(valor))}`)

  return partes.length ? `?${partes.join('&')}` : ''
}

export function listarRoles(): Promise<{ data: Rol[] }> {
  return request<{ data: Rol[] }>('/roles')
}

export function crearRol(datos: RolPayload): Promise<{ data: Rol; message: string }> {
  return request<{ data: Rol; message: string }>('/roles', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export function actualizarRol(
  idRol: number,
  datos: RolPayload,
): Promise<{ data: Rol; message: string }> {
  return request<{ data: Rol; message: string }>(`/roles/${idRol}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export function eliminarRol(idRol: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/roles/${idRol}`, { method: 'DELETE' })
}

export function obtenerConfiguracion(): Promise<ConfiguracionData> {
  return request<ConfiguracionData>('/configuracion')
}

export function actualizarConfiguracion(datos: {
  tarifasEstadia: Array<{ idTarifaEstadia: number; precio: number }>
  categorias: Array<{
    idCategoriaServicio: number
    precioNormal: number
    precioMuySucio: number | null
  }>
  tarifasLavado: Array<{
    idTarifaServicioLavado: number
    precioNormal: number
    precioMuySucio: number | null
  }>
  extras: Array<{ idServicioExtra: number; valor: number }>
  mensualidad: number
}): Promise<{ message: string; data: ConfiguracionData }> {
  return request<{ message: string; data: ConfiguracionData }>('/configuracion', {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export function listarUsuarios(params: {
  buscar?: string
  idRol?: number | ''
  estado?: number | ''
  page?: number
}): Promise<Paginated<Usuario>> {
  return request<Paginated<Usuario>>(`/usuarios${queryString(params)}`)
}

export function crearUsuario(datos: UsuarioPayload): Promise<{ data: Usuario }> {
  return request<{ data: Usuario }>('/usuarios', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export function actualizarUsuario(id: number, datos: UsuarioPayload): Promise<{ data: Usuario }> {
  return request<{ data: Usuario }>(`/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export function cambiarEstadoUsuario(id: number, estado: number): Promise<{ data: Usuario }> {
  return request<{ data: Usuario }>(`/usuarios/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  })
}

export function desbloquearUsuario(id: number): Promise<{ data: Usuario; message: string }> {
  return request<{ data: Usuario; message: string }>(`/usuarios/${id}/desbloquear`, {
    method: 'PATCH',
    body: JSON.stringify({}),
  })
}

export function actualizarPerfil(datos: PerfilPayload): Promise<{ usuario: Usuario; message: string }> {
  return request<{ usuario: Usuario; message: string }>('/perfil', {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export function cambiarContrasenaPerfil(datos: {
  contrasena_actual: string
  contrasena: string
  contrasena_confirmation: string
}): Promise<{ message: string }> {
  return request<{ message: string }>('/perfil/password', {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export function listarFilas(): Promise<{ data: Fila[] }> {
  return request<{ data: Fila[] }>('/filas')
}

export function actualizarFila(
  id: number,
  capacidadTotal: number,
): Promise<{ data: Fila; message: string }> {
  return request<{ data: Fila; message: string }>(`/filas/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ capacidadTotal }),
  })
}

export function obtenerCatalogos(): Promise<Catalogos> {
  return request<Catalogos>('/catalogos')
}

export function listarIngresos(): Promise<Paginated<IngresoResumen>> {
  return request<Paginated<IngresoResumen>>('/ingresos')
}

export function listarMensualidades(filtros: {
  buscar?: string
  estado?: string
  page?: number
  per_page?: number
}): Promise<MensualidadesPagina> {
  const parametros = new URLSearchParams()
  if (filtros.buscar) parametros.set('buscar', filtros.buscar)
  if (filtros.estado && filtros.estado !== 'todas') parametros.set('estado', filtros.estado)
  if (filtros.page) parametros.set('page', String(filtros.page))
  if (filtros.per_page) parametros.set('per_page', String(filtros.per_page))
  const query = parametros.toString()
  return request<MensualidadesPagina>(`/mensuales${query ? `?${query}` : ''}`)
}

export function crearMensualidad(
  datos: MensualidadPayload,
): Promise<{ data: Mensualidad; message: string }> {
  return request<{ data: Mensualidad; message: string }>('/mensuales', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export function listarMovimientos(filtros: {
  buscar?: string
  estado?: string
  page?: number
}): Promise<MovimientosPagina> {
  const parametros = new URLSearchParams()
  if (filtros.buscar) parametros.set('buscar', filtros.buscar)
  if (filtros.estado && filtros.estado !== 'todos') parametros.set('estado', filtros.estado)
  if (filtros.page) parametros.set('page', String(filtros.page))
  const query = parametros.toString()
  return request<MovimientosPagina>(`/movimientos${query ? `?${query}` : ''}`)
}

export function crearMovimiento(
  datos: MovimientoPayload,
): Promise<{ data: MovimientoMensual; message: string }> {
  return request<{ data: MovimientoMensual; message: string }>('/movimientos', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export function registrarSalidaMovimiento(
  idMovimiento: number,
  datos: { fechaSalida: string; horaSalida: string },
): Promise<{ data: MovimientoMensual; message: string }> {
  return request<{ data: MovimientoMensual; message: string }>(
    `/movimientos/${idMovimiento}/salida`,
    { method: 'POST', body: JSON.stringify(datos) },
  )
}

export async function subirFotoMovimiento(
  idMovimiento: number,
  imagen: File,
): Promise<{ data: MovimientoFoto }> {
  const formulario = new FormData()
  formulario.append('foto', imagen, imagen.name || 'foto.jpg')

  const cabeceras: Record<string, string> = { Accept: 'application/json' }
  const token = getToken()
  if (token) cabeceras.Authorization = `Bearer ${token}`

  let respuesta: Response
  try {
    respuesta = await fetch(`${API_URL}/movimientos/${idMovimiento}/fotos`, {
      method: 'POST',
      headers: cabeceras,
      body: formulario,
    })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor.')
  }

  const texto = await respuesta.text()
  let datos: { message?: string; data?: MovimientoFoto } = {}
  if (texto) {
    try {
      datos = JSON.parse(texto) as typeof datos
    } catch {
      datos = {}
    }
  }

  if (!respuesta.ok || !datos.data) {
    throw new ApiError(respuesta.status, datos.message ?? 'No se pudo subir la fotografía.')
  }

  return { data: datos.data }
}

export function eliminarFotoMovimiento(idFoto: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/movimiento-fotos/${idFoto}`, { method: 'DELETE' })
}

export function detectarDaniosMovimiento(
  idMovimiento: number,
  idFoto: number,
): Promise<DeteccionDaniosResponse> {
  return request<DeteccionDaniosResponse>(
    `/movimientos/${idMovimiento}/fotos/${idFoto}/detectar`,
    { method: 'POST' },
  )
}

export function actualizarIngreso(
  idIngreso: number,
  datos: {
    nombres: string
    apellidoPaterno: string
    apellidoMaterno?: string | null
    telefono?: string | null
    correo?: string | null
    fechaRegreso: string
    horaRegreso: string
    numeroVuelo?: string | null
    idFilaEstacionamiento: number
    llaves: boolean
    observacion?: string | null
  },
): Promise<{
  data: HistorialItem
  montoAnterior: number
  montoNuevo: number
  diferencia: number
  message: string
}> {
  return request(`/ingresos/${idIngreso}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export function listarHistorial(filtros: {
  buscar?: string
  estado?: string
  campo_fecha?: 'ingreso' | 'regreso'
  desde?: string
  hasta?: string
  page?: number
  per_page?: number
}): Promise<Paginated<HistorialItem>> {
  const parametros = new URLSearchParams()
  if (filtros.buscar) parametros.set('buscar', filtros.buscar)
  if (filtros.estado && filtros.estado !== 'todos') parametros.set('estado', filtros.estado)
  if (filtros.campo_fecha) parametros.set('campo_fecha', filtros.campo_fecha)
  if (filtros.desde) parametros.set('desde', filtros.desde)
  if (filtros.hasta) parametros.set('hasta', filtros.hasta)
  if (filtros.page) parametros.set('page', String(filtros.page))
  if (filtros.per_page) parametros.set('per_page', String(filtros.per_page))

  const query = parametros.toString()
  return request<Paginated<HistorialItem>>(`/historial${query ? `?${query}` : ''}`)
}

export function estimarIngreso(datos: {
  idModelo: number
  idTipoServicioLavado?: number
  muySucio: boolean
  accesorios: Array<{ idServicioExtra: number; cantidad: number }>
  fechaInicio: string
  horaInicio: string
  fechaRegreso?: string
  horaRegreso?: string
}): Promise<{
  minutos: number
  dias: number
  precioServicio: number
  accesorios: number
  monto: number
  tipoVehiculo?: string | null
  categoriaServicio?: string | null
  idTipoServicioLavado?: number
  servicioLavado?: string
  precioNormal?: number
  precioMuySucio?: number | null
  origenTarifa?: string
}> {
  return request('/ingresos/estimar', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export function crearIngreso(datos: IngresoPayload): Promise<{ data: IngresoResumen }> {
  return request<{ data: IngresoResumen }>('/ingresos', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export function previsualizarCobro(
  id: number,
  fechaRegreso: string,
  horaRegreso: string,
): Promise<PreviewCobro> {
  return request<PreviewCobro>(
    `/ingresos/${id}/preview${queryString({ fechaRegreso, horaRegreso })}`,
  )
}

export function cobrarIngreso(
  id: number,
  datos: CobroPayload,
): Promise<{ message: string; data: IngresoResumen; pago: { monto: number; vuelto: number | null; metodo: string } }> {
  return request(`/ingresos/${id}/cobrar`, {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export async function subirFotoInspeccion(
  idIngreso: number,
  imagen: File,
): Promise<{ data: FotoInspeccion }> {
  const formulario = new FormData()
  formulario.append('imagen', imagen, imagen.name || 'foto.jpg')

  const cabeceras: Record<string, string> = { Accept: 'application/json' }
  const token = getToken()
  if (token) cabeceras.Authorization = `Bearer ${token}`

  let respuesta: Response
  try {
    respuesta = await fetch(`${API_URL}/ingresos/${idIngreso}/fotos`, {
      method: 'POST',
      headers: cabeceras,
      body: formulario,
    })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor.')
  }

  const texto = await respuesta.text()
  let datos: { message?: string; data?: FotoInspeccion } = {}
  if (texto) {
    try {
      datos = JSON.parse(texto) as typeof datos
    } catch {
      datos = {}
    }
  }

  if (!respuesta.ok || !datos.data) {
    throw new ApiError(respuesta.status, datos.message ?? 'No se pudo subir la fotografía.')
  }

  return { data: datos.data }
}

export function eliminarFotoInspeccion(idFoto: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/inspeccion-fotos/${idFoto}`, { method: 'DELETE' })
}

export function detectarDanios(idFoto: number): Promise<DeteccionDaniosResponse> {
  return request<DeteccionDaniosResponse>(`/inspeccion-fotos/${idFoto}/detectar`, {
    method: 'POST',
  })
}

export function obtenerResumenJefatura(): Promise<JefaturaResumen> {
  return request<JefaturaResumen>('/jefatura/resumen')
}

export function obtenerOcupacionCursor(): Promise<{ data: OcupacionCursor[]; origen: string }> {
  return request<{ data: OcupacionCursor[]; origen: string }>('/jefatura/ocupacion')
}

export function listarIncidencias(): Promise<{ data: Incidencia[]; origen: string }> {
  return request<{ data: Incidencia[]; origen: string }>('/incidencias')
}

function incidenciaFormData(datos: IncidenciaPayload, esActualizacion = false): FormData {
  const formulario = new FormData()
  if (esActualizacion) formulario.append('_method', 'PUT')
  formulario.append('tipo', datos.tipo)
  formulario.append('gravedad', datos.gravedad)
  formulario.append('estado', datos.estado)
  formulario.append('patente', datos.patente ?? '')
  formulario.append('fila', datos.fila ?? '')
  formulario.append('fechaEvento', datos.fechaEvento)
  formulario.append('descripcion', datos.descripcion)

  for (const foto of datos.fotos ?? []) {
    formulario.append('fotos[]', foto, foto.name || 'foto.jpg')
  }

  for (const ruta of datos.fotosEliminar ?? []) {
    formulario.append('fotosEliminar[]', ruta)
  }

  return formulario
}

export function crearIncidencia(datos: IncidenciaPayload): Promise<{ data: Incidencia; message: string }> {
  return request<{ data: Incidencia; message: string }>('/incidencias', {
    method: 'POST',
    body: incidenciaFormData(datos),
  })
}

export function actualizarIncidencia(
  id: string,
  datos: IncidenciaPayload,
): Promise<{ data: Incidencia; message: string }> {
  return request<{ data: Incidencia; message: string }>(`/incidencias/${id}`, {
    method: 'POST',
    body: incidenciaFormData(datos, true),
  })
}

export function eliminarIncidencia(id: string): Promise<{ message: string }> {
  return request<{ message: string }>(`/incidencias/${id}`, { method: 'DELETE' })
}

export function eliminarUsuario(id: number, forzar = false): Promise<{ message: string }> {
  return request<{ message: string }>(`/usuarios/${id}${forzar ? '?force=1' : ''}`, {
    method: 'DELETE',
  })
}
