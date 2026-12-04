import { createContext, useContext } from 'react'
import type { RespuestaSesion, Rol, UsuarioSesion } from './tipos'

export interface EstadoSesion {
  usuario: UsuarioSesion | null
  /** true mientras se intenta recuperar la sesión al abrir o recargar la app. */
  recuperando: boolean
  /** Motivo por el que se cerró la sesión sin que la persona lo pidiera (se muestra en el login). */
  avisoSalida: string | null
  guardarSesion: (respuesta: RespuestaSesion) => void
  /** Limpia inmediatamente el estado local y después intenta revocar en el backend. */
  cerrarSesion: () => Promise<void>
  tieneRol: (...roles: Rol[]) => boolean
  /**
   * A dónde ir después de iniciar sesión (FE-230). Vuelve a `desde` solo si es una ruta interna
   * y si quien entra es la misma persona cuya sesión se cerró; si no, a /inicio.
   */
  destinoTrasLogin: (usuarioId: string, desde: string | undefined) => string
}

export const ContextoSesion = createContext<EstadoSesion | null>(null)

export function useSesion(): EstadoSesion {
  const contexto = useContext(ContextoSesion)
  if (!contexto) throw new Error('useSesion debe usarse dentro de <ProveedorSesion>')
  return contexto
}
