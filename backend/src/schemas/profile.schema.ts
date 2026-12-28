import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120).optional(),
  targetRole: z.string().trim().min(2, 'Cargo alvo obrigatorio').max(120).optional(),
  examDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato AAAA-MM-DD')
    .nullable()
    .optional()
    .or(z.literal('')),
  dailyHoursGoal: z.coerce.number().min(0.5, 'Minimo 0.5h/dia').max(16, 'Maximo 16h/dia').optional(),
  weeklyQuestionsGoal: z.coerce.number().int().min(10).max(2000).optional(),
  targetAccuracy: z.coerce.number().int().min(50).max(100).optional(),
  bio: z.string().trim().max(500).optional()
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Senha atual obrigatoria'),
  newPassword: z.string().min(8, 'Nova senha deve ter pelo menos 8 caracteres').max(72)
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
