export interface Usuario {
  idUsuario: number
  idRol: number
  nivelAcceso?: number
  rol: string | null
  rut: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno: string | null
  correo: string
  estado: number
  ultimoAcceso?: string | null
  creadoEn?: string | null
  intentosFallidos?: number
  bloqueado?: number
  bloqueadoEn?: string | null
}

export interface Rol {
  idRol: number
  rol: string
  descripcion?: string | null
  nivelAcceso?: number
  usuarios?: number
  sistema?: boolean
}

export interface RolPayload {
  rol: string
  descripcion?: string | null
  nivelAcceso: number
}

export interface TarifaEstadia {
  idTarifaEstadia: number
  desdeDia: number
  hastaDia: number
  precio: number
  porDia: boolean
}

export interface TarifaCategoriaConfig {
  idCategoriaServicio: number
  categoria: string
  precioNormal: number
  precioMuySucio: number | null
}

export interface ServicioLavadoConfig {
  idTipoServicioLavado: number
  codigo: string
  nombre: string
}

export interface TarifaLavadoConfig {
  idTarifaServicioLavado: number
  idCategoriaServicio: number
  idTipoServicioLavado: number
  precioNormal: number
  precioMuySucio: number | null
}

export interface ExtraConfig {
  idServicioExtra: number
  servicioExtra: string
  valor: number
}

export interface VueloEnVivo {
  encontrado: boolean
  numero: string
  callsign?: string
  aerolinea?: string
  estado?: 'en_vuelo' | 'aproximandose' | 'aterrizo'
  latitud?: number | null
  longitud?: number | null
  altitud?: number | null
  velocidadKmh?: number
  rumbo?: number | null
  distanciaKm?: number | null
  etaMinutos?: number | null
  enTierra?: boolean
  actualizadoEn: string
  mensaje?: string
  candidatos?: string[]
}

export interface ConfiguracionData {
  tarifasEstadia: TarifaEstadia[]
  categorias: TarifaCategoriaConfig[]
  serviciosLavado: ServicioLavadoConfig[]
  tarifasLavado: TarifaLavadoConfig[]
  extras: ExtraConfig[]
  mensualidad: number
}

export interface LoginResponse {
  token: string
  token_type: string
  usuario: Usuario
}

export interface PerfilResponse {
  usuario: Usuario
}

export interface Paginated<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface PerfilPayload {
  nombres: string
  apellidoPaterno: string
  apellidoMaterno?: string | null
}

export interface Fila {
  idFila: number
  fila: string
  capacidadTotal: number
  estado: number
  ocupadas: number
  libres: number
}

export interface ModeloCatalogo {
  idModelo: number
  modelo: string
  idTipoVehiculo: number | null
  tipoVehiculo: string | null
  idCategoriaServicio: number | null
  categoria: string | null
  precioNormal: number
  precioMuySucio: number | null
}

export interface MarcaCatalogo {
  idMarca: number
  marca: string
  modelos: ModeloCatalogo[]
}

export interface CategoriaServicio {
  idCategoriaServicio: number
  categoria: string
  precioNormal: number
  precioMuySucio: number | null
}

export interface ServicioCatalogo {
  idServicioExtra: number
  servicioExtra: string
  valor: number | string
}

export interface TipoServicioLavadoCatalogo {
  idTipoServicioLavado: number
  codigo: string
  nombre: string
  descripcion: string | null
}

export interface TarifaServicioLavadoCatalogo {
  idCategoriaServicio: number
  idTipoServicioLavado: number
  precioNormal: number
  precioMuySucio: number | null
}

export interface TipoVehiculoCatalogo {
  idTipoVehiculo: number
  tipoVehiculo: string
  idCategoriaServicio: number | null
}

export interface Catalogos {
  marcas: MarcaCatalogo[]
  categorias: CategoriaServicio[]
  serviciosLavado: TipoServicioLavadoCatalogo[]
  tarifasLavado: TarifaServicioLavadoCatalogo[]
  servicios: ServicioCatalogo[]
  tipos: TipoVehiculoCatalogo[]
}

