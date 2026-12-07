import api from '@/lib/api'

export type DocumentoLegalId = 'terminos' | 'privacidad'

export type BloqueLegal =
  | { tipo: 'parrafo'; texto: string }
  | { tipo: 'lista'; items: { texto: string; subitems: string[] }[] }

export interface DocumentoLegal {
  documento: DocumentoLegalId
  titulo: string
  version: string
  vigente_desde: string
  introduccion: BloqueLegal[]
  secciones: { titulo: string; bloques: BloqueLegal[] }[]
}

export const NOMBRES_LEGALES: Record<DocumentoLegalId, string> = {
  terminos: 'Términos y Condiciones',
  privacidad: 'Política de Tratamiento de Datos',
}

/** Ancla de una sección ("3. Datos..." → seccion-3). */
export const idSeccion = (titulo: string) => `seccion-${titulo.match(/^\d+/)?.[0] ?? titulo.length}`

/** Documento vigente (público). */
export const obtenerDocumentoLegal = async (documento: DocumentoLegalId): Promise<DocumentoLegal> => {
  const { data } = await api.get<DocumentoLegal>(`/legal/${documento}`)
  return data
}

/** Acepta la versión vigente; devuelve lo que siga pendiente. */
export const aceptarDocumentosLegales = async (documentos: DocumentoLegalId[]): Promise<DocumentoLegalId[]> => {
  const { data } = await api.post<{ legal_pendiente: DocumentoLegalId[] }>('/legal/aceptar', { documentos })
  return data.legal_pendiente
}
