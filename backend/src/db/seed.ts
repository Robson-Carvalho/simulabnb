import bcrypt from 'bcryptjs';
import { count } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '../config/database';
import { env } from '../config/env';
import {
  answerHistory,
  disciplines,
  mockExams,
  questions,
  studySchedules,
  topics,
  users
} from './schema';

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
        name: 'Robson Carvalho de Souza',
        email: 'robsoncarvalho.tech@gmail.com',
        passwordHash,
        role: 'student'
      })
      .onConflictDoNothing();
  }

  const [{ value: disciplineCount }] = await db.select({ value: count() }).from(disciplines);
  if (disciplineCount > 0) {
    return;
  }

  console.log('[Seed] Populando estrutura inicial BNB (FGV 2027)...');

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

  const insertedTopics = await db
    .insert(topics)
    .values([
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
    ])
    .returning();

  const topicByName = new Map(insertedTopics.map((t) => [t.name, t]));

  const insertedQuestions = await db
    .insert(questions)
    .values([
      {
        disciplineId: cb.id,
        topicId: topicByName.get('Banco do Nordeste e FNE')!.id,
        disciplina: cb.name,
        assunto: 'Banco do Nordeste e FNE',
        banca: 'FGV',
        ano: 2024,
        enunciado:
          'O Fundo Constitucional de Financiamento do Nordeste (FNE), administrado pelo Banco do Nordeste do Brasil (BNB), tem como objetivo contribuir para o desenvolvimento econômico e social da Região Nordeste. Em relação às diretrizes operacionais do FNE, assinale a alternativa correta.',
        alternativaA:
          'Os recursos do FNE destinam-se exclusivamente a grandes empresas industriais exportadoras.',
        alternativaB:
          'O FNE concede tratamento preferencial às atividades produtivas de pequenos e miniprodutores rurais e de pequenas e microempresas.',
        alternativaC:
          'A gestão operacional do FNE é compartilhada em partes iguais entre o BNDES e a Caixa Econômica Federal.',
        alternativaD:
          'Os financiamentos com recursos do FNE são vedados para municípios inseridos na área do semiárido.',
        alternativaE:
          'O FNE atua apenas em operações de curto prazo para capital de giro não associado a investimento.',
        gabarito: 'B',
        comentario:
          'Conforme a Lei nº 7.827/1989, o FNE prevê tratamento preferencial a mini e pequenos produtores rurais, bem como a micro e pequenas empresas, além de destinar parcela significativa de recursos ao semiárido.',
        dificuldade: 'MEDIA',
        origem: 'REAL'
      },
      {
        disciplineId: cb.id,
        topicId: topicByName.get('Sistema Financeiro Nacional (CMN, Bacen, CVM)')!.id,
        disciplina: cb.name,
        assunto: 'Sistema Financeiro Nacional (CMN, Bacen, CVM)',
        banca: 'FGV',
        ano: 2025,
        enunciado:
          'No âmbito do Sistema Financeiro Nacional (SFN), a autonomia operacional do Banco Central do Brasil (Lei Complementar nº 179/2021) estabeleceu como objetivo fundamental da autarquia:',
        alternativaA:
          'Fomentar o crédito habitacional subsidiado para famílias de baixa renda.',
        alternativaB:
          'Assegurar a estabilidade de preços, podendo também zelar pela estabilidade do sistema financeiro e fomentar o pleno emprego, sem prejuízo do objetivo principal.',
        alternativaC:
          'Formular a política tributária federal e definir as alíquotas do IOF.',
        alternativaD:
          'Fiscalizar exclusivamente as sociedades anônimas de capital aberto negociadas em bolsa.',
        alternativaE:
          'Substituir o Conselho Monetário Nacional como órgão máximo normativo do SFN.',
        gabarito: 'B',
        comentario:
          'A LC nº 179/2021 define a estabilidade de preços como objetivo fundamental do BCB e, sem prejuízo deste, zelar pela estabilidade e eficiência do sistema financeiro, suavizar flutuações do nível de atividade econômica e fomentar o pleno emprego.',
        dificuldade: 'FACIL',
        origem: 'REAL'
      },
      {
        disciplineId: cb.id,
        topicId: topicByName.get('Prevenção à Lavagem de Dinheiro (PLD/FT)')!.id,
        disciplina: cb.name,
        assunto: 'Prevenção à Lavagem de Dinheiro (PLD/FT)',
        banca: 'FGV',
        ano: 2026,
        enunciado:
          'Durante o atendimento em uma agência do BNB, um cliente recusa-se reiteradamente a atualizar dados cadastrais sobre a origem de recursos movimentados em espécie, incompatíveis com sua capacidade financeira declarada. De acordo com a Lei nº 9.613/1998 e normas do Banco Central, a instituição financeira deve:',
        alternativaA:
          'Informar imediatamente ao cliente que sua operação será reportada ao COAF para que ele apresente defesa prévia.',
        alternativaB:
          'Encerrar o atendimento sem qualquer registro interno, por se tratar de sigilo bancário absoluto.',
        alternativaC:
          'Comunicar a operação suspeita ao COAF no prazo legal, abstendo-se de dar ciência de tal ato a qualquer pessoa, inclusive àquela a qual se refira a informação.',
        alternativaD:
          'Bloquear judicialmente o saldo em conta-corrente sem ordem de autoridade competente.',
        alternativaE:
          'Aguardar o fechamento do exercício anual para consolidar os indícios em relatório único.',
        gabarito: 'C',
        comentario:
          'A Lei nº 9.613/1998 determina que comunicações ao COAF sejam feitas em sigilo (proibição de tipping-off), sem ciência ao cliente, e com proteção contra responsabilidade civil ou administrativa quando feitas de boa-fé.',
        dificuldade: 'MEDIA',
        origem: 'INEDITA'
      },
      {
        disciplineId: lp.id,
        topicId: topicByName.get('Interpretação e Inferência Textual FGV')!.id,
        disciplina: lp.name,
        assunto: 'Interpretação e Inferência Textual FGV',
        banca: 'FGV',
        ano: 2025,
        enunciado:
          'Observe a frase: "Embora o acesso ao microcrédito produtivo orientado tenha crescido no semiárido, a educação financeira dos empreendedores ainda demanda acompanhamento contínuo." A oração introduzida por "Embora" estabelece com a oração principal uma relação lógico-semântica de:',
        alternativaA: 'Causa e consequência direta.',
        alternativaB: 'Condição indispensável à realização do fato principal.',
        alternativaC:
          'Concessão, indicando um fato real que não impede a ocorrência do que se declara na oração principal.',
        alternativaD: 'Finalidade, explicitando o objetivo do acompanhamento contínuo.',
        alternativaE: 'Proporcionalidade simultânea entre dois fenômenos.',
        gabarito: 'C',
        comentario:
          '"Embora" é conjunção subordinativa concessiva clássica cobrada pela FGV: apresenta um argumento favorável contrário que não anula o fato principal.',
        dificuldade: 'FACIL',
        origem: 'INEDITA'
      },
      {
        disciplineId: mf.id,
        topicId: topicByName.get('Sistemas de Amortização (SAC e Price)')!.id,
        disciplina: mf.name,
        assunto: 'Sistemas de Amortização (SAC e Price)',
        banca: 'Cesgranrio',
        ano: 2024,
        enunciado:
          'Um empréstimo de R$ 120.000,00 foi contratado pelo Sistema de Amortização Constante (SAC) para pagamento em 24 prestações mensais, à taxa de juros compostos de 1% ao mês. O valor da segunda prestação será de:',
        alternativaA: 'R$ 5.000,00',
        alternativaB: 'R$ 6.150,00',
        alternativaC: 'R$ 6.200,00',
        alternativaD: 'R$ 6.100,00',
        alternativaE: 'R$ 5.950,00',
        gabarito: 'B',
        comentario:
          'No SAC, a amortização mensal é constante: A = 120.000 / 24 = R$ 5.000,00. Após a 1ª parcela, o saldo devedor cai para R$ 115.000,00. Juros da 2ª = 1% de 115.000 = R$ 1.150,00. Logo, P2 = R$ 6.150,00.',
        dificuldade: 'MEDIA',
        origem: 'REAL'
      },
      {
        disciplineId: rlm.id,
        topicId: topicByName.get('Equivalências e Negações Lógicas')!.id,
        disciplina: rlm.name,
        assunto: 'Equivalências e Negações Lógicas',
        banca: 'FGV',
        ano: 2024,
        enunciado:
          'Considere a proposição: "Se o projeto atende aos critérios socioambientais do BNB, então o crédito é aprovado." Uma proposição logicamente equivalente é:',
        alternativaA:
          'Se o crédito é aprovado, então o projeto atende aos critérios socioambientais do BNB.',
        alternativaB:
          'Se o projeto não atende aos critérios socioambientais do BNB, então o crédito não é aprovado.',
        alternativaC:
          'O projeto não atende aos critérios socioambientais do BNB ou o crédito é aprovado.',
        alternativaD:
          'O projeto atende aos critérios socioambientais do BNB e o crédito não é aprovado.',
        alternativaE:
          'O crédito não é aprovado e o projeto não atende aos critérios socioambientais do BNB.',
        gabarito: 'C',
        comentario:
          'A condicional P -> Q possui duas equivalências clássicas na FGV: a contrapositiva (~Q -> ~P) e a disjunção (~P v Q). A alternativa C corresponde exatamente a ~P v Q.',
        dificuldade: 'DIFICIL',
        origem: 'INEDITA'
      },
      {
        disciplineId: info.id,
        topicId: topicByName.get('Open Finance, Pix e Bancos Digitais')!.id,
        disciplina: info.name,
        assunto: 'Open Finance, Pix e Bancos Digitais',
        banca: 'Cesgranrio',
        ano: 2024,
        enunciado:
          'No ecossistema do Open Finance regulado pelo Banco Central do Brasil, o compartilhamento de dados cadastrais e transacionais de um cliente entre instituições participantes exige:',
        alternativaA:
          'Apenas solicitação unilateral da instituição receptora, dispensando autorização do cliente.',
        alternativaB:
          'Consentimento prévio, expresso, com finalidade determinada e prazo de validade definido pelo próprio cliente.',
        alternativaC:
          'Aprovação prévia do Conselho Monetário Nacional para cada operação individual.',
        alternativaD: 'Pagamento obrigatório de tarifa regulada de portabilidade de dados.',
        alternativaE: 'Encerramento prévio da conta na instituição transmissora dos dados.',
        gabarito: 'B',
        comentario:
          'O princípio central do Open Finance é a titularidade dos dados pelo cliente, exigindo consentimento explícito, revogável a qualquer momento e com escopo e prazo definidos.',
        dificuldade: 'FACIL',
        origem: 'REAL'
      }
    ])
    .returning();

  await db.insert(studySchedules).values([
    {
      disciplineId: cb.id,
      disciplineName: cb.name,
      topicName: 'Banco do Nordeste e FNE',
      dayOfWeek: 'SEGUNDA',
      plannedMinutes: 90,
      targetQuestions: 30,
      reviewType: 'QUESTOES',
      completed: true
    },
    {
      disciplineId: lp.id,
      disciplineName: lp.name,
      topicName: 'Interpretação e Inferência Textual FGV',
      dayOfWeek: 'TERCA',
      plannedMinutes: 75,
      targetQuestions: 25,
      reviewType: 'QUESTOES',
      completed: true
    },
    {
      disciplineId: mf.id,
      disciplineName: mf.name,
      topicName: 'Sistemas de Amortização (SAC e Price)',
      dayOfWeek: 'QUARTA',
      plannedMinutes: 90,
      targetQuestions: 20,
      reviewType: 'REVISAO_7D',
      completed: false
    },
    {
      disciplineId: cb.id,
      disciplineName: cb.name,
      topicName: 'Prevenção à Lavagem de Dinheiro (PLD/FT)',
      dayOfWeek: 'QUINTA',
      plannedMinutes: 60,
      targetQuestions: 25,
      reviewType: 'REVISAO_24H',
      completed: false
    },
    {
      disciplineId: rlm.id,
      disciplineName: rlm.name,
      topicName: 'Equivalências e Negações Lógicas',
      dayOfWeek: 'SEXTA',
      plannedMinutes: 60,
      targetQuestions: 20,
      reviewType: 'TEORIA',
      completed: false
    },
    {
      disciplineId: cb.id,
      disciplineName: cb.name,
      topicName: 'Simulado Integrado BNB FGV',
      dayOfWeek: 'SABADO',
      plannedMinutes: 150,
      targetQuestions: 60,
      reviewType: 'SIMULADO',
      completed: false
    }
  ]);

  const fgvQuestions = insertedQuestions.filter((q) => q.banca === 'FGV');
  if (fgvQuestions.length > 0) {
    await db.insert(mockExams).values({
      title: 'Simulado Diagnóstico BNB — FGV 2027 (#01)',
      banca: 'FGV',
      durationMinutes: 45,
      questionIds: fgvQuestions.map((q) => q.id),
      status: 'COMPLETED',
      elapsedSeconds: 1920,
      score: 80,
      correctCount: Math.max(1, fgvQuestions.length - 1),
      totalQuestions: fgvQuestions.length,
      finishedAt: new Date()
    });
  }

  const [q1, q2, q3, q4, q5, q6, q7] = insertedQuestions;
  if (q1 && q2 && q3 && q4 && q5 && q6 && q7) {
    await db.insert(answerHistory).values([
      { questionId: q1.id, disciplina: q1.disciplina, assunto: q1.assunto, selectedOption: 'B', isCorrect: true },
      { questionId: q2.id, disciplina: q2.disciplina, assunto: q2.assunto, selectedOption: 'B', isCorrect: true },
      { questionId: q3.id, disciplina: q3.disciplina, assunto: q3.assunto, selectedOption: 'A', isCorrect: false },
      { questionId: q4.id, disciplina: q4.disciplina, assunto: q4.assunto, selectedOption: 'C', isCorrect: true },
      { questionId: q5.id, disciplina: q5.disciplina, assunto: q5.assunto, selectedOption: 'C', isCorrect: false },
      { questionId: q5.id, disciplina: q5.disciplina, assunto: q5.assunto, selectedOption: 'B', isCorrect: true },
      { questionId: q6.id, disciplina: q6.disciplina, assunto: q6.assunto, selectedOption: 'B', isCorrect: false },
      { questionId: q6.id, disciplina: q6.disciplina, assunto: q6.assunto, selectedOption: 'A', isCorrect: false },
      { questionId: q7.id, disciplina: q7.disciplina, assunto: q7.assunto, selectedOption: 'B', isCorrect: true }
    ]);
  }

  console.log('[Seed] Dados iniciais BNB populados com sucesso.');
}
