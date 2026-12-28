import { z } from 'zod';

export const dayOfWeekEnum = z.enum([
  'SEGUNDA',
  'TERCA',
  'QUARTA',
  'QUINTA',
  'SEXTA',
  'SABADO',
  'DOMINGO'
]);

export const reviewTypeEnum = z.enum(['TEORIA', 'QUESTOES', 'REVISAO_24H', 'REVISAO_7D', 'SIMULADO']);

export const createScheduleItemSchema = z.object({
  disciplineId: z.string().trim().min(1, 'Disciplina obrigatoria'),
  disciplineName: z.string().trim().min(2).optional(),
  topicName: z.string().trim().min(2, 'Assunto obrigatorio').max(160),
  dayOfWeek: dayOfWeekEnum,
  plannedMinutes: z.coerce.number().int().min(15).max(480),
  targetQuestions: z.coerce.number().int().min(0).max(200).default(20),
  reviewType: reviewTypeEnum.default('QUESTOES'),
  scheduledTime: z.string().trim().max(20).optional().default(''),
  notes: z.string().trim().max(500).optional().default('')
});

export const updateScheduleItemSchema = z.object({
  disciplineId: z.string().trim().min(1).optional(),
  topicName: z.string().trim().min(2).max(160).optional(),
  dayOfWeek: dayOfWeekEnum.optional(),
  completed: z.boolean().optional(),
  plannedMinutes: z.coerce.number().int().min(15).max(480).optional(),
  targetQuestions: z.coerce.number().int().min(0).max(200).optional(),
  reviewType: reviewTypeEnum.optional(),
  scheduledTime: z.string().trim().max(20).optional(),
  notes: z.string().trim().max(500).optional()
});

export const scheduleIdParamSchema = z.object({
  id: z.string().trim().min(1, 'ID do item de cronograma obrigatorio')
});

export type CreateScheduleItemInput = z.infer<typeof createScheduleItemSchema>;
export type UpdateScheduleItemInput = z.infer<typeof updateScheduleItemSchema>;
