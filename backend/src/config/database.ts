import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../db/schema';
import { env } from './env';

export type AppDatabase = NodePgDatabase<typeof schema>;

let pool: Pool | null = null;
let dbInstance: AppDatabase | null = null;

function shouldUseSsl(connectionString: string): boolean {
  if (connectionString.includes('sslmode=disable')) {
    return false;
  }
  return (
    connectionString.includes('sslmode=require') ||
    connectionString.includes('sslmode=verify') ||
    connectionString.includes('ssl=true')
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(
    env.DATABASE_URL &&
      !env.DATABASE_URL.includes('usuario:senha@host-externo')
  );
}

export function getPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new Error('DATABASE_URL nao configurado para o PostgreSQL externo.');
  }

  if (!pool) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: shouldUseSsl(env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined
    });

    pool.on('error', (error) => {
      console.error('[PostgreSQL] Erro inesperado no pool de conexoes:', error.message);
    });
  }

  return pool;
}

export function getDb(): AppDatabase {
  if (!dbInstance) {
    dbInstance = drizzle(getPool(), { schema });
  }
  return dbInstance;
}

export async function checkDatabaseHealth(): Promise<'connected' | 'disconnected' | 'unconfigured'> {
  if (!isDatabaseConfigured()) {
    return 'unconfigured';
  }

  try {
    await getPool().query('SELECT 1');
    return 'connected';
  } catch {
    return 'disconnected';
  }
}

export async function closeDatabasePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    dbInstance = null;
  }
}
