import type { ConnectionOptions } from 'node:tls';

const PARAMETROS_SSL = ['sslmode', 'sslrootcert', 'sslcert', 'sslkey', 'uselibpqcompat'];
const HOSTS_LOCALES = new Set(['localhost', '127.0.0.1', '[::1]']);

export type ModoSsl = 'desactivado' | 'verificado' | 'sin-verificar';

export interface ConexionBase {
  connectionString: string;
  ssl: false | ConnectionOptions;
  modo: ModoSsl;
  local: boolean;
}

/**
 * Decide el TLS de la conexión. Con certificado de la autoridad (DATABASE_SSL_CA) se valida
 * la cadena y el nombre del servidor; sin él se cifra sin validar, como antes.
 * Los parámetros ssl* de la URL se quitan para que no reemplacen esta configuración.
 */
export function configurarConexion(url: string, certificadoCa?: string): ConexionBase {
  const u = new URL(url);
  const sslmode = u.searchParams.get('sslmode');
  for (const p of PARAMETROS_SSL) u.searchParams.delete(p);
  const connectionString = u.toString();
  const local = HOSTS_LOCALES.has(u.hostname);

  if (sslmode === 'disable' || (local && !certificadoCa)) {
    return { connectionString, ssl: false, modo: 'desactivado', local };
  }
  if (certificadoCa) {
    return { connectionString, ssl: { ca: certificadoCa, rejectUnauthorized: true }, modo: 'verificado', local };
  }
  return { connectionString, ssl: { rejectUnauthorized: false }, modo: 'sin-verificar', local };
}
