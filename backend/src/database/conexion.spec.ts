import { describe, expect, it } from 'vitest';
import { configurarConexion } from './conexion.js';

const CA = '-----BEGIN CERTIFICATE-----\nficticio\n-----END CERTIFICATE-----\n';
const REMOTA = 'postgres://app:clave@db.ejemplo.invalid:5432/postgres';

describe('configurarConexion', () => {
  it('base remota sin certificado: cifra sin validar (comportamiento anterior)', () => {
    const r = configurarConexion(REMOTA);
    expect(r.modo).toBe('sin-verificar');
    expect(r.ssl).toEqual({ rejectUnauthorized: false });
  });

  it('base remota con certificado: valida cadena y nombre del servidor', () => {
    const r = configurarConexion(REMOTA, CA);
    expect(r.modo).toBe('verificado');
    expect(r.ssl).toEqual({ ca: CA, rejectUnauthorized: true });
  });

  it.each(['localhost', '127.0.0.1', '[::1]'])('base local %s: sin TLS', (host) => {
    const r = configurarConexion(`postgres://postgres:clave@${host}:5432/qa`);
    expect(r).toMatchObject({ ssl: false, modo: 'desactivado', local: true });
  });

  it('base local con certificado: valida igualmente', () => {
    expect(configurarConexion('postgres://p:c@localhost:5432/qa', CA).modo).toBe('verificado');
  });

  it('sslmode=disable desactiva TLS aunque la base sea remota', () => {
    expect(configurarConexion(`${REMOTA}?sslmode=disable`)).toMatchObject({ ssl: false, local: false });
  });

  it('quita los parámetros ssl de la URL y conserva los demás', () => {
    const r = configurarConexion(`${REMOTA}?sslmode=require&sslrootcert=/x.crt&application_name=api`, CA);
    const u = new URL(r.connectionString);
    expect([...u.searchParams.keys()]).toEqual(['application_name']);
    expect(u.password).toBe('clave');
    expect(r.modo).toBe('verificado');
  });

  it('no altera una URL sin parámetros', () => {
    expect(configurarConexion(REMOTA).connectionString).toBe(REMOTA);
  });
});
