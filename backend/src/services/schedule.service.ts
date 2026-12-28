import { asc, eq } from 'drizzle-orm';
import { getDb } from '../config/database';
import { disciplines, studySchedules } from '../db/schema';
import { AppError } from '../middlewares/error.middleware';
import type {
  CreateScheduleItemInput,
  UpdateScheduleItemInput
} from '../schemas/schedule.schema';

export interface ScheduleItemDto {
  id: string;
  disciplineId: string;
  disciplineName: string;
  topicName: string;
  dayOfWeek: 'SEGUNDA' | 'TERCA' | 'QUARTA' | 'QUINTA' | 'SEXTA' | 'SABADO' | 'DOMINGO';
  plannedMinutes: number;
  targetQuestions: number;
  reviewType: 'TEORIA' | 'QUESTOES' | 'REVISAO_24H' | 'REVISAO_7D' | 'SIMULADO';
  completed: boolean;
}

function mapScheduleRow(row: typeof studySchedules.$inferSelect): ScheduleItemDto {
  return {
    id: row.id,
    disciplineId: row.disciplineId,
    disciplineName: row.disciplineName,
    topicName: row.topicName,
    dayOfWeek: row.dayOfWeek as ScheduleItemDto['dayOfWeek'],
    plannedMinutes: row.plannedMinutes,
    targetQuestions: row.targetQuestions,
    reviewType: row.reviewType as ScheduleItemDto['reviewType'],
    completed: row.completed
  };
}

export async function listScheduleItems(): Promise<{
  items: ScheduleItemDto[];
  summary: {
    totalPlannedMinutes: number;
    completedCount: number;
    totalCount: number;
    targetQuestionsWeek: number;
  };
}> {
  const db = getDb();
  const rows = await db
    .select()
    .from(studySchedules)
    .orderBy(asc(studySchedules.createdAt));

  const items = rows.map(mapScheduleRow);
  const totalPlannedMinutes = items.reduce((acc, item) => acc + item.plannedMinutes, 0);
  const completedCount = items.filter((item) => item.completed).length;
  const targetQuestionsWeek = items.reduce((acc, item) => acc + item.targetQuestions, 0);

  return {
    items,
    summary: {
      totalPlannedMinutes,
      completedCount,
      totalCount: items.length,
      targetQuestionsWeek
    }
  };
}

export async function createScheduleItem(
  input: CreateScheduleItemInput
): Promise<ScheduleItemDto> {
  const db = getDb();

  const [discipline] = await db
    .select()
    .from(disciplines)
    .where(eq(disciplines.id, input.disciplineId))
    .limit(1);

  if (!discipline) {
    throw new AppError('Disciplina nao encontrada para o cronograma.', 404, 'DISCIPLINE_NOT_FOUND');
  }

  const [created] = await db
    .insert(studySchedules)
    .values({
      disciplineId: discipline.id,
      disciplineName: input.disciplineName ?? discipline.name,
      topicName: input.topicName,
      dayOfWeek: input.dayOfWeek,
      plannedMinutes: input.plannedMinutes,
      targetQuestions: input.targetQuestions,
      reviewType: input.reviewType,
      completed: false
    })
    .returning();

  return mapScheduleRow(created);
}

export async function updateScheduleItem(
  id: string,
  input: UpdateScheduleItemInput
): Promise<ScheduleItemDto> {
  const db = getDb();

  const [existing] = await db
    .select({ id: studySchedules.id })
    .from(studySchedules)
    .where(eq(studySchedules.id, id))
    .limit(1);

  if (!existing) {
    throw new AppError('Item do cronograma nao encontrado.', 404, 'SCHEDULE_ITEM_NOT_FOUND');
  }

  const [updated] = await db
    .update(studySchedules)
    .set({
      ...(input.completed !== undefined ? { completed: input.completed } : {}),
      ...(input.plannedMinutes !== undefined ? { plannedMinutes: input.plannedMinutes } : {}),
      ...(input.targetQuestions !== undefined ? { targetQuestions: input.targetQuestions } : {}),
      ...(input.reviewType !== undefined ? { reviewType: input.reviewType } : {})
    })
    .where(eq(studySchedules.id, id))
    .returning();

  return mapScheduleRow(updated);
}
