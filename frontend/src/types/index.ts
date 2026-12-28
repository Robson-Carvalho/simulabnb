export type Banca = 'FGV' | 'Cesgranrio' | 'Cebraspe' | 'FCC' | 'Outra';
export type Gabarito = 'A' | 'B' | 'C' | 'D' | 'E';
export type Dificuldade = 'FACIL' | 'MEDIA' | 'DIFICIL';
export type OrigemQuestao = 'REAL' | 'INEDITA';
export type TipoQuestao = 'MULTIPLA_ESCOLHA' | 'CERTO_ERRADO';
export type DayOfWeek =
  | 'SEGUNDA'
  | 'TERCA'
  | 'QUARTA'
  | 'QUINTA'
  | 'SEXTA'
  | 'SABADO'
  | 'DOMINGO';
export type ReviewType = 'TEORIA' | 'QUESTOES' | 'REVISAO_24H' | 'REVISAO_7D' | 'SIMULADO';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
}

export interface UserProfile extends AuthUser {
  targetRole: string;
  examDate: string | null;
  dailyHoursGoal: number;
  weeklyQuestionsGoal: number;
  targetAccuracy: number;
  bio: string;
  createdAt: string;
  stats: {
    totalQuestionsBank: number;
    totalAnswered: number;
    completedMockExams: number;
    scheduleBlocksCount: number;
  };
}

export interface Topic {
  id: string;
  disciplineId: string;
  name: string;
  examWeight: number;
}

export interface Discipline {
  id: string;
  name: string;
  code: string;
  examWeight: number;
  description: string;
  topics: Topic[];
  questionCount: number;
}

export interface Question {
  id: string;
  disciplina: string;
  assunto: string;
  banca: Banca;
  ano: number;
  enunciado: string;
  alternativa_a: string;
  alternativa_b: string;
  alternativa_c: string;
  alternativa_d: string;
  alternativa_e: string;
  gabarito: Gabarito;
  comentario: string;
  dificuldade: Dificuldade;
  origem: OrigemQuestao;
  tipo: TipoQuestao;
  createdAt: string;
}

export interface QuestionImportRow {
  disciplina: string;
  assunto: string;
  banca: Banca;
  ano: number;
  enunciado: string;
  alternativa_a: string;
  alternativa_b: string;
  alternativa_c: string;
  alternativa_d: string;
  alternativa_e: string;
  gabarito: Gabarito;
  comentario: string;
  dificuldade: Dificuldade;
  origem: OrigemQuestao;
  tipo?: TipoQuestao;
}

export interface ImportRowError {
  rowNumber: number;
  field: string;
  message: string;
}

export interface SpreadsheetPreviewResult {
  fileName: string;
  totalRows: number;
  validCount: number;
  errorCount: number;
  missingColumns: string[];
  validRows: QuestionImportRow[];
  errors: ImportRowError[];
}

export interface ScheduleItem {
  id: string;
  disciplineId: string;
  disciplineName: string;
  topicName: string;
  dayOfWeek: DayOfWeek;
  plannedMinutes: number;
  targetQuestions: number;
  reviewType: ReviewType;
  scheduledTime: string;
  notes: string;
  completed: boolean;
}

export interface ScheduleDisciplineAllocation {
  disciplineId: string;
  disciplineName: string;
  plannedMinutes: number;
  completedMinutes: number;
  targetQuestions: number;
  blocksCount: number;
}

export interface ScheduleResponse {
  items: ScheduleItem[];
  summary: {
    totalPlannedMinutes: number;
    completedMinutes: number;
    completedCount: number;
    totalCount: number;
    targetQuestionsWeek: number;
  };
  byDiscipline: ScheduleDisciplineAllocation[];
}

export interface MockExam {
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

export type MockExamQuestion = Omit<Question, 'gabarito' | 'comentario'>;

export interface MockExamDetail extends MockExam {
  questions: MockExamQuestion[];
}

export interface MockExamResult {
  exam: MockExam;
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
  byDiscipline: Array<{
    disciplina: string;
    code: string;
    examWeight: number;
    answered: number;
    correct: number;
    wrong: number;
    accuracy: number;
  }>;
  evolution: Array<{
    date: string;
    period: string;
    accuracy: number;
    answered: number;
    correct: number;
  }>;
  byTopic: TopicPerformance[];
  weakSpots: TopicPerformance[];
}
