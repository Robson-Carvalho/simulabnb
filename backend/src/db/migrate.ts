import fs from 'node:fs';
import path from 'node:path';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { closeDatabasePool, getDb, isDatabaseConfigured } from '../config/database';

function resolveMigrationsFolder(): string {
  const candidates = [
    path.resolve(__dirname, '../../drizzle'),
    path.resolve(process.cwd(), 'drizzle'),
    path.resolve(process.cwd(), 'backend/drizzle')
  ];

  for (const folder of candidates) {
    if (fs.existsSync(path.join(folder, 'meta', '_journal.json'))) {
      return folder;
    }
  }

  throw new Error(
    `Pasta de migrations do Drizzle nao encontrada. Caminhos verificados: ${candidates.join(', ')}`
  );
}

export async function runMigrations(): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    console.warn(
      '[Drizzle] DATABASE_URL nao configurado; migrations automaticas ignoradas.'
    );
    return false;
  }

  const migrationsFolder = resolveMigrationsFolder();
  console.log(`[Drizzle] Aplicando migrations pendentes de ${migrationsFolder}...`);
  await migrate(getDb(), { migrationsFolder });
  console.log('[Drizzle] Migrations aplicadas com sucesso.');
  return true;
}

if (require.main === module) {
  runMigrations()
    .then(async () => {
      await closeDatabasePool();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error('[Drizzle] Falha ao executar migrations:', error);
      await closeDatabasePool();
      process.exit(1);
    });
}
