import {
  answerHistoryStore,
  disciplinesStore,
  mockExamsStore,
  questionsStore
} from './store.service';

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

export function getDashboardAnalytics(): DashboardAnalytics {
  const totalAnswered = answerHistoryStore.length;
  const totalCorrect = answerHistoryStore.filter((entry) => entry.isCorrect).length;
  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const byDiscipline: DisciplinePerformance[] = disciplinesStore.map((discipline) => {
    const entries = answerHistoryStore.filter(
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

  for (const answer of answerHistoryStore) {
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
      const disc = disciplinesStore.find(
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

  const evolution: EvolutionPoint[] = [
    { period: 'Sem 1', accuracy: 58, answered: 32 },
    { period: 'Sem 2', accuracy: 64, answered: 45 },
    { period: 'Sem 3', accuracy: 69, answered: 54 },
    { period: 'Sem 4', accuracy: 74, answered: 62 },
    { period: 'Atual', accuracy: overallAccuracy || 75, answered: totalAnswered }
  ];

  return {
    overview: {
      totalQuestionsBank: questionsStore.length,
      totalAnswered,
      overallAccuracy,
      completedMockExams: mockExamsStore.filter((m) => m.status === 'COMPLETED').length,
      weakSpotsCount: weakSpots.length
    },
    byDiscipline,
    evolution,
    weakSpots
  };
}
