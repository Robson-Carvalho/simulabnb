import { AppError } from '../middlewares/error.middleware';
import type {
  CreateScheduleItemInput,
  UpdateScheduleItemInput
} from '../schemas/schedule.schema';
import {
  disciplinesStore,
  generateId,
  scheduleStore,
  type ScheduleItemRecord
} from './store.service';

export function listScheduleItems(): {
  items: ScheduleItemRecord[];
  summary: {
    totalPlannedMinutes: number;
    completedCount: number;
    totalCount: number;
    targetQuestionsWeek: number;
  };
} {
  const totalPlannedMinutes = scheduleStore.reduce((acc, item) => acc + item.plannedMinutes, 0);
  const completedCount = scheduleStore.filter((item) => item.completed).length;
  const targetQuestionsWeek = scheduleStore.reduce((acc, item) => acc + item.targetQuestions, 0);

  return {
    items: scheduleStore,
    summary: {
      totalPlannedMinutes,
      completedCount,
      totalCount: scheduleStore.length,
      targetQuestionsWeek
    }
  };
}

export function createScheduleItem(input: CreateScheduleItemInput): ScheduleItemRecord {
  const discipline = disciplinesStore.find((d) => d.id === input.disciplineId);
  const disciplineName = input.disciplineName ?? discipline?.name ?? 'Disciplina BNB';

  const created: ScheduleItemRecord = {
    id: generateId('sch'),
    disciplineId: input.disciplineId,
    disciplineName,
    topicName: input.topicName,
    dayOfWeek: input.dayOfWeek,
    plannedMinutes: input.plannedMinutes,
    targetQuestions: input.targetQuestions,
    reviewType: input.reviewType,
    completed: false
  };

  scheduleStore.push(created);
  return created;
}

export function updateScheduleItem(
  id: string,
  input: UpdateScheduleItemInput
): ScheduleItemRecord {
  const item = scheduleStore.find((entry) => entry.id === id);
  if (!item) {
    throw new AppError('Item do cronograma nao encontrado.', 404, 'SCHEDULE_ITEM_NOT_FOUND');
  }

  if (input.completed !== undefined) item.completed = input.completed;
  if (input.plannedMinutes !== undefined) item.plannedMinutes = input.plannedMinutes;
  if (input.targetQuestions !== undefined) item.targetQuestions = input.targetQuestions;
  if (input.reviewType !== undefined) item.reviewType = input.reviewType;

  return item;
}
