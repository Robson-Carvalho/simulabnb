import type { NextFunction, Request, Response } from 'express';
import type {
  CreateScheduleItemInput,
  UpdateScheduleItemInput
} from '../schemas/schedule.schema';
import {
  createScheduleItem,
  deleteScheduleItem,
  listScheduleItems,
  updateScheduleItem
} from '../services/schedule.service';

export async function listScheduleController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listScheduleItems();
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function createScheduleController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const created = await createScheduleItem(req.body as CreateScheduleItemInput);
    res.status(201).json({ item: created });
  } catch (error) {
    next(error);
  }
}

export async function updateScheduleController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updated = await updateScheduleItem(
      String(req.params.id),
      req.body as UpdateScheduleItemInput
    );
    res.status(200).json({ item: updated });
  } catch (error) {
    next(error);
  }
}

export async function deleteScheduleController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await deleteScheduleItem(String(req.params.id));
    res.status(200).json({ deleted });
  } catch (error) {
    next(error);
  }
}
