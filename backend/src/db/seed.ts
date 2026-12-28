import bcrypt from 'bcryptjs';
import { count } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '../config/database';
import { env } from '../config/env';
import { disciplines, topics, users } from './schema';

/**
 * Popula apenas a estrutura curricular oficial do edital BNB (disciplinas e assuntos)
 * quando o banco estiver vazio. Nunca insere questoes, respostas, simulados ou
 * historicos ficticios que o candidato nao realizou.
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
        name: 'Candidato BNB',
        email: 'estudante@simulabnb.com.br',
        passwordHash,
        role: 'student',
        targetRole: 'Analista Bancário — BNB FGV 2027',
        dailyHoursGoal: 3,
        weeklyQuestionsGoal: 150,
        targetAccuracy: 80
      })
      .onConflictDoNothing();
  }

  const [{ value: disciplineCount }] = await db.select({ value: count() }).from(disciplines);
  if (disciplineCount > 0) {
    return;
  }

  console.log('[Seed] Populando estrutura curricular oficial BNB (FGV 2027)...');

  const insertedDisciplines = await db
    .insert(disciplines)
    .values([
      {
        name: 'Conhecimentos Bancários',
        code: 'CB',
        examWeight: 3.0,
        description:
          'Sistema Financeiro Nacional, BNB, FNE, produtos bancários, lavagem de dinheiro e compliance.'
      },
      {
        name: 'Língua Portuguesa',
        code: 'LP',
        examWeight: 2.0,
        description:
          'Interpretação de texto padrão FGV, reescrita, coesão, coerência e morfossintaxe.'
      },
      {
        name: 'Matemática Financeira',
        code: 'MF',
        examWeight: 2.0,
        description:
          'Juros simples e compostos, taxas equivalentes, sistemas SAC e Price, descontos.'
      },
      {
        name: 'Raciocínio Lógico-Matemático',
        code: 'RLM',
        examWeight: 1.5,
        description: 'Proposições, equivalências lógicas, combinatória e probabilidade.'
      },
      {
        name: 'Informática e Transformação Digital',
        code: 'INFO',
        examWeight: 1.5,
        description: 'Segurança da informação, Open Finance, Pix, nuvem e planilhas eletrônicas.'
      }
    ])
    .returning();

  const discByName = new Map(insertedDisciplines.map((d) => [d.name, d]));

  const cb = discByName.get('Conhecimentos Bancários')!;
  const lp = discByName.get('Língua Portuguesa')!;
  const mf = discByName.get('Matemática Financeira')!;
  const rlm = discByName.get('Raciocínio Lógico-Matemático')!;
  const info = discByName.get('Informática e Transformação Digital')!;

  await db.insert(topics).values([
    { disciplineId: cb.id, name: 'Sistema Financeiro Nacional (CMN, Bacen, CVM)', examWeight: 3.0 },
    { disciplineId: cb.id, name: 'Banco do Nordeste e FNE', examWeight: 3.5 },
    { disciplineId: cb.id, name: 'Prevenção à Lavagem de Dinheiro (PLD/FT)', examWeight: 2.5 },
    {
      disciplineId: cb.id,
      name: 'Garantias do SFN (Aval, Fiança, Hipoteca, Alienação)',
      examWeight: 2.0
    },
    { disciplineId: lp.id, name: 'Interpretação e Inferência Textual FGV', examWeight: 2.5 },
    { disciplineId: lp.id, name: 'Reescrita e Equivalência Semântica', examWeight: 2.0 },
    { disciplineId: lp.id, name: 'Pontuação e Sintaxe do Período Composto', examWeight: 1.5 },
    { disciplineId: mf.id, name: 'Juros Compostos e Taxas Equivalentes', examWeight: 2.5 },
    { disciplineId: mf.id, name: 'Sistemas de Amortização (SAC e Price)', examWeight: 2.0 },
    { disciplineId: rlm.id, name: 'Equivalências e Negações Lógicas', examWeight: 1.5 },
    { disciplineId: rlm.id, name: 'Probabilidade e Análise Combinatória', examWeight: 1.5 },
    { disciplineId: info.id, name: 'Segurança da Informação e Engenharia Social', examWeight: 1.5 },
    { disciplineId: info.id, name: 'Open Finance, Pix e Bancos Digitais', examWeight: 2.0 }
  ]);

  console.log('[Seed] Estrutura curricular BNB pronta (sem dados fictícios de estudo).');
}
