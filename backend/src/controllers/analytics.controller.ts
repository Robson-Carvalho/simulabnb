import type { NextFunction, Request, Response } from 'express';
import { getDashboardAnalytics } from '../services/analytics.service';

export async function getDashboardAnalyticsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawDays = req.query.days;
    const parsedDays =
      typeof rawDays === 'string' && rawDays !== 'all' ? Number(rawDays) : undefined;
    const analytics = await getDashboardAnalytics(
      parsedDays && Number.isFinite(parsedDays) && parsedDays > 0 ? parsedDays : undefined
    );
    res.status(200).json(analytics);
  } catch (error) {
    next(error);
  }
}
