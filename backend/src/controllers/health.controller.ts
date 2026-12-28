import type { Request, Response } from 'express';
import { checkDatabaseHealth } from '../config/database';
import { env } from '../config/env';

export async function getHealth(_req: Request, res: Response): Promise<void> {
  const database = await checkDatabaseHealth();

  res.status(200).json({
    status: 'ok',
    service: 'simulabnb-backend',
    environment: env.NODE_ENV,
    database,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
}
