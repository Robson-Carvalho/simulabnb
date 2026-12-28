import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../middlewares/error.middleware';
import type {
  AnswerQuestionInput,
  CreateQuestionInput,
  QuestionFilterInput,
  QuestionImportRow
} from '../schemas/question.schema';
import {
  answerQuestion,
  confirmSpreadsheetImport,
  createQuestion,
  listQuestions,
  previewSpreadsheetImport
} from '../services/question.service';

export function listQuestionsController(req: Request, res: Response): void {
  const result = listQuestions(req.query as unknown as QuestionFilterInput);
  res.status(200).json(result);
}

export function createQuestionController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const created = createQuestion(req.body as CreateQuestionInput);
    res.status(201).json({ item: created });
  } catch (error) {
    next(error);
  }
}

export function answerQuestionController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const { selectedOption } = req.body as AnswerQuestionInput;
    const result = answerQuestion(String(req.params.id), selectedOption);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function previewImportController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError(
        'Nenhum arquivo enviado. Selecione uma planilha .csv ou .xlsx.',
        400,
        'FILE_REQUIRED'
      );
    }

    const preview = await previewSpreadsheetImport(req.file.buffer, req.file.originalname);
    res.status(200).json(preview);
  } catch (error) {
    next(error);
  }
}

export function confirmImportController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const { rows } = req.body as { rows: QuestionImportRow[] };
    const result = confirmSpreadsheetImport(rows);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
