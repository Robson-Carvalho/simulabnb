import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { closeDatabasePool } from './config/database';
import { env } from './config/env';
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

const server = app.listen(env.PORT, () => {
  console.log(
    `[SimulaBNB Backend] Servidor ativo na porta ${env.PORT} (${env.NODE_ENV}) — Health: /api/health`
  );
});

async function gracefulShutdown(signal: string): Promise<void> {
  console.log(`[SimulaBNB Backend] Recebido ${signal}. Encerrando com seguranca...`);
  server.close(async () => {
    await closeDatabasePool();
    process.exit(0);
  });
}

process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => void gracefulShutdown('SIGINT'));
