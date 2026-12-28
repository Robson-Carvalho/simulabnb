import { and, asc, count, eq, ilike } from 'drizzle-orm';
import { getDb, type AppDatabase } from '../config/database';
import { BNB_ANALISTA_DEV_SYLLABUS } from '../db/bnbSyllabus';
import { disciplines, questions, topics } from '../db/schema';
import { AppError } from '../middlewares/error.middleware';
import type {
  CreateDisciplineInput,
  CreateTopicInput,
  UpdateDisciplineInput
} from '../schemas/discipline.schema';

export interface TopicDto {
  id: string;
  disciplineId: string;
  name: string;
  examWeight: number;
}

export interface DisciplineWithCounts {
  id: string;
  name: string;
  code: string;
  examWeight: number;
  description: string;
  topics: TopicDto[];
  questionCount: number;
}

type DbExecutor = Pick<AppDatabase, 'select' | 'insert'>;

function buildDisciplineCode(name: string, explicitCode?: string): string {
  if (explicitCode) return explicitCode.toUpperCase();
  return name
    .split(/\s+/)
    .map((word) => word[0] ?? '')
    .join('')
    .slice(0, 4)
    .toUpperCase();
}

export async function listDisciplines(): Promise<DisciplineWithCounts[]> {
  const db = getDb();

  const [allDisciplines, allTopics, questionCounts] = await Promise.all([
    db.select().from(disciplines).orderBy(asc(disciplines.name)),
    db.select().from(topics).orderBy(asc(topics.name)),
    db
      .select({
        disciplineId: questions.disciplineId,
        total: count()
      })
      .from(questions)
      .groupBy(questions.disciplineId)
  ]);

  const countMap = new Map(questionCounts.map((row) => [row.disciplineId, row.total]));
  const topicsByDiscipline = new Map<string, TopicDto[]>();

  for (const topic of allTopics) {
    const list = topicsByDiscipline.get(topic.disciplineId) ?? [];
    list.push({
      id: topic.id,
      disciplineId: topic.disciplineId,
      name: topic.name,
      examWeight: topic.examWeight
    });
    topicsByDiscipline.set(topic.disciplineId, list);
  }

  return allDisciplines.map((d) => ({
    id: d.id,
    name: d.name,
    code: d.code,
    examWeight: d.examWeight,
    description: d.description,
    topics: topicsByDiscipline.get(d.id) ?? [],
    questionCount: countMap.get(d.id) ?? 0
  }));
}

export async function createDiscipline(input: CreateDisciplineInput): Promise<DisciplineWithCounts> {
  const db = getDb();

  const [existing] = await db
    .select({ id: disciplines.id })
    .from(disciplines)
    .where(ilike(disciplines.name, input.name))
    .limit(1);

  if (existing) {
    throw new AppError('Ja existe uma disciplina com este nome.', 409, 'DISCIPLINE_EXISTS');
  }

  const [created] = await db
    .insert(disciplines)
    .values({
      name: input.name,
      code: buildDisciplineCode(input.name, input.code),
      examWeight: input.examWeight,
      description: input.description ?? ''
    })
    .returning();

  return {
    id: created.id,
    name: created.name,
    code: created.code,
    examWeight: created.examWeight,
    description: created.description,
    topics: [],
    questionCount: 0
  };
}

export async function updateDiscipline(
  id: string,
  input: UpdateDisciplineInput
): Promise<DisciplineWithCounts> {
  const db = getDb();

  const [existing] = await db
    .select()
    .from(disciplines)
    .where(eq(disciplines.id, id))
    .limit(1);

  if (!existing) {
    throw new AppError('Disciplina nao encontrada.', 404, 'DISCIPLINE_NOT_FOUND');
  }

  const [updated] = await db
    .update(disciplines)
    .set({
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.code !== undefined ? { code: input.code } : {}),
      ...(input.examWeight !== undefined ? { examWeight: input.examWeight } : {}),
      ...(input.description !== undefined ? { description: input.description } : {})
    })
    .where(eq(disciplines.id, id))
    .returning();

  const [discTopics, [{ total }]] = await Promise.all([
    db.select().from(topics).where(eq(topics.disciplineId, id)).orderBy(asc(topics.name)),
    db.select({ total: count() }).from(questions).where(eq(questions.disciplineId, id))
  ]);

  return {
    id: updated.id,
    name: updated.name,
    code: updated.code,
    examWeight: updated.examWeight,
    description: updated.description,
    topics: discTopics.map((t) => ({
      id: t.id,
      disciplineId: t.disciplineId,
      name: t.name,
      examWeight: t.examWeight
    })),
    questionCount: total
  };
}

