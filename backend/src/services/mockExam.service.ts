import { and, desc, eq, ilike, inArray, type SQL } from 'drizzle-orm';
import { getDb } from '../config/database';
import { answerHistory, mockExams, questions } from '../db/schema';
import { AppError } from '../middlewares/error.middleware';
import type { CreateMockExamInput, SubmitMockExamInput } from '../schemas/mockExam.schema';
import { mapQuestionRowToDto, type QuestionDto } from './question.service';

export interface MockExamDto {
  id: string;
  title: string;
  banca: string;
  durationMinutes: number;
  questionIds: string[];
  status: 'IN_PROGRESS' | 'COMPLETED';
  createdAt: string;
  finishedAt?: string;
  elapsedSeconds?: number;
  score?: number;
  correctCount?: number;
  totalQuestions: number;
}

export interface MockExamDetail extends MockExamDto {
  questions: Omit<QuestionDto, 'gabarito' | 'comentario'>[];
}

export interface MockExamResult {
  exam: MockExamDto;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  score: number;
  byDiscipline: Array<{
    disciplina: string;
    total: number;
    correct: number;
    accuracy: number;
  }>;
  review: Array<{
    questionId: string;
    disciplina: string;
    assunto: string;
    selectedOption: string | null;
    correctOption: string;
    isCorrect: boolean;
    comentario: string;
  }>;
}

function mapMockExamRow(row: typeof mockExams.$inferSelect): MockExamDto {
  return {
    id: row.id,
    title: row.title,
    banca: row.banca,
    durationMinutes: row.durationMinutes,
    questionIds: row.questionIds,
    status: row.status === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS',
    createdAt: row.createdAt.toISOString(),
    ...(row.finishedAt ? { finishedAt: row.finishedAt.toISOString() } : {}),
    ...(row.elapsedSeconds !== null ? { elapsedSeconds: row.elapsedSeconds } : {}),
    ...(row.score !== null ? { score: row.score } : {}),
    ...(row.correctCount !== null ? { correctCount: row.correctCount } : {}),
    totalQuestions: row.totalQuestions
  };
}

export async function listMockExams(): Promise<MockExamDto[]> {
  const db = getDb();
  const rows = await db.select().from(mockExams).orderBy(desc(mockExams.createdAt));
  return rows.map(mapMockExamRow);
}

export async function createMockExam(input: CreateMockExamInput): Promise<MockExamDetail> {
  const db = getDb();
  const conditions: SQL[] = [];

  if (input.banca) {
    conditions.push(ilike(questions.banca, input.banca));
  }
  if (input.disciplineName) {
    conditions.push(ilike(questions.disciplina, input.disciplineName));
  }

  const selected = await db
    .select()
    .from(questions)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(questions.createdAt))
    .limit(input.questionCount);

  if (selected.length === 0) {
    throw new AppError(
      'Nao ha questoes disponiveis para os criterios informados.',
      400,
      'NO_QUESTIONS_AVAILABLE'
    );
  }

  const [created] = await db
    .insert(mockExams)
    .values({
      title: input.title,
      banca: input.banca ?? 'FGV / Misto',
      durationMinutes: input.durationMinutes,
      questionIds: selected.map((q) => q.id),
      status: 'IN_PROGRESS',
      totalQuestions: selected.length
    })
    .returning();

  return {
    ...mapMockExamRow(created),
    questions: selected.map((q) => {
      const { gabarito: _g, comentario: _c, ...rest } = mapQuestionRowToDto(q);
      return rest;
    })
  };
}

export async function getMockExamById(id: string): Promise<MockExamDetail> {
  const db = getDb();
  const [exam] = await db.select().from(mockExams).where(eq(mockExams.id, id)).limit(1);

  if (!exam) {
    throw new AppError('Simulado nao encontrado.', 404, 'MOCK_EXAM_NOT_FOUND');
  }

  const fetchedQuestions =
    exam.questionIds.length > 0
      ? await db.select().from(questions).where(inArray(questions.id, exam.questionIds))
      : [];

  const questionMap = new Map(fetchedQuestions.map((q) => [q.id, q]));
  const orderedQuestions = exam.questionIds
    .map((qId) => questionMap.get(qId))
    .filter((q): q is typeof questions.$inferSelect => Boolean(q))
    .map((q) => {
      const { gabarito: _g, comentario: _c, ...rest } = mapQuestionRowToDto(q);
      return rest;
    });

  return {
    ...mapMockExamRow(exam),
    questions: orderedQuestions
  };
}

export async function submitMockExam(
  id: string,
  input: SubmitMockExamInput
): Promise<MockExamResult> {
  const db = getDb();
  const [exam] = await db.select().from(mockExams).where(eq(mockExams.id, id)).limit(1);

  if (!exam) {
    throw new AppError('Simulado nao encontrado.', 404, 'MOCK_EXAM_NOT_FOUND');
  }

  const fetchedQuestions =
    exam.questionIds.length > 0
      ? await db.select().from(questions).where(inArray(questions.id, exam.questionIds))
      : [];

  const questionMap = new Map(fetchedQuestions.map((q) => [q.id, q]));
  const answerMap = new Map(
    input.answers.map((entry) => [entry.questionId, entry.selectedOption])
  );

  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const disciplineStats = new Map<string, { total: number; correct: number }>();
  const review: MockExamResult['review'] = [];
  const historyRowsToInsert: Array<typeof answerHistory.$inferInsert> = [];

  for (const questionId of exam.questionIds) {
    const question = questionMap.get(questionId);
    if (!question) continue;

    const selectedOption = answerMap.get(questionId) ?? null;
    const isCorrect = selectedOption === question.gabarito;

    if (selectedOption === null) {
      unansweredCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
    } else {
      wrongCount += 1;
    }

    if (selectedOption !== null) {
      historyRowsToInsert.push({
        questionId: question.id,
        mockExamId: exam.id,
        disciplina: question.disciplina,
        assunto: question.assunto,
        selectedOption,
        isCorrect
      });
    }

    const currentDisc = disciplineStats.get(question.disciplina) ?? { total: 0, correct: 0 };
    currentDisc.total += 1;
    if (isCorrect) currentDisc.correct += 1;
    disciplineStats.set(question.disciplina, currentDisc);

    review.push({
      questionId: question.id,
      disciplina: question.disciplina,
      assunto: question.assunto,
      selectedOption,
      correctOption: question.gabarito,
      isCorrect,
      comentario: question.comentario
    });
  }

  const total = Math.max(1, exam.questionIds.length);
  const score = Math.round((correctCount / total) * 100);
  const finishedAt = new Date();

  const updatedExam = await db.transaction(async (tx) => {
    if (historyRowsToInsert.length > 0) {
      await tx.insert(answerHistory).values(historyRowsToInsert);
    }

    const [updated] = await tx
      .update(mockExams)
      .set({
        status: 'COMPLETED',
        finishedAt,
        elapsedSeconds: input.elapsedSeconds,
        correctCount,
        score
      })
      .where(eq(mockExams.id, exam.id))
      .returning();

    return updated;
  });

  const byDiscipline = Array.from(disciplineStats.entries()).map(([disciplina, stats]) => ({
    disciplina,
    total: stats.total,
    correct: stats.correct,
    accuracy: Math.round((stats.correct / stats.total) * 100)
  }));

  return {
    exam: mapMockExamRow(updatedExam),
    correctCount,
    wrongCount,
    unansweredCount,
    score,
    byDiscipline,
    review
  };
}
