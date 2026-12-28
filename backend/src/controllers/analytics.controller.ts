import type { NextFunction, Request, Response } from 'express';
import { getDashboardAnalytics } from '../services/analytics.service';

export async function getDashboardAnalyticsController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const analytics = await getDashboardAnalytics();
    res.status(200).json(analytics);
  } catch (error) {
    next(error);
  }
}
