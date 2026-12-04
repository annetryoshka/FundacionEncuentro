import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validarEnv } from './env.validation.js';

const base = {
  DATABASE_URL: 'postgres://qa',
  SUPABASE_URL: 'https://qa.invalid',
  SUPABASE_ANON_KEY: 'ficticia',
  SUPABASE_SERVICE_ROLE_KEY: 'ficticia',
};

describe('validarEnv · EXPORTACIONES_DIR', () => {
  it('sin valor usa una carpeta absoluta dentro del backend', () => {
    const { EXPORTACIONES_DIR } = validarEnv(base);
    expect(isAbsolute(EXPORTACIONES_DIR)).toBe(true);
    expect(EXPORTACIONES_DIR.endsWith(join('almacenamiento', 'exportaciones'))).toBe(true);
  });

  it('respeta una ruta absoluta configurada', () => {
    const ruta = join(process.cwd(), 'otra-carpeta');
    expect(validarEnv({ ...base, EXPORTACIONES_DIR: ` ${ruta} ` }).EXPORTACIONES_DIR).toBe(ruta);
  });

  it('rechaza una ruta relativa al arrancar', () => {
    expect(() => validarEnv({ ...base, EXPORTACIONES_DIR: 'exportaciones' })).toThrow(
      'EXPORTACIONES_DIR debe ser una ruta absoluta.',
    );
  });
});

describe('validarEnv · DATABASE_SSL_CA', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fe229-'));
  const certificado = join(dir, 'ca.crt');
  const otro = join(dir, 'otro.txt');
  writeFileSync(certificado, '-----BEGIN CERTIFICATE-----\nficticio\n-----END CERTIFICATE-----\n');
  writeFileSync(otro, 'no es un certificado');

  it('es opcional', () => {
    expect(validarEnv(base).DATABASE_SSL_CA).toBeUndefined();
    expect(validarEnv({ ...base, DATABASE_SSL_CA: '  ' }).DATABASE_SSL_CA).toBeUndefined();
  });

  it('acepta una ruta absoluta a un certificado PEM', () => {
    expect(validarEnv({ ...base, DATABASE_SSL_CA: certificado }).DATABASE_SSL_CA).toBe(certificado);
  });

  it('rechaza ruta relativa, archivo inexistente o sin certificado', () => {
    expect(() => validarEnv({ ...base, DATABASE_SSL_CA: 'ca.crt' })).toThrow('ruta absoluta');
    expect(() => validarEnv({ ...base, DATABASE_SSL_CA: join(dir, 'falta.crt') })).toThrow('No se pudo leer');
    expect(() => validarEnv({ ...base, DATABASE_SSL_CA: otro })).toThrow('certificado PEM');
  });
});
