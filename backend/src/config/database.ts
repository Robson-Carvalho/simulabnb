import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { env } from './env';

let pool: Pool | null = null;

function shouldUseSsl(connectionString: string): boolean {
  return (
    connectionString.includes('sslmode=require') ||
    connectionString.includes('sslmode=verify') ||
    env.NODE_ENV === 'production'
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(
    env.DATABASE_URL &&
      !env.DATABASE_URL.includes('usuario:senha@host-externo')
  );
}

export function getPool(): Pool | null {
  if (!isDatabaseConfigured()) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: shouldUseSsl(env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined
    });

    pool.on('error', (error) => {
      console.error('[PostgreSQL] Erro inesperado no pool de conexoes:', error.message);
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const activePool = getPool();
  if (!activePool) {
    throw new Error('DATABASE_URL nao configurado para o PostgreSQL externo.');
  }
  return activePool.query<T>(text, params);
}

export async function checkDatabaseHealth(): Promise<'connected' | 'disconnected' | 'unconfigured'> {
  const activePool = getPool();
  if (!activePool) {
    return 'unconfigured';
  }

  try {
    await activePool.query('SELECT 1');
    return 'connected';
  } catch {
    return 'disconnected';
  }
}

export async function closeDatabasePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
