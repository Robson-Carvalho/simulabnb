import type { Request, Response } from 'express';
import { getDashboardAnalytics } from '../services/analytics.service';

export function getDashboardAnalyticsController(_req: Request, res: Response): void {
  res.status(200).json(getDashboardAnalytics());
}
