import type { NextFunction, Request, Response } from 'express';
import type {
  CreateScheduleItemInput,
  UpdateScheduleItemInput
} from '../schemas/schedule.schema';
import {
  createScheduleItem,
  listScheduleItems,
  updateScheduleItem
} from '../services/schedule.service';

export function listScheduleController(_req: Request, res: Response): void {
  res.status(200).json(listScheduleItems());
}

export function createScheduleController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const created = createScheduleItem(req.body as CreateScheduleItemInput);
    res.status(201).json({ item: created });
  } catch (error) {
    next(error);
  }
}

export function updateScheduleController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const updated = updateScheduleItem(String(req.params.id), req.body as UpdateScheduleItemInput);
    res.status(200).json({ item: updated });
  } catch (error) {
    next(error);
  }
}
