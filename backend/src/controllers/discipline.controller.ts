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

export async function listDisciplinesController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await listDisciplines();
    res.status(200).json({ items });
  } catch (error) {
    next(error);
  }
}

export async function createDisciplineController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const created = await createDiscipline(req.body as CreateDisciplineInput);
    res.status(201).json({ item: created });
  } catch (error) {
    next(error);
  }
}

export async function updateDisciplineController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updated = await updateDiscipline(
      String(req.params.id),
      req.body as UpdateDisciplineInput
    );
    res.status(200).json({ item: updated });
  } catch (error) {
    next(error);
  }
}

export async function addTopicController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const topic = await addTopicToDiscipline(
      String(req.params.id),
      req.body as CreateTopicInput
    );
    res.status(201).json({ item: topic });
  } catch (error) {
    next(error);
  }
}
