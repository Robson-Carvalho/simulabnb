import { asc, count, eq } from 'drizzle-orm';
import { getDb } from '../config/database';
import { answerHistory, disciplines, mockExams, questions } from '../db/schema';

export interface DisciplinePerformance {
  disciplina: string;
  code: string;
  examWeight: number;
  answered: number;
  correct: number;
  accuracy: number;
}

export interface WeakSpot {
  disciplina: string;
  assunto: string;
  answered: number;
  accuracy: number;
  examWeight: number;
  priority: 'ALTA' | 'MEDIA';
  recommendation: string;
}

export interface EvolutionPoint {
  period: string;
  accuracy: number;
  answered: number;
}

export interface DashboardAnalytics {
  overview: {
    totalQuestionsBank: number;
    totalAnswered: number;
    overallAccuracy: number;
    completedMockExams: number;
    weakSpotsCount: number;
  };
  byDiscipline: DisciplinePerformance[];
  evolution: EvolutionPoint[];
  weakSpots: WeakSpot[];
}

export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  const db = getDb();

  const [[{ totalQuestionsBank }], [{ completedMockExams }], allDisciplines, allAnswers] =
    await Promise.all([
      db.select({ totalQuestionsBank: count() }).from(questions),
      db
        .select({ completedMockExams: count() })
        .from(mockExams)
        .where(eq(mockExams.status, 'COMPLETED')),
      db.select().from(disciplines).orderBy(asc(disciplines.name)),
      db.select().from(answerHistory).orderBy(asc(answerHistory.answeredAt))
    ]);

  const totalAnswered = allAnswers.length;
  const totalCorrect = allAnswers.filter((entry) => entry.isCorrect).length;
  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const byDiscipline: DisciplinePerformance[] = allDisciplines.map((discipline) => {
    const entries = allAnswers.filter(
      (a) => a.disciplina.toLowerCase() === discipline.name.toLowerCase()
    );
    const correct = entries.filter((a) => a.isCorrect).length;
    const accuracy = entries.length > 0 ? Math.round((correct / entries.length) * 100) : 0;

    return {
      disciplina: discipline.name,
      code: discipline.code,
      examWeight: discipline.examWeight,
      answered: entries.length,
      correct,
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

  const weakSpots: WeakSpot[] = Array.from(topicMap.values())
    .map((entry) => {
      const accuracy = Math.round((entry.correct / entry.answered) * 100);
      const disc = allDisciplines.find(
        (d) => d.name.toLowerCase() === entry.disciplina.toLowerCase()
      );
      const examWeight = disc?.examWeight ?? 1;
      const priority: 'ALTA' | 'MEDIA' =
        accuracy < 55 || examWeight >= 2.0 ? 'ALTA' : 'MEDIA';

      return {
        disciplina: entry.disciplina,
        assunto: entry.assunto,
        answered: entry.answered,
        accuracy,
        examWeight,
        priority,
        recommendation:
          accuracy < 50
            ? 'Reforcar teoria e resolver bateria de 15 questoes comentadas FGV.'
            : 'Agendar revisao ativa de 24h/7d com foco nos erros recorrentes.'
      };
    })
    .filter((spot) => spot.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy || b.examWeight - a.examWeight);

  const dayMap = new Map<string, { answered: number; correct: number }>();
  for (const answer of allAnswers) {
    const label = answer.answeredAt.toISOString().slice(5, 10); // MM-DD
    const bucket = dayMap.get(label) ?? { answered: 0, correct: 0 };
    bucket.answered += 1;
    if (answer.isCorrect) bucket.correct += 1;
    dayMap.set(label, bucket);
  }

  const evolutionFromHistory: EvolutionPoint[] = Array.from(dayMap.entries())
    .slice(-7)
    .map(([period, stats]) => ({
      period,
      answered: stats.answered,
      accuracy: Math.round((stats.correct / stats.answered) * 100)
    }));

  const evolution: EvolutionPoint[] =
    evolutionFromHistory.length >= 2
      ? evolutionFromHistory
      : [
          { period: 'Base', accuracy: Math.max(0, overallAccuracy - 10), answered: 0 },
          { period: 'Atual', accuracy: overallAccuracy, answered: totalAnswered }
        ];

  return {
    overview: {
      totalQuestionsBank,
      totalAnswered,
      overallAccuracy,
      completedMockExams,
      weakSpotsCount: weakSpots.length
    },
    byDiscipline,
    evolution,
    weakSpots
  };
}
