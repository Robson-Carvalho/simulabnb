import { z } from 'zod';
import { gabaritoEnum } from './question.schema';

export const createMockExamSchema = z.object({
  title: z.string().trim().min(3, 'Titulo do simulado obrigatorio').max(140),
  banca: z.string().trim().optional(),
  disciplineName: z.string().trim().optional(),
  questionCount: z.coerce.number().int().min(1).max(120).default(10),
  durationMinutes: z.coerce.number().int().min(5).max(300).default(60)
});

export const submitMockExamSchema = z.object({
  elapsedSeconds: z.coerce.number().int().min(0).max(86_400),
  answers: z.array(
    z.object({
      questionId: z.string().trim().min(1),
      selectedOption: gabaritoEnum.nullable()
    })
  )
});

export const mockExamIdParamSchema = z.object({
  id: z.string().trim().min(1, 'ID do simulado obrigatorio')
});

export type CreateMockExamInput = z.infer<typeof createMockExamSchema>;
export type SubmitMockExamInput = z.infer<typeof submitMockExamSchema>;
