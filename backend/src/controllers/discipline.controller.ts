import type { NextFunction, Request, Response } from 'express';
import type {
  CreateDisciplineInput,
  CreateTopicInput,
  UpdateDisciplineInput
} from '../schemas/discipline.schema';
import {
  addTopicToDiscipline,
  createDiscipline,
  listDisciplines,
  updateDiscipline
} from '../services/discipline.service';

export function listDisciplinesController(_req: Request, res: Response): void {
  res.status(200).json({ items: listDisciplines() });
}

export function createDisciplineController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const created = createDiscipline(req.body as CreateDisciplineInput);
    res.status(201).json({ item: created });
  } catch (error) {
    next(error);
  }
}

export function updateDisciplineController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const updated = updateDiscipline(String(req.params.id), req.body as UpdateDisciplineInput);
    res.status(200).json({ item: updated });
  } catch (error) {
    next(error);
  }
}

export function addTopicController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const topic = addTopicToDiscipline(String(req.params.id), req.body as CreateTopicInput);
    res.status(201).json({ item: topic });
  } catch (error) {
    next(error);
  }
}
