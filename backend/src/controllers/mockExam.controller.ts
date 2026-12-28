import type { NextFunction, Request, Response } from 'express';
import type { CreateMockExamInput, SubmitMockExamInput } from '../schemas/mockExam.schema';
import {
  createMockExam,
  getMockExamById,
  listMockExams,
  submitMockExam
} from '../services/mockExam.service';

export function listMockExamsController(_req: Request, res: Response): void {
  res.status(200).json({ items: listMockExams() });
}

export function createMockExamController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const exam = createMockExam(req.body as CreateMockExamInput);
    res.status(201).json({ item: exam });
  } catch (error) {
    next(error);
  }
}

export function getMockExamController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const exam = getMockExamById(String(req.params.id));
    res.status(200).json({ item: exam });
  } catch (error) {
    next(error);
  }
}

export function submitMockExamController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const result = submitMockExam(String(req.params.id), req.body as SubmitMockExamInput);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
