import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import type { Server } from 'node:http';
import { closeDatabasePool, isDatabaseConfigured } from './config/database';
import { env } from './config/env';
import { runMigrations } from './db/migrate';
import { seedInitialDataIfEmpty } from './db/seed';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import apiRoutes from './routes';

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigins.length > 0 ? env.corsOrigins : true,
    credentials: true
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

let server: Server | null = null;

async function bootstrap(): Promise<void> {
  if (env.RUN_MIGRATIONS_ON_STARTUP && isDatabaseConfigured()) {
    await runMigrations();
    await seedInitialDataIfEmpty();
  }

  server = app.listen(env.PORT, () => {
    console.log(
      `[SimulaBNB Backend] Servidor ativo na porta ${env.PORT} (${env.NODE_ENV}) — Health: /api/health`
    );
  });
}

async function gracefulShutdown(signal: string): Promise<void> {
  console.log(`[SimulaBNB Backend] Recebido ${signal}. Encerrando com seguranca...`);
  if (server) {
    server.close(async () => {
      await closeDatabasePool();
      process.exit(0);
    });
  } else {
    await closeDatabasePool();
    process.exit(0);
  }
}

process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => void gracefulShutdown('SIGINT'));

bootstrap().catch(async (error) => {
  console.error('[SimulaBNB Backend] Falha critica na inicializacao:', error);
  await closeDatabasePool();
  process.exit(1);
});
