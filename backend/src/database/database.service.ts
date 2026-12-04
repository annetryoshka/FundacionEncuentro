import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFileSync } from 'node:fs';
import pg from 'pg';
import type { PoolClient, QueryResult, QueryResultRow } from 'pg';
import { configurarConexion } from './conexion.js';

const { Pool } = pg;

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly pool: InstanceType<typeof Pool>;

  constructor(config: ConfigService) {
    const url = config.getOrThrow<string>('DATABASE_URL');
    const rutaCa = config.get?.<string>('DATABASE_SSL_CA');
    const { connectionString, ssl, modo, local } = configurarConexion(
      url,
      rutaCa ? readFileSync(rutaCa, 'utf8') : undefined,
    );
    if (modo === 'sin-verificar') {
      this.logger.warn(
        'La conexión a la base está cifrada pero no valida el certificado del servidor. Configura DATABASE_SSL_CA.',
      );
    } else if (modo === 'desactivado' && !local) {
      this.logger.warn('La conexión a una base remota no está cifrada (sslmode=disable).');
    }

    this.pool = new Pool({ connectionString, ssl, max: 10 });

    this.pool.on('error', (err) => {
      this.logger.error(`Error inesperado en el pool de la base: ${err.message}`);
    });
  }

  /** Consulta simple */
  query<T extends QueryResultRow = any>(
    texto: string,
    params?: unknown[],
  ): Promise<QueryResult<T>> {
    return this.pool.query<T>(texto, params);
  }

  async transaction<T>(
  usuarioId: string | null,
  fn: (client: PoolClient) => Promise<T>,
  opciones: { aislamiento?: 'repeatable read' } = {},
): Promise<T> {
  const client = await this.pool.connect();

  try {
    await client.query(
      opciones.aislamiento === 'repeatable read'
        ? 'BEGIN ISOLATION LEVEL REPEATABLE READ'
        : 'BEGIN',
    );

    await client.query(
      `select set_config('app.usuario_id', $1, true)`,
      [usuarioId ?? ''],
    );

    const resultado = await fn(client);
    await client.query('COMMIT');
    return resultado;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

  async onModuleDestroy() {
    await this.pool.end();
  }
}
