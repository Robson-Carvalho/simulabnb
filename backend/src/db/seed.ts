import bcrypt from 'bcryptjs';
import { count } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '../config/database';
import { env } from '../config/env';
import {
  importBnb2022CompleteExam,
  importBnbFgvAnalistaPack
} from '../services/question.service';
import { BNB_ANALISTA_DEV_SYLLABUS } from './bnbSyllabus';
import { disciplines, questions, topics, users } from './schema';

/**
 * Popula a estrutura curricular oficial do Edital BNB (Especialista Tecnico - Analista de Sistemas)
 * e, se o banco de questoes estiver vazio, importa as 120 questoes reais da prova BNB 2022
 * + 25 questoes padrao FGV. NUNCA insere respostas, simulados realizados ou historico ficticio.
 */
export async function seedInitialDataIfEmpty(): Promise<void> {
  if (!isDatabaseConfigured() || !env.SEED_INITIAL_DATA) {
    return;
  }

  const db = getDb();

  const [{ value: userCount }] = await db.select({ value: count() }).from(users);
  if (userCount === 0 && env.NODE_ENV !== 'production') {
    const passwordHash = await bcrypt.hash('SimulaBNB@2027', env.SALT_ROUNDS);
    await db
      .insert(users)
      .values({
        name: 'Candidato BNB TI',
        email: 'estudante@simulabnb.com.br',
        passwordHash,
        role: 'student',
        targetRole: 'Especialista Técnico — Analista de Sistemas (BNB FGV 2027)',
        dailyHoursGoal: 3,
        weeklyQuestionsGoal: 150,
        targetAccuracy: 80
      })
      .onConflictDoNothing();
  }

  const [{ value: disciplineCount }] = await db.select({ value: count() }).from(disciplines);
  if (disciplineCount === 0) {
    console.log('[Seed] Populando edital BNB — Especialista Técnico: Analista de Sistemas...');
    for (const item of BNB_ANALISTA_DEV_SYLLABUS) {
      const [inserted] = await db
        .insert(disciplines)
        .values({
          name: item.name,
          code: item.code,
          examWeight: item.examWeight,
          description: item.description
        })
        .returning();

      if (item.topics.length > 0) {
        await db.insert(topics).values(
          item.topics.map((t) => ({
            disciplineId: inserted.id,
            name: t.name,
            examWeight: t.examWeight
          }))
        );
      }
    }
  }

  const [{ value: questionCount }] = await db.select({ value: count() }).from(questions);
  if (questionCount === 0) {
    console.log('[Seed] Populando banco de questoes com a prova completa BNB 2022 (120 itens) + 25 FGV...');
    const exam2022 = await importBnb2022CompleteExam();
    const fgvPack = await importBnbFgvAnalistaPack();
    console.log(
      `[Seed] ${exam2022.importedCount} questoes reais BNB 2022 + ${fgvPack.importedCount} questoes padrao FGV importadas (0 respostas/simulados ficticios).`
    );
  }
}
