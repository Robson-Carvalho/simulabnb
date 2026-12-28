import type {
  AuthUser,
  DashboardAnalytics,
  DayOfWeek,
  Dificuldade,
  Discipline,
  Gabarito,
  MockExam,
  MockExamDetail,
  MockExamResult,
  OrigemQuestao,
  Question,
  QuestionImportRow,
  ReviewType,
  ScheduleItem,
  ScheduleResponse,
  SpreadsheetPreviewResult,
  TipoQuestao,
  Topic,
  UserProfile
} from '@/types';

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) || '/api';
const TOKEN_STORAGE_KEY = 'simulabnb_token';
const USER_STORAGE_KEY = 'simulabnb_user';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setAuthSession(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function updateStoredUser(user: AuthUser): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);

  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (payload as { error?: { message?: string } } | null)?.error?.message ??
      'Nao foi possivel concluir a operacao.';
    const code =
      (payload as { error?: { code?: string } } | null)?.error?.code ?? 'REQUEST_FAILED';
    throw new ApiError(message, response.status, code);
  }

  return payload as T;
}

export const api = {
  // Auth
  login(email: string, password: string) {
    return request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },
  register(name: string, email: string, password: string) {
    return request<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
  },

  // Profile
  getProfile() {
    return request<{ profile: UserProfile }>('/profile');
  },
  updateProfile(input: {
    name?: string;
    targetRole?: string;
    examDate?: string | null;
    dailyHoursGoal?: number;
    weeklyQuestionsGoal?: number;
    targetAccuracy?: number;
    bio?: string;
  }) {
    return request<{ profile: UserProfile }>('/profile', {
      method: 'PATCH',
      body: JSON.stringify(input)
    });
  },
  changePassword(currentPassword: string, newPassword: string) {
    return request<{ message: string }>('/profile/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  },
  clearStudyHistory() {
    return request<{ deletedAnswers: number; deletedMockExams: number }>('/profile/history', {
      method: 'DELETE'
    });
  },
  resetAllStudyData() {
    return request<{
      deletedAnswers: number;
      deletedMockExams: number;
      deletedSchedules: number;
    }>('/profile/reset-data', {
      method: 'POST'
    });
  },

  // Analytics
  getDashboardAnalytics(days?: number | 'all') {
    const qs = days && days !== 'all' ? `?days=${days}` : '';
    return request<DashboardAnalytics>(`/analytics/dashboard${qs}`);
  },

  // Disciplines & Topics
  listDisciplines() {
    return request<{ items: Discipline[] }>('/disciplines');
  },
  applyAnalistaEdital() {
    return request<{
      disciplinesSynced: number;
      topicsSynced: number;
      removedUnusedDisciplines: number;
    }>('/disciplines/apply-edital', {
      method: 'POST'
    });
  },
  createDiscipline(input: { name: string; code?: string; examWeight: number; description?: string }) {
    return request<{ item: Discipline }>('/disciplines', {
      method: 'POST',
      body: JSON.stringify(input)
    });
  },
  addTopic(disciplineId: string, input: { name: string; examWeight: number }) {
    return request<{ item: Topic }>(`/disciplines/${disciplineId}/topics`, {
      method: 'POST',
      body: JSON.stringify(input)
    });
  },

  // Questions
  listQuestions(params: {
    banca?: string;
    disciplina?: string;
    assunto?: string;
    origem?: OrigemQuestao | '';
    dificuldade?: Dificuldade | '';
    tipo?: TipoQuestao | '';
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return request<{
      items: Question[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/questions${qs ? `?${qs}` : ''}`);
  },
  createQuestion(input: QuestionImportRow) {
    return request<{ item: Question }>('/questions', {
      method: 'POST',
      body: JSON.stringify(input)
    });
  },
  answerQuestion(id: string, selectedOption: Gabarito) {
    return request<{
      questionId: string;
      selectedOption: Gabarito;
      correctOption: Gabarito;
      isCorrect: boolean;
      comentario: string;
    }>(`/questions/${id}/answer`, {
      method: 'POST',
      body: JSON.stringify({ selectedOption })
    });
  },
  previewQuestionImport(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request<SpreadsheetPreviewResult>('/questions/import/preview', {
      method: 'POST',
      body: formData
    });
  },
  confirmQuestionImport(rows: QuestionImportRow[]) {
    return request<{ importedCount: number; items: Question[] }>('/questions/import/confirm', {
      method: 'POST',
      body: JSON.stringify({ rows })
    });
  },
  importBnbFgvPack() {
    return request<{
      importedCount: number;
      skippedDuplicates: number;
      totalInPack: number;
    }>('/questions/import/bnb-fgv-pack', {
      method: 'POST'
    });
  },
  importBnb2022Exam() {
    return request<{
      importedCount: number;
      skippedDuplicates: number;
      totalInPack: number;
    }>('/questions/import/bnb-2022-exam', {
      method: 'POST'
    });
  },

  // Study Schedule
  listSchedule() {
    return request<ScheduleResponse>('/schedules');
  },
  createScheduleItem(input: {
    disciplineId: string;
    topicName: string;
    dayOfWeek: DayOfWeek;
    plannedMinutes: number;
    targetQuestions: number;
    reviewType: ReviewType;
    scheduledTime?: string;
    notes?: string;
  }) {
    return request<{ item: ScheduleItem }>('/schedules', {
      method: 'POST',
      body: JSON.stringify(input)
    });
  },
  updateScheduleItem(
    id: string,
    input: {
      disciplineId?: string;
      topicName?: string;
      dayOfWeek?: DayOfWeek;
      completed?: boolean;
      plannedMinutes?: number;
      targetQuestions?: number;
      reviewType?: ReviewType;
      scheduledTime?: string;
      notes?: string;
    }
  ) {
    return request<{ item: ScheduleItem }>(`/schedules/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input)
    });
  },
  deleteScheduleItem(id: string) {
    return request<{ deleted: { id: string } }>(`/schedules/${id}`, {
      method: 'DELETE'
    });
  },

  // Mock Exams
  listMockExams() {
    return request<{ items: MockExam[] }>('/mock-exams');
  },
  createMockExam(input: {
    title: string;
    banca?: string;
    disciplineName?: string;
    questionCount: number;
    durationMinutes: number;
  }) {
    return request<{ item: MockExamDetail }>('/mock-exams', {
      method: 'POST',
      body: JSON.stringify(input)
    });
  },
  getMockExam(id: string) {
    return request<{ item: MockExamDetail }>(`/mock-exams/${id}`);
  },
  submitMockExam(
    id: string,
    input: {
      elapsedSeconds: number;
      answers: Array<{ questionId: string; selectedOption: Gabarito | null }>;
    }
  ) {
    return request<MockExamResult>(`/mock-exams/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify(input)
    });
  }
};