export async function addTopicToDiscipline(
  disciplineId: string,
  input: CreateTopicInput
): Promise<TopicDto> {
  const db = getDb();

  const [discipline] = await db
    .select({ id: disciplines.id })
    .from(disciplines)
    .where(eq(disciplines.id, disciplineId))
    .limit(1);

  if (!discipline) {
    throw new AppError('Disciplina nao encontrada.', 404, 'DISCIPLINE_NOT_FOUND');
  }

  const [duplicate] = await db
    .select({ id: topics.id })
    .from(topics)
    .where(and(eq(topics.disciplineId, disciplineId), ilike(topics.name, input.name)))
    .limit(1);

  if (duplicate) {
    throw new AppError('Este assunto ja esta cadastrado na disciplina.', 409, 'TOPIC_EXISTS');
  }

  const [created] = await db
    .insert(topics)
    .values({
      disciplineId,
      name: input.name,
      examWeight: input.examWeight
    })
    .returning();

  return {
    id: created.id,
    disciplineId: created.disciplineId,
    name: created.name,
    examWeight: created.examWeight
  };
}

export async function ensureDisciplineAndTopic(
  disciplineName: string,
  topicName: string,
  executor?: DbExecutor
): Promise<{ disciplineId: string; topicId: string }> {
  const db = executor ?? getDb();

  let [discipline] = await db
    .select()
    .from(disciplines)
    .where(ilike(disciplines.name, disciplineName))
    .limit(1);

  if (!discipline) {
    [discipline] = await db
      .insert(disciplines)
      .values({
        name: disciplineName,
        code: buildDisciplineCode(disciplineName),
        examWeight: 1,
        description: ''
      })
      .returning();
  }

  let [topic] = await db
    .select()
    .from(topics)
    .where(and(eq(topics.disciplineId, discipline.id), ilike(topics.name, topicName)))
    .limit(1);

  if (!topic) {
    [topic] = await db
      .insert(topics)
      .values({
        disciplineId: discipline.id,
        name: topicName,
        examWeight: 1
      })
      .returning();
  }

  return {
    disciplineId: discipline.id,
    topicId: topic.id
  };
}

export async function applyBnbAnalistaSyllabus(removeUnusedLegacy = true): Promise<{
  disciplinesSynced: number;
  topicsSynced: number;
  removedUnusedDisciplines: number;
}> {
  const db = getDb();

  return db.transaction(async (tx) => {
    let disciplinesSynced = 0;
    let topicsSynced = 0;

    const officialNames = new Set(
      BNB_ANALISTA_DEV_SYLLABUS.map((item) => item.name.toLowerCase())
    );

    for (const def of BNB_ANALISTA_DEV_SYLLABUS) {
      let [existingDisc] = await tx
        .select()
        .from(disciplines)
        .where(ilike(disciplines.name, def.name))
        .limit(1);

      if (!existingDisc) {
        [existingDisc] = await tx
          .insert(disciplines)
          .values({
            name: def.name,
            code: def.code,
            examWeight: def.examWeight,
            description: def.description
          })
          .returning();
      } else {
        [existingDisc] = await tx
          .update(disciplines)
          .set({
            code: def.code,
            examWeight: def.examWeight,
            description: def.description
          })
          .where(eq(disciplines.id, existingDisc.id))
          .returning();
      }
      disciplinesSynced += 1;

      for (const topicDef of def.topics) {
        const [existingTopic] = await tx
          .select({ id: topics.id })
          .from(topics)
          .where(and(eq(topics.disciplineId, existingDisc.id), ilike(topics.name, topicDef.name)))
          .limit(1);

        if (!existingTopic) {
          await tx.insert(topics).values({
            disciplineId: existingDisc.id,
            name: topicDef.name,
            examWeight: topicDef.examWeight
          });
        } else {
          await tx
            .update(topics)
            .set({ examWeight: topicDef.examWeight })
            .where(eq(topics.id, existingTopic.id));
        }
        topicsSynced += 1;
      }
    }

    let removedUnusedDisciplines = 0;
    if (removeUnusedLegacy) {
      const allDiscs = await tx.select().from(disciplines);
      for (const disc of allDiscs) {
        if (officialNames.has(disc.name.toLowerCase())) continue;
        const [{ total }] = await tx
          .select({ total: count() })
          .from(questions)
          .where(eq(questions.disciplineId, disc.id));
        if (total === 0) {
          await tx.delete(disciplines).where(eq(disciplines.id, disc.id));
          removedUnusedDisciplines += 1;
        }
      }
    }

    return {
      disciplinesSynced,
      topicsSynced,
      removedUnusedDisciplines
    };
  });
}
