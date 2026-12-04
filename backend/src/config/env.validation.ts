import { readFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';

const REQUERIDAS = [
  'DATABASE_URL',
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
];

/** Valida el .env al arrancar*/
export function validarEnv(config: Record<string, unknown>) {
  const faltan = REQUERIDAS.filter((k) => !String(config[k] ?? '').trim());
  if (faltan.length > 0) {
    throw new Error(`Faltan variables en el archivo .env: ${faltan.join(', ')}`);
  }

  if (String(config.DATABASE_URL).includes('[YOUR-PASSWORD]')) {
    throw new Error(
      'DATABASE_URL todavía tiene [YOUR-PASSWORD]. Reemplázalo (con los corchetes) por la contraseña de tu base de datos.',
    );
  }

  const exportaciones = String(config.EXPORTACIONES_DIR ?? '').trim();
  if (exportaciones && !isAbsolute(exportaciones)) {
    throw new Error('EXPORTACIONES_DIR debe ser una ruta absoluta.');
  }

  const certificadoCa = String(config.DATABASE_SSL_CA ?? '').trim();
  if (certificadoCa) validarCertificadoCa(certificadoCa);

  return {
    ...config,
    DATABASE_SSL_CA: certificadoCa || undefined,
    PORT: Number(config.PORT ?? 3000),
    FRONTEND_URL: String(config.FRONTEND_URL ?? 'http://localhost:5173'),
    EXPORTACIONES_DIR: exportaciones || resolve('almacenamiento', 'exportaciones'),
  };
}

function validarCertificadoCa(ruta: string) {
  if (!isAbsolute(ruta)) throw new Error('DATABASE_SSL_CA debe ser una ruta absoluta.');
  let contenido: string;
  try {
    contenido = readFileSync(ruta, 'utf8');
  } catch {
    throw new Error(`No se pudo leer DATABASE_SSL_CA (${ruta}).`);
  }
  if (!contenido.includes('-----BEGIN CERTIFICATE-----')) {
    throw new Error('DATABASE_SSL_CA no contiene un certificado PEM.');
  }
}
