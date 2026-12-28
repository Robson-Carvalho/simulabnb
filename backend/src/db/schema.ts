import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 180 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: varchar('role', { length: 20 }).notNull().default('student'),
  targetRole: varchar('target_role', { length: 120 })
    .notNull()
    .default('Especialista Técnico — Analista de Sistemas (BNB FGV 2027)'),
  examDate: varchar('exam_date', { length: 20 }),
  dailyHoursGoal: real('daily_hours_goal').notNull().default(3),
  weeklyQuestionsGoal: integer('weekly_questions_goal').notNull().default(150),
  targetAccuracy: integer('target_accuracy').notNull().default(80),
  bio: text('bio').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});

export const disciplines = pgTable('disciplines', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull().unique(),
  code: varchar('code', { length: 20 }).notNull(),
  examWeight: real('exam_weight').notNull().default(1),
  description: text('description').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});

export const topics = pgTable(
  'topics',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    disciplineId: uuid('discipline_id')
      .notNull()
      .references(() => disciplines.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 160 }).notNull(),
    examWeight: real('exam_weight').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    uniqueIndex('topics_discipline_name_uq').on(table.disciplineId, table.name),
    index('topics_discipline_idx').on(table.disciplineId)
  ]
);

export const questions = pgTable(
  'questions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    disciplineId: uuid('discipline_id')
      .notNull()
      .references(() => disciplines.id, { onDelete: 'restrict' }),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => topics.id, { onDelete: 'restrict' }),
    disciplina: varchar('disciplina', { length: 120 }).notNull(),
    assunto: varchar('assunto', { length: 160 }).notNull(),
    banca: varchar('banca', { length: 40 }).notNull(),
    ano: integer('ano').notNull(),
    enunciado: text('enunciado').notNull(),
    alternativaA: text('alternativa_a').notNull(),
    alternativaB: text('alternativa_b').notNull(),
    alternativaC: text('alternativa_c').notNull(),
    alternativaD: text('alternativa_d').notNull(),
    alternativaE: text('alternativa_e').notNull(),
    gabarito: varchar('gabarito', { length: 1 }).notNull(),
    comentario: text('comentario').notNull().default(''),
    dificuldade: varchar('dificuldade', { length: 20 }).notNull(),
    origem: varchar('origem', { length: 20 }).notNull(),
    tipo: varchar('tipo', { length: 20 }).notNull().default('MULTIPLA_ESCOLHA'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('questions_banca_idx').on(table.banca),
    index('questions_discipline_idx').on(table.disciplineId),
    index('questions_topic_idx').on(table.topicId),
    index('questions_origem_idx').on(table.origem),
    index('questions_dificuldade_idx').on(table.dificuldade)
  ]
);

export const studySchedules = pgTable(
  'study_schedules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    disciplineId: uuid('discipline_id')
      .notNull()
      .references(() => disciplines.id, { onDelete: 'cascade' }),
    disciplineName: varchar('discipline_name', { length: 120 }).notNull(),
    topicName: varchar('topic_name', { length: 160 }).notNull(),
    dayOfWeek: varchar('day_of_week', { length: 20 }).notNull(),
    plannedMinutes: integer('planned_minutes').notNull(),
    targetQuestions: integer('target_questions').notNull().default(20),
    reviewType: varchar('review_type', { length: 20 }).notNull().default('QUESTOES'),
    scheduledTime: varchar('scheduled_time', { length: 20 }).notNull().default(''),
    notes: text('notes').notNull().default(''),
    completed: boolean('completed').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('study_schedules_day_idx').on(table.dayOfWeek)]
);

export const mockExams = pgTable(
  'mock_exams',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 140 }).notNull(),
    banca: varchar('banca', { length: 40 }).notNull(),
    durationMinutes: integer('duration_minutes').notNull(),
    questionIds: jsonb('question_ids').$type<string[]>().notNull(),
    status: varchar('status', { length: 20 }).notNull().default('IN_PROGRESS'),
    elapsedSeconds: integer('elapsed_seconds'),
    score: integer('score'),
    correctCount: integer('correct_count'),
    totalQuestions: integer('total_questions').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    finishedAt: timestamp('finished_at', { withTimezone: true })
  },
  (table) => [index('mock_exams_status_idx').on(table.status)]
);

export const answerHistory = pgTable(
  'answer_history',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    mockExamId: uuid('mock_exam_id').references(() => mockExams.id, { onDelete: 'set null' }),
    disciplina: varchar('disciplina', { length: 120 }).notNull(),
    assunto: varchar('assunto', { length: 160 }).notNull(),
    selectedOption: varchar('selected_option', { length: 1 }).notNull(),
    isCorrect: boolean('is_correct').notNull(),
    answeredAt: timestamp('answered_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('answer_history_disciplina_assunto_idx').on(table.disciplina, table.assunto),
    index('answer_history_answered_at_idx').on(table.answeredAt)
  ]
);