export interface FotoInspeccion {
  idFoto: number
  url: string
}

export interface DeteccionDanio {
  clase: string
  claseEs: string
  confianza: number
  bbox: [number, number, number, number]
  corregido?: boolean
  descartado?: boolean
  manual?: boolean
}

export interface DeteccionDaniosResponse {
  idFoto: number
  modelo: string
  archivo?: string
  ancho: number
  alto: number
  detecciones: DeteccionDanio[]
  ms?: number
  nota?: string
}

export interface CorreccionDanioEntrada {
  accion: 'correcto' | 'falso_positivo' | 'otro_tipo'
  claseOriginal?: string | null
  claseCorregida?: string | null
  parte?: string | null
  bbox?: [number, number, number, number] | null
  confianza?: number | null
  nota?: string | null
}

export interface NoDetectadoEntrada {
  clase: string
  parte?: string | null
  nota?: string | null
  bbox?: [number, number, number, number] | null
}

export interface CorreccionesDanioPayload {
  correcciones?: CorreccionDanioEntrada[]
  noDetectados?: NoDetectadoEntrada[]
  modelo?: string
}

export interface IngresoResumen {
  idIngreso: number
  estado: string
  fechaInicio: string
  horaInicio: string
  fechaRegreso: string | null
  horaRegreso: string | null
  numeroVuelo: string | null
  llaves: number
  fila: string | null
  idFila?: number
  observacion?: string | null
  cliente: {
    idCliente: number
    rut: string
    nombre: string
    nombres?: string
    apellidoPaterno?: string
    apellidoMaterno?: string | null
    telefono?: string | null
    correo?: string | null
  }
  retiraOtraPersona?: boolean
  personaRetira?: {
    rut: string | null
    nombre: string
    nombres: string | null
    apellidoPaterno: string | null
    apellidoMaterno: string | null
    telefono: string | null
  } | null
  vehiculo: { idVehiculo: number; patente: string; marca: string | null; modelo: string | null; tipo: string | null }
  servicio: string | null
  categoriaServicio?: string | null
  idTipoServicioLavado?: number | null
  servicioLavado?: string | null
  muySucio?: boolean
  precioServicio?: number
  accesorios?: Array<{
    idServicioExtra: number
    nombre: string | null
    cantidad: number
    precioUnitario: number
    subtotal: number
  }>
  accesoriosTotal?: number
  dias: number
  montoProyectado: number
  inspeccionFotos?: FotoInspeccion[]
}

export interface HistorialItem extends IngresoResumen {
  montoTotal: number | null
  servicios: string[]
  fotosCount: number
}

export interface Mensualidad {
  idSuscripcion: number
  idCliente: number
  idVehiculo: number
  fechaInicio: string
  fechaFin: string
  monto: number
  estado: 'activa' | 'vencida' | 'cancelada'
  diasRestantes: number
  creadoEn: string | null
  cliente: {
    idCliente: number
    rut: string
    nombres: string
    apellidoPaterno: string
    apellidoMaterno: string | null
    nombre: string
    telefono: string | null
    correo: string | null
  }
  vehiculo: {
    idVehiculo: number
    patente: string
    marca: string | null
    modelo: string | null
    tipo: string | null
  }
}

export interface MensualidadesPagina extends Paginated<Mensualidad> {
  resumen: {
    activas: number
    vencidas: number
    ingresoMensual: number
    montoMensual: number
  }
}

export interface MovimientoFoto {
  idFoto: number
  url: string
  momento: 'ingreso' | 'salida'
  modelo?: string | null
  ancho?: number | null
  alto?: number | null
  ms?: number | null
  detecciones?: DeteccionDanio[]
}

