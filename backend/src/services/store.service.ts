import crypto from 'node:crypto';
import type { QuestionImportRow } from '../schemas/question.schema';

export interface TopicRecord {
  id: string;
  disciplineId: string;
  name: string;
  examWeight: number;
}

export interface DisciplineRecord {
  id: string;
  name: string;
  code: string;
  examWeight: number;
  description: string;
  topics: TopicRecord[];
}

export interface QuestionRecord extends QuestionImportRow {
  id: string;
  createdAt: string;
}

export interface ScheduleItemRecord {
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

export interface AnswerHistoryRecord {
  id: string;
  questionId: string;
  disciplina: string;
  assunto: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | 'E';
  isCorrect: boolean;
  answeredAt: string;
}

export interface MockExamRecord {
  id: string;
  title: string;
  banca: string;
  durationMinutes: number;
  questionIds: string[];
  status: 'IN_PROGRESS' | 'COMPLETED';
  createdAt: string;
  finishedAt?: string;
  elapsedSeconds?: number;
  score?: number;
  correctCount?: number;
  totalQuestions: number;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin';
  createdAt: string;
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export const disciplinesStore: DisciplineRecord[] = [
  {
    id: 'disc_cb',
    name: 'Conhecimentos Bancários',
    code: 'CB',
    examWeight: 3.0,
    description: 'Sistema Financeiro Nacional, BNB, FNE, produtos bancários, lavagem de dinheiro e compliance.',
    topics: [
      { id: 'top_sfn', disciplineId: 'disc_cb', name: 'Sistema Financeiro Nacional (CMN, Bacen, CVM)', examWeight: 3.0 },
      { id: 'top_fne', disciplineId: 'disc_cb', name: 'Banco do Nordeste e FNE', examWeight: 3.5 },
      { id: 'top_pld', disciplineId: 'disc_cb', name: 'Prevenção à Lavagem de Dinheiro (PLD/FT)', examWeight: 2.5 },
      { id: 'top_garantias', disciplineId: 'disc_cb', name: 'Garantias do SFN (Aval, Fiança, Hipoteca, Alienação)', examWeight: 2.0 }
    ]
  },
  {
    id: 'disc_lp',
    name: 'Língua Portuguesa',
    code: 'LP',
    examWeight: 2.0,
    description: 'Interpretação de texto padrão FGV, reescrita, coesão, coerência e morfossintaxe.',
    topics: [
      { id: 'top_interp', disciplineId: 'disc_lp', name: 'Interpretação e Inferência Textual FGV', examWeight: 2.5 },
      { id: 'top_reescrita', disciplineId: 'disc_lp', name: 'Reescrita e Equivalência Semântica', examWeight: 2.0 },
      { id: 'top_pontuacao', disciplineId: 'disc_lp', name: 'Pontuação e Sintaxe do Período Composto', examWeight: 1.5 }
    ]
  },
  {
    id: 'disc_mf',
    name: 'Matemática Financeira',
    code: 'MF',
    examWeight: 2.0,
    description: 'Juros simples e compostos, taxas equivalentes, sistemas SAC e Price, descontos.',
    topics: [
      { id: 'top_juros', disciplineId: 'disc_mf', name: 'Juros Compostos e Taxas Equivalentes', examWeight: 2.5 },
      { id: 'top_amort', disciplineId: 'disc_mf', name: 'Sistemas de Amortização (SAC e Price)', examWeight: 2.0 }
    ]
  },
  {
    id: 'disc_rlm',
    name: 'Raciocínio Lógico-Matemático',
    code: 'RLM',
    examWeight: 1.5,
    description: 'Proposições, equivalências lógicas, combinatória e probabilidade.',
    topics: [
      { id: 'top_equiv', disciplineId: 'disc_rlm', name: 'Equivalências e Negações Lógicas', examWeight: 1.5 },
      { id: 'top_prob', disciplineId: 'disc_rlm', name: 'Probabilidade e Análise Combinatória', examWeight: 1.5 }
    ]
  },
  {
    id: 'disc_info',
    name: 'Informática e Transformação Digital',
    code: 'INFO',
    examWeight: 1.5,
    description: 'Segurança da informação, Open Finance, Pix, nuvem e planilhas eletrônicas.',
    topics: [
      { id: 'top_seg', disciplineId: 'disc_info', name: 'Segurança da Informação e Engenharia Social', examWeight: 1.5 },
      { id: 'top_open', disciplineId: 'disc_info', name: 'Open Finance, Pix e Bancos Digitais', examWeight: 2.0 }
    ]
  }
];

export const questionsStore: QuestionRecord[] = [
  {
    id: 'q_001',
    disciplina: 'Conhecimentos Bancários',
    assunto: 'Banco do Nordeste e FNE',
    banca: 'FGV',
    ano: 2024,
    enunciado:
      'O Fundo Constitucional de Financiamento do Nordeste (FNE), administrado pelo Banco do Nordeste do Brasil (BNB), tem como objetivo contribuir para o desenvolvimento econômico e social da Região Nordeste. Em relação às diretrizes operacionais do FNE, assinale a alternativa correta.',
    alternativa_a: 'Os recursos do FNE destinam-se exclusivamente a grandes empresas industriais exportadoras.',
    alternativa_b: 'O FNE concede tratamento preferencial às atividades produtivas de pequenos e miniprodutores rurais e de pequenas e microempresas.',
    alternativa_c: 'A gestão operacional do FNE é compartilhada em partes iguais entre o BNDES e a Caixa Econômica Federal.',
    alternativa_d: 'Os financiamentos com recursos do FNE são vedados para municípios inseridos na área do semiárido.',
    alternativa_e: 'O FNE atua apenas em operações de curto prazo para capital de giro não associado a investimento.',
    gabarito: 'B',
    comentario:
      'Conforme a Lei nº 7.827/1989, o FNE prevê tratamento preferencial a mini e pequenos produtores rurais, bem como a micro e pequenas empresas, além de destinar parcela significativa de recursos ao semiárido.',
    dificuldade: 'MEDIA',
    origem: 'REAL',
    createdAt: '2026-12-01T10:00:00.000Z'
  },
  {
    id: 'q_002',
    disciplina: 'Conhecimentos Bancários',
    assunto: 'Sistema Financeiro Nacional (CMN, Bacen, CVM)',
    banca: 'FGV',
    ano: 2025,
    enunciado:
      'No âmbito do Sistema Financeiro Nacional (SFN), a autonomia operacional do Banco Central do Brasil (Lei Complementar nº 179/2021) estabeleceu como objetivo fundamental da autarquia:',
    alternativa_a: 'Fomentar o crédito habitacional subsidiado para famílias de baixa renda.',
    alternativa_b: 'Assegurar a estabilidade de preços, podendo também zelar pela estabilidade do sistema financeiro e fomentar o pleno emprego, sem prejuízo do objetivo principal.',
    alternativa_c: 'Formular a política tributária federal e definir as alíquotas do IOF.',
    alternativa_d: 'Fiscalizar exclusivamente as sociedades anônimas de capital aberto negociadas em bolsa.',
    alternativa_e: 'Substituir o Conselho Monetário Nacional como órgão máximo normativo do SFN.',
    gabarito: 'B',
    comentario:
      'A LC nº 179/2021 define a estabilidade de preços como objetivo fundamental do BCB e, sem prejuízo deste, zelar pela estabilidade e eficiência do sistema financeiro, suavizar flutuações do nível de atividade econômica e fomentar o pleno emprego.',
    dificuldade: 'FACIL',
    origem: 'REAL',
    createdAt: '2026-12-02T10:00:00.000Z'
  },
  {
    id: 'q_003',
    disciplina: 'Conhecimentos Bancários',
    assunto: 'Prevenção à Lavagem de Dinheiro (PLD/FT)',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Durante o atendimento em uma agência do BNB, um cliente recusa-se reiteradamente a atualizar dados cadastrais sobre a origem de recursos movimentados em espécie, incompatíveis com sua capacidade financeira declarada. De acordo com a Lei nº 9.613/1998 e normas do Banco Central, a instituição financeira deve:',
    alternativa_a: 'Informar imediatamente ao cliente que sua operação será reportada ao COAF para que ele apresente defesa prévia.',
    alternativa_b: 'Encerrar o atendimento sem qualquer registro interno, por se tratar de sigilo bancário absoluto.',
    alternativa_c: 'Comunicar a operação suspeita ao COAF no prazo legal, abstendo-se de dar ciência de tal ato a qualquer pessoa, inclusive àquela a qual se refira a informação.',
    alternativa_d: 'Bloquear judicialmente o saldo em conta-corrente sem ordem de autoridade competente.',
    alternativa_e: 'Aguardar o fechamento do exercício anual para consolidar os indícios em relatório único.',
    gabarito: 'C',
    comentario:
      'A Lei nº 9.613/1998 determina que comunicações ao COAF sejam feitas em sigilo (proibição de tipping-off), sem ciência ao cliente, e com proteção contra responsabilidade civil ou administrativa quando feitas de boa-fé.',
    dificuldade: 'MEDIA',
    origem: 'INEDITA',
    createdAt: '2026-12-05T10:00:00.000Z'
  },
  {
    id: 'q_004',
    disciplina: 'Língua Portuguesa',
    assunto: 'Interpretação e Inferência Textual FGV',
    banca: 'FGV',
    ano: 2025,
    enunciado:
      'Observe a frase: "Embora o acesso ao microcrédito produtivo orientado tenha crescido no semiárido, a educação financeira dos empreendedores ainda demanda acompanhamento contínuo." A oração introduzida por "Embora" estabelece com a oração principal uma relação lógico-semântica de:',
    alternativa_a: 'Causa e consequência direta.',
    alternativa_b: 'Condição indispensável à realização do fato principal.',
    alternativa_c: 'Concessão, indicando um fato real que não impede a ocorrência do que se declara na oração principal.',
    alternativa_d: 'Finalidade, explicitando o objetivo do acompanhamento contínuo.',
    alternativa_e: 'Proporcionalidade simultânea entre dois fenômenos.',
    gabarito: 'C',
    comentario:
      '"Embora" é conjunção subordinativa concessiva clássica cobrada pela FGV: apresenta um argumento favorável contrário (crescimento do microcrédito) que não anula o fato principal (necessidade de acompanhamento).',
    dificuldade: 'FACIL',
    origem: 'INEDITA',
    createdAt: '2026-12-08T10:00:00.000Z'
  },
  {
    id: 'q_005',
    disciplina: 'Matemática Financeira',
    assunto: 'Sistemas de Amortização (SAC e Price)',
    banca: 'Cesgranrio',
    ano: 2024,
    enunciado:
      'Um empréstimo de R$ 120.000,00 foi contratado pelo Sistema de Amortização Constante (SAC) para pagamento em 24 prestações mensais, à taxa de juros compostos de 1% ao mês. O valor da segunda prestação será de:',
    alternativa_a: 'R$ 5.000,00',
    alternativa_b: 'R$ 6.150,00',
    alternativa_c: 'R$ 6.200,00',
    alternativa_d: 'R$ 6.100,00',
    alternativa_e: 'R$ 5.950,00',
    gabarito: 'B',
    comentario:
      'No SAC, a amortização mensal é constante: A = 120.000 / 24 = R$ 5.000,00. Após a 1ª parcela, o saldo devedor cai para R$ 115.000,00. Os juros da 2ª parcela são 1% de R$ 115.000,00 = R$ 1.150,00. Logo, P2 = 5.000 + 1.150 = R$ 6.150,00.',
    dificuldade: 'MEDIA',
    origem: 'REAL',
    createdAt: '2026-12-10T10:00:00.000Z'
  },
  {
    id: 'q_006',
    disciplina: 'Raciocínio Lógico-Matemático',
    assunto: 'Equivalências e Negações Lógicas',
    banca: 'FGV',
    ano: 2024,
    enunciado:
      'Considere a proposição: "Se o projeto atende aos critérios socioambientais do BNB, então o crédito é aprovado." Uma proposição logicamente equivalente é:',
    alternativa_a: 'Se o crédito é aprovado, então o projeto atende aos critérios socioambientais do BNB.',
    alternativa_b: 'Se o projeto não atende aos critérios socioambientais do BNB, então o crédito não é aprovado.',
    alternativa_c: 'O projeto não atende aos critérios socioambientais do BNB ou o crédito é aprovado.',
    alternativa_d: 'O projeto atende aos critérios socioambientais do BNB e o crédito não é aprovado.',
    alternativa_e: 'O crédito não é aprovado e o projeto não atende aos critérios socioambientais do BNB.',
    gabarito: 'C',
    comentario:
      'A condicional P -> Q possui duas equivalências clássicas na FGV: a contrapositiva (~Q -> ~P) e a disjunção (~P v Q). A alternativa C corresponde exatamente a ~P v Q.',
    dificuldade: 'DIFICIL',
    origem: 'INEDITA',
    createdAt: '2026-12-12T10:00:00.000Z'
  },
  {
    id: 'q_007',
    disciplina: 'Informática e Transformação Digital',
    assunto: 'Open Finance, Pix e Bancos Digitais',
    banca: 'Cesgranrio',
    ano: 2024,
    enunciado:
      'No ecossistema do Open Finance regulado pelo Banco Central do Brasil, o compartilhamento de dados cadastrais e transacionais de um cliente entre instituições participantes exige:',
    alternativa_a: 'Apenas solicitação unilateral da instituição receptora, dispensando autorização do cliente.',
    alternativa_b: 'Consentimento prévio, expresso, com finalidade determinada e prazo de validade definido pelo próprio cliente.',
    alternativa_c: 'Aprovação prévia do Conselho Monetário Nacional para cada operação individual.',
    alternativa_d: 'Pagamento obrigatório de tarifa regulada de portabilidade de dados.',
    alternativa_e: 'Encerramento prévio da conta na instituição transmissora dos dados.',
    gabarito: 'B',
    comentario:
      'O princípio central do Open Finance é a titularidade dos dados pelo cliente, exigindo consentimento explícito, revogável a qualquer momento e com escopo e prazo definidos.',
    dificuldade: 'FACIL',
    origem: 'REAL',
    createdAt: '2026-12-15T10:00:00.000Z'
  }
];

export const scheduleStore: ScheduleItemRecord[] = [
  {
    id: 'sch_1',
    disciplineId: 'disc_cb',
    disciplineName: 'Conhecimentos Bancários',
    topicName: 'Banco do Nordeste e FNE',
    dayOfWeek: 'SEGUNDA',
    plannedMinutes: 90,
    targetQuestions: 30,
    reviewType: 'QUESTOES',
    completed: true
  },
  {
    id: 'sch_2',
    disciplineId: 'disc_lp',
    disciplineName: 'Língua Portuguesa',
    topicName: 'Interpretação e Inferência Textual FGV',
    dayOfWeek: 'TERCA',
    plannedMinutes: 75,
    targetQuestions: 25,
    reviewType: 'QUESTOES',
    completed: true
  },
  {
    id: 'sch_3',
    disciplineId: 'disc_mf',
    disciplineName: 'Matemática Financeira',
    topicName: 'Sistemas de Amortização (SAC e Price)',
    dayOfWeek: 'QUARTA',
    plannedMinutes: 90,
    targetQuestions: 20,
    reviewType: 'REVISAO_7D',
    completed: false
  },
  {
    id: 'sch_4',
    disciplineId: 'disc_cb',
    disciplineName: 'Conhecimentos Bancários',
    topicName: 'Prevenção à Lavagem de Dinheiro (PLD/FT)',
    dayOfWeek: 'QUINTA',
    plannedMinutes: 60,
    targetQuestions: 25,
    reviewType: 'REVISAO_24H',
    completed: false
  },
  {
    id: 'sch_5',
    disciplineId: 'disc_rlm',
    disciplineName: 'Raciocínio Lógico-Matemático',
    topicName: 'Equivalências e Negações Lógicas',
    dayOfWeek: 'SEXTA',
    plannedMinutes: 60,
    targetQuestions: 20,
    reviewType: 'TEORIA',
    completed: false
  },
  {
    id: 'sch_6',
    disciplineId: 'disc_cb',
    disciplineName: 'Conhecimentos Bancários',
    topicName: 'Simulado Integrado BNB FGV',
    dayOfWeek: 'SABADO',
    plannedMinutes: 150,
    targetQuestions: 60,
    reviewType: 'SIMULADO',
    completed: false
  }
];

export const answerHistoryStore: AnswerHistoryRecord[] = [
  { id: 'ans_1', questionId: 'q_001', disciplina: 'Conhecimentos Bancários', assunto: 'Banco do Nordeste e FNE', selectedOption: 'B', isCorrect: true, answeredAt: '2026-12-14T09:00:00.000Z' },
  { id: 'ans_2', questionId: 'q_002', disciplina: 'Conhecimentos Bancários', assunto: 'Sistema Financeiro Nacional (CMN, Bacen, CVM)', selectedOption: 'B', isCorrect: true, answeredAt: '2026-12-15T10:00:00.000Z' },
  { id: 'ans_3', questionId: 'q_003', disciplina: 'Conhecimentos Bancários', assunto: 'Prevenção à Lavagem de Dinheiro (PLD/FT)', selectedOption: 'A', isCorrect: false, answeredAt: '2026-12-16T11:00:00.000Z' },
  { id: 'ans_4', questionId: 'q_004', disciplina: 'Língua Portuguesa', assunto: 'Interpretação e Inferência Textual FGV', selectedOption: 'C', isCorrect: true, answeredAt: '2026-12-18T14:00:00.000Z' },
  { id: 'ans_5', questionId: 'q_004', disciplina: 'Língua Portuguesa', assunto: 'Reescrita e Equivalência Semântica', selectedOption: 'A', isCorrect: false, answeredAt: '2026-12-19T14:00:00.000Z' },
  { id: 'ans_6', questionId: 'q_005', disciplina: 'Matemática Financeira', assunto: 'Sistemas de Amortização (SAC e Price)', selectedOption: 'C', isCorrect: false, answeredAt: '2026-12-20T16:00:00.000Z' },
  { id: 'ans_7', questionId: 'q_005', disciplina: 'Matemática Financeira', assunto: 'Sistemas de Amortização (SAC e Price)', selectedOption: 'B', isCorrect: true, answeredAt: '2026-12-22T16:00:00.000Z' },
  { id: 'ans_8', questionId: 'q_006', disciplina: 'Raciocínio Lógico-Matemático', assunto: 'Equivalências e Negações Lógicas', selectedOption: 'B', isCorrect: false, answeredAt: '2026-12-23T18:00:00.000Z' },
  { id: 'ans_9', questionId: 'q_006', disciplina: 'Raciocínio Lógico-Matemático', assunto: 'Equivalências e Negações Lógicas', selectedOption: 'A', isCorrect: false, answeredAt: '2026-12-24T18:00:00.000Z' },
  { id: 'ans_10', questionId: 'q_007', disciplina: 'Informática e Transformação Digital', assunto: 'Open Finance, Pix e Bancos Digitais', selectedOption: 'B', isCorrect: true, answeredAt: '2026-12-25T09:00:00.000Z' },
  { id: 'ans_11', questionId: 'q_001', disciplina: 'Conhecimentos Bancários', assunto: 'Banco do Nordeste e FNE', selectedOption: 'B', isCorrect: true, answeredAt: '2026-12-26T10:30:00.000Z' },
  { id: 'ans_12', questionId: 'q_002', disciplina: 'Conhecimentos Bancários', assunto: 'Sistema Financeiro Nacional (CMN, Bacen, CVM)', selectedOption: 'B', isCorrect: true, answeredAt: '2026-12-27T11:30:00.000Z' }
];

export const mockExamsStore: MockExamRecord[] = [
  {
    id: 'sim_demo_1',
    title: 'Simulado Diagnóstico BNB — FGV 2027 (#01)',
    banca: 'FGV',
    durationMinutes: 45,
    questionIds: ['q_001', 'q_002', 'q_003', 'q_004', 'q_006'],
    status: 'COMPLETED',
    createdAt: '2026-12-20T09:00:00.000Z',
    finishedAt: '2026-12-20T09:32:00.000Z',
    elapsedSeconds: 1920,
    score: 80,
    correctCount: 4,
    totalQuestions: 5
  }
];

export const usersStore: UserRecord[] = [];
