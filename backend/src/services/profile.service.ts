import bcrypt from 'bcryptjs';
import { asc, count, eq } from 'drizzle-orm';
import { getDb } from '../config/database';
import { env } from '../config/env';
import { answerHistory, mockExams, questions, studySchedules, users } from '../db/schema';
import { AppError } from '../middlewares/error.middleware';
import type { ChangePasswordInput, UpdateProfileInput } from '../schemas/profile.schema';

export interface UserProfileDto {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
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

async function resolveActiveUser(userId?: string): Promise<typeof users.$inferSelect> {
  const db = getDb();

  if (userId) {
    const [found] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (found) return found;
  }

  const [firstUser] = await db.select().from(users).orderBy(asc(users.createdAt)).limit(1);
  if (firstUser) return firstUser;

  const passwordHash = await bcrypt.hash('SimulaBNB@2027', env.SALT_ROUNDS);
  const [created] = await db
    .insert(users)
    .values({
      name: 'Candidato BNB',
      email: 'estudante@simulabnb.com.br',
      passwordHash,
      role: 'student',
      targetRole: 'Analista Bancário — BNB FGV 2027',
      dailyHoursGoal: 3,
      weeklyQuestionsGoal: 150,
      targetAccuracy: 80
    })
    .returning();

  return created;
}

async function buildProfileDto(user: typeof users.$inferSelect): Promise<UserProfileDto> {
  const db = getDb();

  const [[{ totalQuestionsBank }], [{ totalAnswered }], [{ completedMockExams }], [{ scheduleBlocksCount }]] =
    await Promise.all([
      db.select({ totalQuestionsBank: count() }).from(questions),
      db.select({ totalAnswered: count() }).from(answerHistory),
      db
        .select({ completedMockExams: count() })
        .from(mockExams)
        .where(eq(mockExams.status, 'COMPLETED')),
      db.select({ scheduleBlocksCount: count() }).from(studySchedules)
    ]);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'student',
    targetRole: user.targetRole,
    examDate: user.examDate ?? null,
    dailyHoursGoal: user.dailyHoursGoal,
    weeklyQuestionsGoal: user.weeklyQuestionsGoal,
    targetAccuracy: user.targetAccuracy,
    bio: user.bio,
    createdAt: user.createdAt.toISOString(),
    stats: {
      totalQuestionsBank,
      totalAnswered,
      completedMockExams,
      scheduleBlocksCount
    }
  };
}

export async function getProfile(userId?: string): Promise<UserProfileDto> {
  const user = await resolveActiveUser(userId);
  return buildProfileDto(user);
}

export async function updateProfile(
  input: UpdateProfileInput,
  userId?: string
): Promise<UserProfileDto> {
  const db = getDb();
  const user = await resolveActiveUser(userId);

  const normalizedExamDate =
    input.examDate === '' ? null : input.examDate !== undefined ? input.examDate : undefined;

  const [updated] = await db
    .update(users)
    .set({
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.targetRole !== undefined ? { targetRole: input.targetRole } : {}),
      ...(normalizedExamDate !== undefined ? { examDate: normalizedExamDate } : {}),
      ...(input.dailyHoursGoal !== undefined ? { dailyHoursGoal: input.dailyHoursGoal } : {}),
      ...(input.weeklyQuestionsGoal !== undefined
        ? { weeklyQuestionsGoal: input.weeklyQuestionsGoal }
        : {}),
      ...(input.targetAccuracy !== undefined ? { targetAccuracy: input.targetAccuracy } : {}),
      ...(input.bio !== undefined ? { bio: input.bio } : {})
    })
    .where(eq(users.id, user.id))
    .returning();

  return buildProfileDto(updated);
}

export async function changePassword(
  input: ChangePasswordInput,
  userId?: string
): Promise<{ message: string }> {
  const db = getDb();
  const user = await resolveActiveUser(userId);

  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError('Senha atual incorreta.', 400, 'INVALID_CURRENT_PASSWORD');
  }

  const newHash = await bcrypt.hash(input.newPassword, env.SALT_ROUNDS);
  await db.update(users).set({ passwordHash: newHash }).where(eq(users.id, user.id));

  return { message: 'Senha atualizada com sucesso.' };
}

export async function clearStudyHistory(): Promise<{
  deletedAnswers: number;
  deletedMockExams: number;
}> {
  const db = getDb();

  return db.transaction(async (tx) => {
    const deletedAnswers = await tx.delete(answerHistory).returning({ id: answerHistory.id });
    const deletedMockExams = await tx.delete(mockExams).returning({ id: mockExams.id });

    return {
      deletedAnswers: deletedAnswers.length,
      deletedMockExams: deletedMockExams.length
    };
  });
}

export async function resetAllStudyData(): Promise<{
  deletedAnswers: number;
  deletedMockExams: number;
  deletedSchedules: number;
  deletedQuestions: number;
}> {
  const db = getDb();

  return db.transaction(async (tx) => {
    const deletedAnswers = await tx.delete(answerHistory).returning({ id: answerHistory.id });
    const deletedMockExams = await tx.delete(mockExams).returning({ id: mockExams.id });
    const deletedSchedules = await tx.delete(studySchedules).returning({ id: studySchedules.id });
    const deletedQuestions = await tx.delete(questions).returning({ id: questions.id });

    return {
      deletedAnswers: deletedAnswers.length,
      deletedMockExams: deletedMockExams.length,
      deletedSchedules: deletedSchedules.length,
      deletedQuestions: deletedQuestions.length
    };
  });
}
