import { z } from 'zod';

export const createDisciplineSchema = z.object({
  name: z.string().trim().min(2, 'Nome da disciplina obrigatorio').max(120),
  code: z.string().trim().min(2).max(20).optional(),
  examWeight: z.coerce
    .number()
    .min(0.5, 'Peso minimo e 0.5')
    .max(10, 'Peso maximo e 10')
    .default(1),
  description: z.string().trim().max(400).optional()
});

export const updateDisciplineSchema = createDisciplineSchema.partial();

export const disciplineIdParamSchema = z.object({
  id: z.string().trim().min(1, 'ID da disciplina obrigatorio')
});

export const createTopicSchema = z.object({
  name: z.string().trim().min(2, 'Nome do assunto obrigatorio').max(160),
  examWeight: z.coerce
    .number()
    .min(0.5, 'Peso minimo e 0.5')
    .max(10, 'Peso maximo e 10')
    .default(1)
});

export type CreateDisciplineInput = z.infer<typeof createDisciplineSchema>;
export type UpdateDisciplineInput = z.infer<typeof updateDisciplineSchema>;
export type CreateTopicInput = z.infer<typeof createTopicSchema>;
