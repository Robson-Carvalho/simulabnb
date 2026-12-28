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
    scheduledTime: row.scheduledTime,
    notes: row.notes,
    completed: row.completed
  };
}

export async function listScheduleItems(): Promise<{
  items: ScheduleItemDto[];
  summary: {
    totalPlannedMinutes: number;
    completedMinutes: number;
    completedCount: number;
    totalCount: number;
    targetQuestionsWeek: number;
  };
  byDiscipline: ScheduleDisciplineAllocation[];
}> {
  const db = getDb();
  const rows = await db
    .select()
    .from(studySchedules)
    .orderBy(asc(studySchedules.scheduledTime), asc(studySchedules.createdAt));

  const items = rows.map(mapScheduleRow);
  const totalPlannedMinutes = items.reduce((acc, item) => acc + item.plannedMinutes, 0);
  const completedMinutes = items
    .filter((item) => item.completed)
    .reduce((acc, item) => acc + item.plannedMinutes, 0);
  const completedCount = items.filter((item) => item.completed).length;
  const targetQuestionsWeek = items.reduce((acc, item) => acc + item.targetQuestions, 0);

  const allocMap = new Map<string, ScheduleDisciplineAllocation>();
  for (const item of items) {
    const existing = allocMap.get(item.disciplineId) ?? {
      disciplineId: item.disciplineId,
      disciplineName: item.disciplineName,
      plannedMinutes: 0,
      completedMinutes: 0,
      targetQuestions: 0,
      blocksCount: 0
    };
    existing.plannedMinutes += item.plannedMinutes;
    if (item.completed) existing.completedMinutes += item.plannedMinutes;
    existing.targetQuestions += item.targetQuestions;
    existing.blocksCount += 1;
    allocMap.set(item.disciplineId, existing);
  }

  return {
    items,
    summary: {
      totalPlannedMinutes,
      completedMinutes,
      completedCount,
      totalCount: items.length,
      targetQuestionsWeek
    },
    byDiscipline: Array.from(allocMap.values()).sort((a, b) => b.plannedMinutes - a.plannedMinutes)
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
      scheduledTime: input.scheduledTime ?? '',
      notes: input.notes ?? '',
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
    .select()
    .from(studySchedules)
    .where(eq(studySchedules.id, id))
    .limit(1);

  if (!existing) {
    throw new AppError('Item do cronograma nao encontrado.', 404, 'SCHEDULE_ITEM_NOT_FOUND');
  }

  let resolvedDisciplineName: string | undefined;
  if (input.disciplineId && input.disciplineId !== existing.disciplineId) {
    const [disc] = await db
      .select()
      .from(disciplines)
      .where(eq(disciplines.id, input.disciplineId))
      .limit(1);
    if (!disc) {
      throw new AppError('Disciplina nao encontrada.', 404, 'DISCIPLINE_NOT_FOUND');
    }
    resolvedDisciplineName = disc.name;
  }

  const [updated] = await db
    .update(studySchedules)
    .set({
      ...(input.disciplineId !== undefined ? { disciplineId: input.disciplineId } : {}),
      ...(resolvedDisciplineName !== undefined ? { disciplineName: resolvedDisciplineName } : {}),
      ...(input.topicName !== undefined ? { topicName: input.topicName } : {}),
      ...(input.dayOfWeek !== undefined ? { dayOfWeek: input.dayOfWeek } : {}),
      ...(input.completed !== undefined ? { completed: input.completed } : {}),
      ...(input.plannedMinutes !== undefined ? { plannedMinutes: input.plannedMinutes } : {}),
      ...(input.targetQuestions !== undefined ? { targetQuestions: input.targetQuestions } : {}),
      ...(input.reviewType !== undefined ? { reviewType: input.reviewType } : {}),
      ...(input.scheduledTime !== undefined ? { scheduledTime: input.scheduledTime } : {}),
      ...(input.notes !== undefined ? { notes: input.notes } : {})
    })
    .where(eq(studySchedules.id, id))
    .returning();

  return mapScheduleRow(updated);
}

export async function deleteScheduleItem(id: string): Promise<{ id: string }> {
  const db = getDb();
  const [deleted] = await db
    .delete(studySchedules)
    .where(eq(studySchedules.id, id))
    .returning({ id: studySchedules.id });

  if (!deleted) {
    throw new AppError('Item do cronograma nao encontrado.', 404, 'SCHEDULE_ITEM_NOT_FOUND');
  }

  return deleted;
}
