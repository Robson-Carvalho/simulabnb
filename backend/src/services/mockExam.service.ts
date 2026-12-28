import { AppError } from '../middlewares/error.middleware';
import type { CreateMockExamInput, SubmitMockExamInput } from '../schemas/mockExam.schema';
import {
  answerHistoryStore,
  generateId,
  mockExamsStore,
  questionsStore,
  type MockExamRecord,
  type QuestionRecord
} from './store.service';

export interface MockExamDetail extends MockExamRecord {
  questions: Omit<QuestionRecord, 'gabarito' | 'comentario'>[];
}

export interface MockExamResult {
  exam: MockExamRecord;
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

export function listMockExams(): MockExamRecord[] {
  return mockExamsStore;
}

export function createMockExam(input: CreateMockExamInput): MockExamDetail {
  let candidates = [...questionsStore];

  if (input.banca) {
    const lowerBanca = input.banca.toLowerCase();
    candidates = candidates.filter((q) => q.banca.toLowerCase() === lowerBanca);
  }
  if (input.disciplineName) {
    const lowerDisc = input.disciplineName.toLowerCase();
    candidates = candidates.filter((q) => q.disciplina.toLowerCase() === lowerDisc);
  }

  if (candidates.length === 0) {
    throw new AppError(
      'Nao ha questoes disponiveis para os criterios informados.',
      400,
      'NO_QUESTIONS_AVAILABLE'
    );
  }

  const selected = candidates.slice(0, Math.min(input.questionCount, candidates.length));

  const exam: MockExamRecord = {
    id: generateId('sim'),
    title: input.title,
    banca: input.banca ?? 'FGV / Misto',
    durationMinutes: input.durationMinutes,
    questionIds: selected.map((q) => q.id),
    status: 'IN_PROGRESS',
    createdAt: new Date().toISOString(),
    totalQuestions: selected.length
  };

  mockExamsStore.unshift(exam);

  return {
    ...exam,
    questions: selected.map(({ gabarito: _g, comentario: _c, ...rest }) => rest)
  };
}

export function getMockExamById(id: string): MockExamDetail {
  const exam = mockExamsStore.find((entry) => entry.id === id);
  if (!exam) {
    throw new AppError('Simulado nao encontrado.', 404, 'MOCK_EXAM_NOT_FOUND');
  }

  const questions = exam.questionIds
    .map((qId) => questionsStore.find((q) => q.id === qId))
    .filter((q): q is QuestionRecord => Boolean(q))
    .map(({ gabarito: _g, comentario: _c, ...rest }) => rest);

  return {
    ...exam,
    questions
  };
}

export function submitMockExam(id: string, input: SubmitMockExamInput): MockExamResult {
  const exam = mockExamsStore.find((entry) => entry.id === id);
  if (!exam) {
    throw new AppError('Simulado nao encontrado.', 404, 'MOCK_EXAM_NOT_FOUND');
  }

  const answerMap = new Map(
    input.answers.map((entry) => [entry.questionId, entry.selectedOption])
  );

  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const disciplineStats = new Map<string, { total: number; correct: number }>();
  const review: MockExamResult['review'] = [];

  for (const questionId of exam.questionIds) {
    const question = questionsStore.find((q) => q.id === questionId);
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
      answerHistoryStore.push({
        id: generateId('ans'),
        questionId: question.id,
        disciplina: question.disciplina,
        assunto: question.assunto,
        selectedOption,
        isCorrect,
        answeredAt: new Date().toISOString()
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

  exam.status = 'COMPLETED';
  exam.finishedAt = new Date().toISOString();
  exam.elapsedSeconds = input.elapsedSeconds;
  exam.correctCount = correctCount;
  exam.score = score;

  const byDiscipline = Array.from(disciplineStats.entries()).map(([disciplina, stats]) => ({
    disciplina,
    total: stats.total,
    correct: stats.correct,
    accuracy: Math.round((stats.correct / stats.total) * 100)
  }));

  return {
    exam,
    correctCount,
    wrongCount,
    unansweredCount,
    score,
    byDiscipline,
    review
  };
}
