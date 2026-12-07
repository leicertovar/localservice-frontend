import api from '@/lib/api'

export type EstadoVerificacion = 'revision_manual' | 'pendiente' | 'rechazado' | 'verificado'
export type Gravedad = 'baja' | 'media' | 'alta'

export interface MotivoVerificacion {
  codigo: string
  descripcion: string
  gravedad: Gravedad
}

export interface LecturaIdentidad {
  nombre: string | null
  numero: string | null
}

export interface CasoVerificacion {
  id: number
  usuario: { id: string; nombre: string; email: string; telefono: string | null; esta_aprobado: boolean }
  categoria: string | null
  registrado_en: string | null
  estado: EstadoVerificacion
  decision: 'admin' | 'automatica' | null
  decidido_en: string | null
  nota: string | null
  autoriza_ia: boolean
  puntuacion_ia: number | null
  recomendacion_ia: EstadoVerificacion | null
  motivos: MotivoVerificacion[]
  modelo_ia: string | null
  evaluado_ia_en: string | null
  intentos_ia: number
  /** Error técnico de la última evaluación fallida y la causa probable. */
  error_ia: string | null
  error_ayuda: string | null
  porcentaje_coincidencia: number | null
  comparacion: {
    registro: LecturaIdentidad
    telefono: (LecturaIdentidad & { fuente: 'pdf417' | 'mrz' | null }) | null
    ia: (LecturaIdentidad & { tipo: string | null }) | null
  }
  documentos: { cedula_frente: string | null; cedula_reverso: string | null; rut: string | null; diploma: string | null }
}

export interface Acuerdo {
  total: number
  porcentaje: number | null
  aprobados: { total: number; porcentaje: number | null }
  rechazados: { total: number; porcentaje: number | null }
}

export interface RespuestaVerificaciones {
  estado: EstadoVerificacion
  modo: 'apagado' | 'sombra' | 'automatico'
  conteos: Record<EstadoVerificacion, number>
  acuerdo: Acuerdo
  verificaciones: CasoVerificacion[]
}

/** Administrador: casos de verificación por estado (revisión manual por defecto). */
export const listarVerificaciones = async (estado: EstadoVerificacion): Promise<RespuestaVerificaciones> => {
  const { data } = await api.get<RespuestaVerificaciones>('/auth/admin/verificaciones', { params: { estado } })
  return data
}

/** Administrador: la IA vuelve a evaluar los documentos (en segundo plano). */
export const reevaluarVerificacion = async (id: number): Promise<string> => {
  const { data } = await api.post<{ mensaje: string }>(`/auth/admin/verificaciones/${id}/reevaluar`)
  return data.mensaje
}
