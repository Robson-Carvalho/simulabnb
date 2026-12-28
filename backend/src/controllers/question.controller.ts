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
  importBnb2022CompleteExam,
  importBnbFgvAnalistaPack,
  listQuestions,
  previewSpreadsheetImport
} from '../services/question.service';

export async function listQuestionsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listQuestions(req.query as unknown as QuestionFilterInput);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function createQuestionController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const created = await createQuestion(req.body as CreateQuestionInput);
    res.status(201).json({ item: created });
  } catch (error) {
    next(error);
  }
}

export async function answerQuestionController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { selectedOption } = req.body as AnswerQuestionInput;
    const result = await answerQuestion(String(req.params.id), selectedOption);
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

export async function confirmImportController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { rows } = req.body as { rows: QuestionImportRow[] };
    const result = await confirmSpreadsheetImport(rows);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function importBnbFgvPackController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await importBnbFgvAnalistaPack();
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function importBnb2022ExamController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await importBnb2022CompleteExam();
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
