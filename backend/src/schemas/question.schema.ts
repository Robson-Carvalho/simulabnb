import { z } from 'zod';

export const bancaEnum = z.enum(['FGV', 'Cesgranrio', 'Cebraspe', 'FCC', 'Outra']);
export const gabaritoEnum = z.enum(['A', 'B', 'C', 'D', 'E']);
export const dificuldadeEnum = z.enum(['FACIL', 'MEDIA', 'DIFICIL']);
export const origemEnum = z.enum(['REAL', 'INEDITA']);
export const tipoQuestaoEnum = z.enum(['MULTIPLA_ESCOLHA', 'CERTO_ERRADO']);

export const REQUIRED_IMPORT_COLUMNS = [
  'disciplina',
  'assunto',
  'banca',
  'ano',
  'enunciado',
  'alternativa_a',
  'alternativa_b',
  'alternativa_c',
  'alternativa_d',
  'alternativa_e',
  'gabarito',
  'comentario',
  'dificuldade',
  'origem'
] as const;

function normalizeDificuldade(val: unknown): unknown {
  if (typeof val !== 'string') return val;
  return val
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

function normalizeOrigem(val: unknown): unknown {
  if (typeof val !== 'string') return val;
  return val
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

function normalizeBanca(val: unknown): unknown {
  if (typeof val !== 'string') return val;
  const cleaned = val.trim();
  const lower = cleaned.toLowerCase();
  if (lower === 'fgv') return 'FGV';
  if (lower === 'cesgranrio') return 'Cesgranrio';
  if (lower === 'cebraspe' || lower === 'cespe') return 'Cebraspe';
  if (lower === 'fcc') return 'FCC';
  if (lower === 'outra') return 'Outra';
  return cleaned;
}

function normalizeTipo(val: unknown): unknown {
  if (typeof val !== 'string' || !val.trim()) return undefined;
  const cleaned = val
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[\s/-]+/g, '_');
  if (cleaned === 'CE' || cleaned === 'CERTO_ERRADO') return 'CERTO_ERRADO';
  if (cleaned === 'ME' || cleaned === 'MULTIPLA_ESCOLHA') return 'MULTIPLA_ESCOLHA';
  return cleaned;
}

const baseQuestionImportSchema = z.object({
  disciplina: z.string().trim().min(2, 'Disciplina obrigatoria'),
  assunto: z.string().trim().min(2, 'Assunto obrigatorio'),
  banca: z.preprocess(normalizeBanca, bancaEnum),
  ano: z.coerce
    .number()
    .int('Ano deve ser inteiro')
    .min(2000, 'Ano minimo 2000')
    .max(2035, 'Ano maximo 2035'),
  enunciado: z.string().trim().min(10, 'Enunciado deve ter pelo menos 10 caracteres'),
  alternativa_a: z.string().trim().min(1, 'Alternativa A obrigatoria'),
  alternativa_b: z.string().trim().min(1, 'Alternativa B obrigatoria'),
  alternativa_c: z.string().trim().optional().default(''),
  alternativa_d: z.string().trim().optional().default(''),
  alternativa_e: z.string().trim().optional().default(''),
  gabarito: z.preprocess(
    (val) => (typeof val === 'string' ? val.trim().toUpperCase() : val),
    gabaritoEnum
  ),
  comentario: z.string().trim().optional().default(''),
  dificuldade: z.preprocess(normalizeDificuldade, dificuldadeEnum),
  origem: z.preprocess(normalizeOrigem, origemEnum),
  tipo: z.preprocess(normalizeTipo, tipoQuestaoEnum.optional())
});

export const questionImportRowSchema = baseQuestionImportSchema
  .transform((row) => {
    const inferredTipo =
      row.tipo ??
      (!row.alternativa_c && !row.alternativa_d && !row.alternativa_e
        ? 'CERTO_ERRADO'
        : 'MULTIPLA_ESCOLHA');
    return {
      ...row,
      tipo: inferredTipo
    };
  })
  .superRefine((row, ctx) => {
    if (row.tipo === 'MULTIPLA_ESCOLHA') {
      if (!row.alternativa_c) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['alternativa_c'],
          message: 'Alternativa C obrigatoria em questoes de multipla escolha'
        });
      }
      if (!row.alternativa_d) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['alternativa_d'],
          message: 'Alternativa D obrigatoria em questoes de multipla escolha'
        });
      }
      if (!row.alternativa_e) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['alternativa_e'],
          message: 'Alternativa E obrigatoria em questoes de multipla escolha'
        });
      }
    } else if (row.gabarito !== 'C' && row.gabarito !== 'E') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gabarito'],
        message: 'Em questoes Certo/Errado, o gabarito deve ser C ou E'
      });
    }
  });

export const createQuestionSchema = questionImportRowSchema;

export const confirmImportSchema = z.object({
  rows: z.array(questionImportRowSchema).min(1, 'Informe ao menos uma questao valida para importar')
});

export const questionFilterSchema = z.object({
  banca: z.string().trim().optional(),
  disciplina: z.string().trim().optional(),
  assunto: z.string().trim().optional(),
  origem: origemEnum.optional(),
  dificuldade: dificuldadeEnum.optional(),
  tipo: tipoQuestaoEnum.optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(120).default(20)
});

export const answerQuestionSchema = z.object({
  selectedOption: gabaritoEnum
});

export const questionIdParamSchema = z.object({
  id: z.string().trim().min(1, 'ID da questao obrigatorio')
});

export type QuestionImportRow = z.infer<typeof questionImportRowSchema>;
export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type QuestionFilterInput = z.infer<typeof questionFilterSchema>;
export type AnswerQuestionInput = z.infer<typeof answerQuestionSchema>;
