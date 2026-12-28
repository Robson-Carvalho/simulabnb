import { AppError } from '../middlewares/error.middleware';
import type {
  CreateDisciplineInput,
  CreateTopicInput,
  UpdateDisciplineInput
} from '../schemas/discipline.schema';
import {
  disciplinesStore,
  generateId,
  questionsStore,
  type DisciplineRecord,
  type TopicRecord
} from './store.service';

export interface DisciplineWithCounts extends DisciplineRecord {
  questionCount: number;
}

export function listDisciplines(): DisciplineWithCounts[] {
  return disciplinesStore.map((discipline) => ({
    ...discipline,
    questionCount: questionsStore.filter(
      (q) => q.disciplina.toLowerCase() === discipline.name.toLowerCase()
    ).length
  }));
}

export function createDiscipline(input: CreateDisciplineInput): DisciplineRecord {
  const duplicate = disciplinesStore.find(
    (d) => d.name.toLowerCase() === input.name.toLowerCase()
  );
  if (duplicate) {
    throw new AppError('Ja existe uma disciplina com este nome.', 409, 'DISCIPLINE_EXISTS');
  }

  const code =
    input.code ??
    input.name
      .split(/\s+/)
      .map((word) => word[0])
      .join('')
      .slice(0, 4)
      .toUpperCase();

  const created: DisciplineRecord = {
    id: generateId('disc'),
    name: input.name,
    code,
    examWeight: input.examWeight,
    description: input.description ?? '',
    topics: []
  };

  disciplinesStore.push(created);
  return created;
}

export function updateDiscipline(id: string, input: UpdateDisciplineInput): DisciplineRecord {
  const discipline = disciplinesStore.find((d) => d.id === id);
  if (!discipline) {
    throw new AppError('Disciplina nao encontrada.', 404, 'DISCIPLINE_NOT_FOUND');
  }

  if (input.name !== undefined) discipline.name = input.name;
  if (input.code !== undefined) discipline.code = input.code;
  if (input.examWeight !== undefined) discipline.examWeight = input.examWeight;
  if (input.description !== undefined) discipline.description = input.description;

  return discipline;
}

export function addTopicToDiscipline(
  disciplineId: string,
  input: CreateTopicInput
): TopicRecord {
  const discipline = disciplinesStore.find((d) => d.id === disciplineId);
  if (!discipline) {
    throw new AppError('Disciplina nao encontrada.', 404, 'DISCIPLINE_NOT_FOUND');
  }

  const duplicate = discipline.topics.find(
    (t) => t.name.toLowerCase() === input.name.toLowerCase()
  );
  if (duplicate) {
    throw new AppError('Este assunto ja esta cadastrado na disciplina.', 409, 'TOPIC_EXISTS');
  }

  const topic: TopicRecord = {
    id: generateId('top'),
    disciplineId,
    name: input.name,
    examWeight: input.examWeight
  };

  discipline.topics.push(topic);
  return topic;
}

export function ensureDisciplineAndTopic(disciplineName: string, topicName: string): void {
  let discipline = disciplinesStore.find(
    (d) => d.name.toLowerCase() === disciplineName.toLowerCase()
  );

  if (!discipline) {
    discipline = createDiscipline({
      name: disciplineName,
      examWeight: 1
    });
  }

  const topicExists = discipline.topics.some(
    (t) => t.name.toLowerCase() === topicName.toLowerCase()
  );

  if (!topicExists) {
    discipline.topics.push({
      id: generateId('top'),
      disciplineId: discipline.id,
      name: topicName,
      examWeight: 1
    });
  }
}
