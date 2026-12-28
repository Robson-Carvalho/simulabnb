export type Banca = 'FGV' | 'Cesgranrio' | 'Cebraspe' | 'FCC' | 'Outra';
export type Gabarito = 'A' | 'B' | 'C' | 'D' | 'E';
export type Dificuldade = 'FACIL' | 'MEDIA' | 'DIFICIL';
export type OrigemQuestao = 'REAL' | 'INEDITA';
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
  completed: boolean;
}

export interface ScheduleResponse {
  items: ScheduleItem[];
  summary: {
    totalPlannedMinutes: number;
    completedCount: number;
    totalCount: number;
    targetQuestionsWeek: number;
  };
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

export interface DashboardAnalytics {
  overview: {
    totalQuestionsBank: number;
    totalAnswered: number;
    overallAccuracy: number;
    completedMockExams: number;
    weakSpotsCount: number;
  };
  byDiscipline: Array<{
    disciplina: string;
    code: string;
    examWeight: number;
    answered: number;
    correct: number;
    accuracy: number;
  }>;
  evolution: Array<{
    period: string;
    accuracy: number;
    answered: number;
  }>;
  weakSpots: Array<{
    disciplina: string;
    assunto: string;
    answered: number;
    accuracy: number;
    examWeight: number;
    priority: 'ALTA' | 'MEDIA';
    recommendation: string;
  }>;
}
