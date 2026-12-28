import { asc, count, eq, gte } from 'drizzle-orm';
import { getDb } from '../config/database';
import { answerHistory, disciplines, mockExams, questions, users } from '../db/schema';

export interface DisciplinePerformance {
  disciplina: string;
  code: string;
  examWeight: number;
  answered: number;
  correct: number;
  wrong: number;
  accuracy: number;
}

export interface TopicPerformance {
  disciplina: string;
  assunto: string;
  answered: number;
  correct: number;
  wrong: number;
  accuracy: number;
  examWeight: number;
  status: 'CRITICO' | 'ATENCAO' | 'DOMINADO';
  priority: 'ALTA' | 'MEDIA' | 'BAIXA';
  recommendation: string;
}

export interface EvolutionPoint {
  date: string;
  period: string;
  accuracy: number;
  answered: number;
  correct: number;
}

export interface DashboardAnalytics {
  periodDays: number | null;
  overview: {
    totalQuestionsBank: number;
    totalAnswered: number;
    totalCorrect: number;
    totalWrong: number;
    overallAccuracy: number;
    targetAccuracy: number;
    completedMockExams: number;
    averageMockExamScore: number | null;
    weakSpotsCount: number;
    activeStudyDays: number;
  };
  byDiscipline: DisciplinePerformance[];
  evolution: EvolutionPoint[];
  byTopic: TopicPerformance[];
  weakSpots: TopicPerformance[];
}

export async function getDashboardAnalytics(periodDays?: number): Promise<DashboardAnalytics> {
  const db = getDb();

  const cutoffDate =
    periodDays && Number.isFinite(periodDays) && periodDays > 0
      ? new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000)
      : null;

  const [[{ totalQuestionsBank }], completedExamsRows, allDisciplines, allAnswers, [profileUser]] =
    await Promise.all([
      db.select({ totalQuestionsBank: count() }).from(questions),
      db
        .select({ score: mockExams.score, finishedAt: mockExams.finishedAt })
        .from(mockExams)
        .where(eq(mockExams.status, 'COMPLETED')),
      db.select().from(disciplines).orderBy(asc(disciplines.name)),
      cutoffDate
        ? db
            .select()
            .from(answerHistory)
            .where(gte(answerHistory.answeredAt, cutoffDate))
            .orderBy(asc(answerHistory.answeredAt))
        : db.select().from(answerHistory).orderBy(asc(answerHistory.answeredAt)),
      db
        .select({ targetAccuracy: users.targetAccuracy })
        .from(users)
        .orderBy(asc(users.createdAt))
        .limit(1)
    ]);

  const targetAccuracy = profileUser?.targetAccuracy ?? 80;

  const filteredExams = cutoffDate
    ? completedExamsRows.filter((e) => e.finishedAt && e.finishedAt >= cutoffDate)
    : completedExamsRows;

  const scoredExams = filteredExams.filter((e) => typeof e.score === 'number');
  const averageMockExamScore =
    scoredExams.length > 0
      ? Math.round(
          scoredExams.reduce((acc, e) => acc + (e.score ?? 0), 0) / scoredExams.length
        )
      : null;

  const totalAnswered = allAnswers.length;
  const totalCorrect = allAnswers.filter((entry) => entry.isCorrect).length;
  const totalWrong = totalAnswered - totalCorrect;
  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const byDiscipline: DisciplinePerformance[] = allDisciplines.map((discipline) => {
    const entries = allAnswers.filter(
      (a) => a.disciplina.toLowerCase() === discipline.name.toLowerCase()
    );
    const correct = entries.filter((a) => a.isCorrect).length;
    const wrong = entries.length - correct;
    const accuracy = entries.length > 0 ? Math.round((correct / entries.length) * 100) : 0;

    return {
      disciplina: discipline.name,
      code: discipline.code,
      examWeight: discipline.examWeight,
      answered: entries.length,
      correct,
      wrong,
      accuracy
    };
  });

  const topicMap = new Map<
    string,
    { disciplina: string; assunto: string; answered: number; correct: number }
  >();

  for (const answer of allAnswers) {
    const key = `${answer.disciplina}::${answer.assunto}`;
    const existing = topicMap.get(key) ?? {
      disciplina: answer.disciplina,
      assunto: answer.assunto,
      answered: 0,
      correct: 0
    };
    existing.answered += 1;
    if (answer.isCorrect) existing.correct += 1;
    topicMap.set(key, existing);
  }

  const byTopic: TopicPerformance[] = Array.from(topicMap.values())
    .map((entry) => {
      const accuracy = Math.round((entry.correct / entry.answered) * 100);
      const disc = allDisciplines.find(
        (d) => d.name.toLowerCase() === entry.disciplina.toLowerCase()
      );
      const examWeight = disc?.examWeight ?? 1;

      const status: TopicPerformance['status'] =
        accuracy < 60 ? 'CRITICO' : accuracy < targetAccuracy ? 'ATENCAO' : 'DOMINADO';

      const priority: TopicPerformance['priority'] =
        status === 'CRITICO' || (status === 'ATENCAO' && examWeight >= 2.0)
          ? 'ALTA'
          : status === 'ATENCAO'
            ? 'MEDIA'
            : 'BAIXA';

      const recommendation =
        status === 'CRITICO'
          ? 'Revisar teoria base e fazer bateria focada de 15 questões comentadas.'
          : status === 'ATENCAO'
            ? 'Agendar revisão ativa (24h/7d) nos erros recentes para atingir a meta.'
            : 'Manter manutenção quinzenal com questões de nível difícil.';

      return {
        disciplina: entry.disciplina,
        assunto: entry.assunto,
        answered: entry.answered,
        correct: entry.correct,
        wrong: entry.answered - entry.correct,
        accuracy,
        examWeight,
        status,
        priority,
        recommendation
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy || b.examWeight - a.examWeight);

  const weakSpots = byTopic.filter((item) => item.accuracy < targetAccuracy);

  const dayMap = new Map<string, { answered: number; correct: number }>();
  for (const answer of allAnswers) {
    const isoDate = answer.answeredAt.toISOString().slice(0, 10); // YYYY-MM-DD
    const bucket = dayMap.get(isoDate) ?? { answered: 0, correct: 0 };
    bucket.answered += 1;
    if (answer.isCorrect) bucket.correct += 1;
    dayMap.set(isoDate, bucket);
  }

  const evolution: EvolutionPoint[] = Array.from(dayMap.entries())
    .slice(-14)
    .map(([date, stats]) => ({
      date,
      period: `${date.slice(8, 10)}/${date.slice(5, 7)}`,
      answered: stats.answered,
      correct: stats.correct,
      accuracy: Math.round((stats.correct / stats.answered) * 100)
    }));

  return {
    periodDays: cutoffDate ? (periodDays ?? null) : null,
    overview: {
      totalQuestionsBank,
      totalAnswered,
      totalCorrect,
      totalWrong,
      overallAccuracy,
      targetAccuracy,
      completedMockExams: filteredExams.length,
      averageMockExamScore,
      weakSpotsCount: weakSpots.length,
      activeStudyDays: dayMap.size
    },
    byDiscipline,
    evolution,
    byTopic,
    weakSpots
  };
}
