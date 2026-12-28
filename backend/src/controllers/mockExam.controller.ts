import type { NextFunction, Request, Response } from 'express';
import type { CreateMockExamInput, SubmitMockExamInput } from '../schemas/mockExam.schema';
import {
  createMockExam,
  getMockExamById,
  listMockExams,
  submitMockExam
} from '../services/mockExam.service';

export async function listMockExamsController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await listMockExams();
    res.status(200).json({ items });
  } catch (error) {
    next(error);
  }
}

export async function createMockExamController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const exam = await createMockExam(req.body as CreateMockExamInput);
    res.status(201).json({ item: exam });
  } catch (error) {
    next(error);
  }
}

export async function getMockExamController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const exam = await getMockExamById(String(req.params.id));
    res.status(200).json({ item: exam });
  } catch (error) {
    next(error);
  }
}

export async function submitMockExamController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await submitMockExam(
      String(req.params.id),
      req.body as SubmitMockExamInput
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