export interface MovimientoMensual {
  idMovimiento: number
  fechaIngreso: string
  horaIngreso: string
  fechaSalida: string | null
  horaSalida: string | null
  estado: 'dentro' | 'fuera'
  creadoEn: string | null
  suscripcion: {
    idSuscripcion: number
    fechaInicio: string | null
    fechaFin: string | null
  }
  cliente: {
    idCliente: number
    rut: string | null
    nombre: string
    telefono: string | null
  }
  vehiculo: {
    idVehiculo: number
    patente: string | null
    marca: string | null
    modelo: string | null
  }
  fotos: MovimientoFoto[]
}

export interface MovimientosPagina extends Paginated<MovimientoMensual> {
  resumen: {
    dentro: number
    fuera: number
  }
}

export interface MovimientoPayload {
  idSuscripcion: number
  fechaIngreso: string
  horaIngreso: string
}

export interface MensualidadPayload {
  rut: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno?: string | null
  telefono?: string | null
  correo?: string | null
  patente: string
  idModelo: number
  fechaInicio: string
}

export interface IngresoPayload {
  rut: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno?: string | null
  telefono?: string | null
  correo?: string | null
  retiraOtraPersona?: boolean
  retiraRut?: string | null
  retiraNombres?: string | null
  retiraApellidoPaterno?: string | null
  retiraApellidoMaterno?: string | null
  retiraTelefono?: string | null
  patente: string
  idModelo: number
  idFila: number
  idTipoServicioLavado?: number | null
  muySucio?: boolean
  accesorios?: Array<{ idServicioExtra: number; cantidad: number }>
  idServicioExtra?: number | null
  fechaInicio: string
  horaInicio: string
  fechaRegreso?: string | null
  horaRegreso?: string | null
  numeroVuelo?: string | null
  llaves: number
  observacion?: string | null
}

export interface PreviewCobro {
  minutos: number
  dias: number
  monto: number
}

export interface CobroPayload {
  fechaRegreso: string
  horaRegreso: string
  metodo: 'debito' | 'credito' | 'transferencia'
  referencia?: string | null
}

export interface VueloResumen {
  idIngreso: number
  patente: string | null
  cliente: string
  fila: string | null
  numeroVuelo: string | null
  fechaRegreso: string | null
  horaRegreso: string | null
  estado: string
  minutos: number | null
}

export interface JefaturaResumen {
  kpis: {
    activos: number
    capacidad: number
    ocupadas: number
    libres: number
    ocupacionPorcentaje: number
    recaudacionHoy: number
    recaudacionMes: number
    ingresosHoy: number
    llegadasProximas: number
  }
  filas: Fila[]
  estadias: IngresoResumen[]
  vuelos: VueloResumen[]
  recaudacion: {
    hoy: number
    mes: number
    porMetodo: Array<{ metodo: string; total: number }>
  }
}

export interface OcupacionCursor {
  idFila: number
  fila: string
  capacidad: number
  ocupadas: number
  libres: number
}

export type TipoIncidencia = 'danio' | 'limpieza' | 'seguridad' | 'vehiculo' | 'otro'
export type GravedadIncidencia = 'baja' | 'media' | 'alta'
export type EstadoIncidencia = 'abierta' | 'en_revision' | 'resuelta'

export interface Incidencia {
  id: string
  tipo: TipoIncidencia
  gravedad: GravedadIncidencia
  estado: EstadoIncidencia
  patente: string | null
  fila: string | null
  fechaEvento: string
  descripcion: string
  reportadoPor: { idUsuario: number; nombre: string }
  creadoEn: string | null
  actualizadoEn: string | null
}

export interface IncidenciaPayload {
  tipo: TipoIncidencia
  gravedad: GravedadIncidencia
  estado: EstadoIncidencia
  patente?: string | null
  fila?: string | null
  fechaEvento: string
  descripcion: string
}

export interface UsuarioPayload {
  idRol: number
  rut: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno?: string | null
  correo: string
  contrasena?: string
}

export const ROLES = {
  ADMINISTRADOR: 1,
  RECEPCIONISTA: 2,
  JEFATURA: 3,
} as const
