import type { QuestionImportRow } from '../schemas/question.schema';

const TEXTO_CG1A1_I = `Texto CG1A1-I:
Na Índia do século XX, Gandhi usou a roca de fiar para valorizar as práticas e os costumes tradicionais como instrumentos de inclusão social do seu povo, ao proporcionar-lhe realizar um ofício de forma sustentável.
Esse uso faz que a roca seja considerada a primeira "tecnologia apropriada" do mundo. No Brasil, o movimento da "tecnologia apropriada" é conhecido como "tecnologia social". Tecnologia social é entendida como um conjunto de técnicas e metodologias transformadoras, desenvolvidas e(ou) aplicadas na interação com a população e apropriadas por ela, que representam soluções para a inclusão social e para a melhoria das condições de vida.
O conceito de tecnologia social remete a uma proposta inovadora de desenvolvimento, considerando uma abordagem ativista de participação coletiva no processo de implantação, organização e desenvolvimento, aliando saber popular, cooperação social e conhecimento técnico-científico.
Ela tem como base a disseminação de soluções para problemas voltados a demandas de renda, trabalho, educação, conhecimento, cultura, alimentação, saúde, habitação, recursos hídricos, saneamento básico, energia, ambiente, igualdade de raça e gênero, por exemplo, sendo importante, essencialmente, que essas soluções sejam efetivas, reaplicáveis e que promovam a inclusão social e a melhoria da qualidade de vida das populações em situação de vulnerabilidade social. Por fim, o conceito de tecnologia social (TS) estabelece quatro dimensões: 1) conhecimento, ciência, tecnologia; 2) participação, cidadania e democracia; 3) educação; 4) relevância social.`;

const TEXTO_CG1A1_II = `Texto CG1A1-II:
A crescente adoção do conceito de tecnologias sociais ocorre concomitantemente com o avanço de dois conceitos que lhe são complementares: economia solidária e capital social. As graves consequências do capitalismo e da globalização, refletidas em altos índices de desemprego, aumento de índices de violência e criminalidade, aprofundamento da pobreza e da degradação ambiental, não podem ser abordadas por projetos paternalistas e compensatórios. Ao contrário, requerem estudos aprofundados sobre um novo tipo de desenvolvimento. O professor Henrique Rattner pontua que, entre os cientistas sociais que se debruçam sobre os fracassos do desenvolvimento e suas causas, em todos os debates travados nos últimos anos, o conceito de capital social tem ocupado espaço crescente. O capital social, segundo Rattner, procura trabalhar com a necessidade gregária, o espírito de cooperação e os valores de apoio mútuo e solidariedade, com base na "eficiência social coletiva".
Capital social, segundo o estudioso John Durston, é o conjunto de normas, instituições e organizações que promovem a confiança, a ajuda recíproca e a cooperação e que incorporam benefícios como redução dos custos de transação, produção de bens públicos e facilitação da constituição de organizações de gestão de bases efetivas, de atores sociais e de sociedades civis saudáveis. Sua importância está na busca de estratégias de superação da pobreza e de integração de setores sociais excluídos.
No Brasil, nas últimas décadas, tem havido uma multiplicação de experiências baseadas no conceito de economia solidária. Diferentemente de iniciativas meramente paliativas, como respostas emergenciais a situações de pobreza e miséria, há agora uma interpretação de que essas experiências devam ser uma base para a reconstrução do tecido social. Como diz o pesquisador Luis Inácio Gaiger, elas "constituiriam uma ação geradora de embriões de novas formas de produção e estimuladora de alternativas de vida econômica e social".`;

const BASE_REPRESENTACAO = `Sendo b e n dois números inteiros positivos, sabe-se que n pode ser escrito como combinação linear de potências de b: n = a0 + a1·b + a2·b² + ... + am·b^m, em que 0 ≤ ak < b, para todo k.`;

const COMISSAO_ANALISTAS = `Certo banco dispõe de uma equipe de 12 analistas de sistema, da qual fazem parte Antônio e Maria. Para atendimento de determinada demanda, o chefe do setor montará uma comissão com 5 analistas, todos com a mesma função.`;

const CONJUNTOS_DEMANDAS = `O gerente de determinado banco classifica as demandas do banco por soluções de TI ainda não atendidas, do seguinte modo: o conjunto Dn coleciona todas as demandas não atendidas que precisarão de até n analistas para o atendimento, em que n > 0. Denota-se por #(X) o número de elementos do conjunto X.`;

interface RawCeItem {
  num: number;
  disciplina: string;
  assunto: string;
  contexto?: string;
  assertiva: string;
  gabarito: 'C' | 'E';
  comentario: string;
  dificuldade: 'FACIL' | 'MEDIA' | 'DIFICIL';
}

function toCeQuestion(item: RawCeItem): QuestionImportRow {
  const prefix = `[BNB 2022 · Item ${String(item.num).padStart(3, '0')}]`;
  const enunciado = item.contexto
    ? `${prefix}\n\n${item.contexto}\n\nJulgue o item a seguir:\n${item.assertiva}`
    : `${prefix} ${item.assertiva}`;

  return {
    disciplina: item.disciplina,
    assunto: item.assunto,
    banca: 'Cebraspe',
    ano: 2022,
    enunciado,
    alternativa_a: 'Certo',
    alternativa_b: 'Errado',
    alternativa_c: '',
    alternativa_d: '',
    alternativa_e: '',
    gabarito: item.gabarito,
    comentario: item.comentario,
    dificuldade: item.dificuldade,
    origem: 'REAL',
    tipo: 'CERTO_ERRADO'
  };
}

const RAW_PART_1: RawCeItem[] = [
  // Lingua Portuguesa - Texto CG1A1-I (1-14)
  {
    num: 1,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'O conceito de tecnologia social pressupõe que atividades tradicionais de trabalho e de produção de bens devem ser valorizadas para a melhoria da qualidade de vida da população.',
    gabarito: 'C',
    comentario:
      'O 1º e o 2º parágrafos relacionam diretamente a valorização das práticas tradicionais (como a roca de fiar) ao conceito de tecnologia social voltada à inclusão e melhoria das condições de vida.',
    dificuldade: 'FACIL'
  },
  {
    num: 2,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_I,
    assertiva: 'Nas tecnologias sociais, o avanço tecnológico está em contradição com saberes populares.',
    gabarito: 'E',
    comentario:
      'O 3º parágrafo afirma o oposto: a tecnologia social atua "aliando saber popular, cooperação social e conhecimento técnico-científico".',
    dificuldade: 'FACIL'
  },
  {
    num: 3,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'As tecnologias sociais baseiam-se no desenvolvimento de respostas a problemas concretos com ênfase no protagonismo das populações envolvidas.',
    gabarito: 'C',
    comentario:
      'O texto destaca soluções para demandas concretas (renda, trabalho, educação, saúde etc.) desenvolvidas na interação com a população e apropriadas por ela com participação coletiva.',
    dificuldade: 'FACIL'
  },
  {
    num: 4,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'O conhecimento técnico-científico é considerado secundário ao desenvolvimento de ações que tenham características de tecnologias sociais.',
    gabarito: 'E',
    comentario:
      'O conhecimento técnico-científico é aliado em pé de igualdade ao saber popular e aparece inclusive como a primeira dimensão da tecnologia social.',
    dificuldade: 'FACIL'
  },
  {
    num: 5,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'O texto sugere que as dimensões que compõem o conceito de tecnologias sociais são interdependentes.',
    gabarito: 'E',
    comentario:
      'O último período apenas enumera as quatro dimensões (1 a 4), sem afirmar nem sugerir interdependência entre elas — extrapolação textual.',
    dificuldade: 'MEDIA'
  },
  {
    num: 6,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'Quanto ao gênero textual, o texto classifica-se como uma reportagem, pelo seu alto teor informativo.',
    gabarito: 'E',
    comentario:
      'Trata-se de texto expositivo/institucional de caráter conceitual publicado em portal governamental (MCTIC), não de reportagem jornalística.',
    dificuldade: 'MEDIA'
  },
  {
    num: 7,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'O texto apresenta os conceitos de tecnologias sociais e tecnologia apropriada como equivalentes.',
    gabarito: 'C',
    comentario:
      'O 2º parágrafo declara expressamente: "No Brasil, o movimento da \'tecnologia apropriada\' é conhecido como \'tecnologia social\'."',
    dificuldade: 'FACIL'
  },
  {
    num: 8,
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'O trecho "ao proporcionar-lhe realizar um ofício de forma sustentável" (primeiro parágrafo) exprime a causa da ação de Gandhi em relação ao uso da roca.',
    gabarito: 'E',
    comentario:
      'A estrutura "ao + infinitivo" exprime noção de tempo/simultaneidade ou meio/modo pelo qual a inclusão social ocorre, não relação causal da ação anterior.',
    dificuldade: 'MEDIA'
  },
  {
    num: 9,
    disciplina: 'Língua Portuguesa',
    assunto: 'Coesão Textual, Referenciação e Conectores',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'O pronome "lhe" em "proporcionar-lhe" (primeiro parágrafo) refere-se a "o seu povo" (primeiro parágrafo).',
    gabarito: 'C',
    comentario:
      '"Lhe" atua como objeto indireto ("proporcionar ao seu povo realizar um ofício de forma sustentável"), retomando "seu povo".',
    dificuldade: 'FACIL'
  },
  {
    num: 10,
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'A expressão "de forma sustentável" (primeiro parágrafo) relaciona-se com o termo "ofício", modificando seu sentido.',
    gabarito: 'E',
    comentario:
      '"De forma sustentável" é adjunto adverbial de modo vinculado ao verbo "realizar" (realizar de forma sustentável), e não ao substantivo "ofício".',
    dificuldade: 'MEDIA'
  },
  {
    num: 11,
    disciplina: 'Língua Portuguesa',
    assunto: 'Crase, Colocação Pronominal e Tempos Verbais',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'O emprego da forma verbal "faz" (primeiro período do segundo parágrafo) no presente justifica-se pela referência ao fato passado mencionado no parágrafo anterior.',
    gabarito: 'E',
    comentario:
      'O presente do indicativo ("faz") expressa uma consequência atual e permanente — hoje a roca ainda é considerada a primeira tecnologia apropriada —, não mera referência ao passado.',
    dificuldade: 'MEDIA'
  },
  {
    num: 12,
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'No terceiro parágrafo, é facultativo o uso da preposição "a" para introduzir o complemento da forma verbal "remete".',
    gabarito: 'E',
    comentario:
      'No sentido empregado ("remeter a uma proposta"), o verbo é transitivo indireto e exige obrigatoriamente a preposição "a".',
    dificuldade: 'FACIL'
  },
  {
    num: 13,
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'Os substantivos "soluções" (quarto parágrafo) e "educação" (quarto parágrafo) estabelecem com o termo "disseminação" (quarto parágrafo) o mesmo tipo de relação sintática.',
    gabarito: 'E',
    comentario:
      '"De soluções" complementa diretamente "disseminação" (complemento nominal); já "educação" integra o complemento de "demandas" ("demandas de renda, trabalho, educação...").',
    dificuldade: 'MEDIA'
  },
  {
    num: 14,
    disciplina: 'Língua Portuguesa',
    assunto: 'Coesão Textual, Referenciação e Conectores',
    contexto: TEXTO_CG1A1_I,
    assertiva:
      'No contexto em que aparece, o pronome "Ela" (quarto parágrafo) poderia ser substituído por "A abordagem ativista", sem prejuízo dos sentidos originais do texto.',
    gabarito: 'E',
    comentario:
      'O pronome "Ela" no início do 4º parágrafo retoma o tema central "A tecnologia social", e não "a abordagem ativista".',
    dificuldade: 'FACIL'
  },

  // Lingua Portuguesa - Texto CG1A1-II (15-30)
  {
    num: 15,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'Em relação à tipologia textual, o texto é predominantemente narrativo, uma vez que os autores organizam os fatos segundo critérios cronológicos.',
    gabarito: 'E',
    comentario:
      'O texto é predominantemente dissertativo-expositivo/argumentativo, definindo e articulando conceitos sociológicos (tecnologia social, capital social e economia solidária).',
    dificuldade: 'FACIL'
  },
  {
    num: 16,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'O texto apresenta os conceitos de economia solidária e de capital social, que divergem entre si, mas que concordam com a noção de tecnologias sociais.',
    gabarito: 'E',
    comentario:
      'O texto não aponta divergência entre economia solidária e capital social; pelo contrário, ambos convergem e são complementares à tecnologia social.',
    dificuldade: 'FACIL'
  },
  {
    num: 17,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'Depreende-se do texto que os conceitos de economia solidária e de capital social contribuem para o desenvolvimento de ações para o enfrentamento de problemas sociais do mundo capitalista.',
    gabarito: 'C',
    comentario:
      'O texto contrapõe projetos paternalistas às estratégias baseadas em capital social e economia solidária para superar pobreza, exclusão e consequências do capitalismo.',
    dificuldade: 'FACIL'
  },
  {
    num: 18,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'O conceito de capital social evidencia a produção de mercadorias como diretriz fundamental da ação comunitária.',
    gabarito: 'E',
    comentario:
      'Segundo Durston (2º parágrafo), o capital social promove confiança, cooperação e "produção de bens públicos", e não produção de mercadorias.',
    dificuldade: 'FACIL'
  },
  {
    num: 19,
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'A superação da pobreza e a reconstrução do tecido social estão intimamente relacionadas aos conceitos de capital social e economia solidária, apresentados no texto.',
    gabarito: 'C',
    comentario:
      'O 2º parágrafo associa o capital social à superação da pobreza e o 3º parágrafo liga a economia solidária à reconstrução do tecido social.',
    dificuldade: 'FACIL'
  },
  {
    num: 20,
    disciplina: 'Língua Portuguesa',
    assunto: 'Coesão Textual, Referenciação e Conectores',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'No segundo período do terceiro parágrafo, o termo "essas experiências" refere-se a "situações de pobreza e miséria".',
    gabarito: 'E',
    comentario:
      '"Essas experiências" retoma "experiências baseadas no conceito de economia solidária", mencionadas no período anterior.',
    dificuldade: 'FACIL'
  },
  {
    num: 21,
    disciplina: 'Língua Portuguesa',
    assunto: 'Coesão Textual, Referenciação e Conectores',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'A expressão "Ao contrário" (terceiro período do primeiro parágrafo) poderia ser substituída pela expressão "Por isso", sem prejuízo da correção gramatical e dos sentidos do texto.',
    gabarito: 'E',
    comentario:
      '"Ao contrário" indica oposição/contraste, enquanto "Por isso" exprime conclusão — a troca altera o sentido original.',
    dificuldade: 'FACIL'
  },
  {
    num: 22,
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'A palavra "consequências" (segundo período do primeiro parágrafo) pode ser grafada, de acordo com a ortografia oficial, com o uso do trema: conseqüências.',
    gabarito: 'E',
    comentario:
      'O Novo Acordo Ortográfico aboliu o uso do trema em palavras da língua portuguesa (mantendo-o apenas em nomes próprios estrangeiros e derivados).',
    dificuldade: 'FACIL'
  },
  {
    num: 23,
    disciplina: 'Língua Portuguesa',
    assunto: 'Coesão Textual, Referenciação e Conectores',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'No primeiro período do texto, o pronome "lhe" refere-se a "o conceito de tecnologias sociais".',
    gabarito: 'C',
    comentario:
      'Economia solidária e capital social são "dois conceitos que lhe [ao conceito de tecnologias sociais] são complementares".',
    dificuldade: 'FACIL'
  },
  {
    num: 24,
    disciplina: 'Língua Portuguesa',
    assunto: 'Reescrita de Frases e Equivalência Semântica',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'A forma verbal "pontua" (quarto período do primeiro parágrafo) é empregada como sinônimo de assinalar.',
    gabarito: 'C',
    comentario:
      'Em "O professor Henrique Rattner pontua que...", o verbo equivale semanticamente a assinala, destaca, observa.',
    dificuldade: 'FACIL'
  },
  {
    num: 25,
    disciplina: 'Língua Portuguesa',
    assunto: 'Coesão Textual, Referenciação e Conectores',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'O pronome "Sua" (segundo período do segundo parágrafo) retoma o termo "Capital social", no período anterior.',
    gabarito: 'C',
    comentario:
      '"Sua importância" equivale a "A importância do capital social", retomando o núcleo temático do parágrafo.',
    dificuldade: 'FACIL'
  },
  {
    num: 26,
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'No quarto período do primeiro parágrafo, o trecho "em todos os debates travados nos últimos anos" encontra-se isolado por vírgulas por constituir uma expressão adverbial deslocada.',
    gabarito: 'C',
    comentario:
      'Trata-se de adjunto adverbial de extensão longa intercalado antes do sujeito ("o conceito de capital social"), corretamente isolado por vírgulas.',
    dificuldade: 'FACIL'
  },
  {
    num: 27,
    disciplina: 'Língua Portuguesa',
    assunto: 'Reescrita de Frases e Equivalência Semântica',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'A palavra "paliativas" (segundo período do terceiro parágrafo) está empregada com o sentido de protelar uma crise.',
    gabarito: 'E',
    comentario:
      '"Paliativas" refere-se a medidas temporárias/superficiais que apenas amenizam efeitos emergenciais sem atacar a causa estrutural — não significa "protelar uma crise".',
    dificuldade: 'MEDIA'
  },
  {
    num: 28,
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'O adjetivo "embriões" (terceiro período do terceiro parágrafo) está empregado em sentido figurado, exprimindo, no contexto, a noção semântica de "manifestação inicial".',
    gabarito: 'E',
    comentario:
      'Pegadinha morfológica clássica do Cebraspe: embora empregado em sentido figurado, "embriões" é um SUBSTANTIVO, não um adjetivo.',
    dificuldade: 'DIFICIL'
  },
  {
    num: 29,
    disciplina: 'Língua Portuguesa',
    assunto: 'Reescrita de Frases e Equivalência Semântica',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'Não haveria prejuízo do sentido original do texto caso fosse inserida, entre vírgulas, a conjunção "portanto", após "Sua importância" (último período do segundo parágrafo).',
    gabarito: 'C',
    comentario:
      'O último período do 2º parágrafo sintetiza/conclui o papel do capital social a partir da definição dada no período anterior; inserir ", portanto," mantém a coerência e a correção gramatical.',
    dificuldade: 'MEDIA'
  },
  {
    num: 30,
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    contexto: TEXTO_CG1A1_II,
    assertiva:
      'A forma verbal "requerem" (terceiro período do primeiro parágrafo) estabelece concordância com o trecho "As graves consequências do capitalismo e da globalização", no período imediatamente anterior.',
    gabarito: 'C',
    comentario:
      'O sujeito de "requerem" está elíptico e retoma "As graves consequências do capitalismo e da globalização" (3ª pessoa do plural).',
    dificuldade: 'FACIL'
  },

  // Raciocinio Logico e Quantitativo (31-50)
  {
    num: 31,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Problemas Aritméticos, Geométricos e Matriciais',
    contexto: BASE_REPRESENTACAO,
    assertiva: 'Sempre que n < b, tem-se a0 = n e ak = 0, para todo k > 0.',
    gabarito: 'C',
    comentario:
      'Na representação posicional de base b, qualquer número inteiro positivo n < b ocupa apenas o dígito das unidades (a0 = n) e todos os coeficientes de potências maiores são nulos.',
    dificuldade: 'FACIL'
  },
  {
    num: 32,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Problemas Aritméticos, Geométricos e Matriciais',
    contexto: BASE_REPRESENTACAO,
    assertiva: 'A representação de n apresentada é única se, e somente se, b for um número primo.',
    gabarito: 'E',
    comentario:
      'A representação posicional na base b é única para qualquer base inteira b ≥ 2 (por exemplo, base decimal b = 10 ou hexadecimal b = 16, que não são primos).',
    dificuldade: 'FACIL'
  },
  {
    num: 33,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Problemas Aritméticos, Geométricos e Matriciais',
    contexto: BASE_REPRESENTACAO,
    assertiva:
      'Os coeficientes ak podem ser obtidos tomando-se, sucessivamente, os restos das divisões euclidianas de n pelas correspondentes potências de b.',
    gabarito: 'E',
    comentario:
      'Os dígitos ak são os restos das divisões sucessivas dos QUOCIENTES por b, e não os restos de n dividido por b^k (ex.: para n=13 e b=2, 13 mod 2³ = 5, que nem é dígito binário).',
    dificuldade: 'MEDIA'
  },
  {
    num: 34,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Problemas Aritméticos, Geométricos e Matriciais',
    contexto: BASE_REPRESENTACAO,
    assertiva: 'Se n = 2^m − 1, com m > 1, então n = 1 + 2 + 2² + ... + 2^(m − 1).',
    gabarito: 'C',
    comentario:
      'A soma dos m termos de uma PG com a1 = 1 e razão q = 2 é S = 1·(2^m − 1)/(2 − 1) = 2^m − 1.',
    dificuldade: 'FACIL'
  },
  {
    num: 35,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Análise Combinatória e Probabilidade',
    contexto: COMISSAO_ANALISTAS,
    assertiva: 'Há mais de 800 maneiras de selecionar os analistas que comporão a comissão.',
    gabarito: 'E',
    comentario:
      'Como a ordem não importa, temos C(12,5) = (12×11×10×9×8) / (5×4×3×2×1) = 792 maneiras, que é inferior a 800.',
    dificuldade: 'FACIL'
  },
  {
    num: 36,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Análise Combinatória e Probabilidade',
    contexto: COMISSAO_ANALISTAS,
    assertiva:
      'O número de maneiras de montar comissões em que Antônio e Maria não participem juntos é superior a 600.',
    gabarito: 'C',
    comentario:
      'Total = C(12,5) = 792. Comissões com ambos juntos = C(10,3) = 120. Logo, sem participarem juntos = 792 − 120 = 672 > 600.',
    dificuldade: 'MEDIA'
  },
  {
    num: 37,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Análise Combinatória e Probabilidade',
    contexto: COMISSAO_ANALISTAS,
    assertiva:
      'Se o chefe decidir não convocar Antônio nem Maria, haverá mais de 250 maneiras de selecionar a comissão.',
    gabarito: 'C',
    comentario:
      'Restam 10 analistas para 5 vagas: C(10,5) = (10×9×8×7×6) / 120 = 252 > 250.',
    dificuldade: 'FACIL'
  },
  {
    num: 38,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Análise Combinatória e Probabilidade',
    contexto: COMISSAO_ANALISTAS,
    assertiva:
      'Se o chefe escolhesse aleatoriamente as pessoas da comissão, a probabilidade de tanto Antônio quanto Maria serem selecionados é inferior a 15%.',
    gabarito: 'E',
    comentario:
      'P = C(10,3) / C(12,5) = 120 / 792 = 5 / 33 ≈ 15,15%, que é SUPERIOR a 15%.',
    dificuldade: 'MEDIA'
  },
  {
    num: 39,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Teoria dos Conjuntos e Leis de Morgan',
    contexto: CONJUNTOS_DEMANDAS,
    assertiva:
      'Sejam D1 e D2 conjuntos não vazios, com quantidades distintas de elementos, D1 − D2 é um conjunto vazio.',
    gabarito: 'C',
    comentario:
      'Como D1 reúne demandas de até 1 analista e D2 reúne demandas de até 2 analistas, todo elemento de D1 pertence a D2 (D1 ⊂ D2). Logo, D1 − D2 = ∅.',
    dificuldade: 'FACIL'
  },
  {
    num: 40,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Teoria dos Conjuntos e Leis de Morgan',
    contexto: CONJUNTOS_DEMANDAS,
    assertiva:
      'Se D4 e D5 forem conjuntos não vazios e tiverem quantidades distintas de elementos, então #(D5 ∪ D4) = #(D4).',
    gabarito: 'E',
    comentario:
      'Como D4 ⊂ D5, a união D5 ∪ D4 é igual ao conjunto maior D5, portanto #(D5 ∪ D4) = #(D5) ≠ #(D4).',
    dificuldade: 'FACIL'
  },
  {
    num: 41,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Teoria dos Conjuntos e Leis de Morgan',
    contexto: CONJUNTOS_DEMANDAS,
    assertiva:
      'Se uma demanda não atendida for selecionada ao acaso, a probabilidade de serem necessários exatamente 8 analistas para seu atendimento é dada por #(D8)/#(D), em que D é o conjunto de todas as demandas não atendidas.',
    gabarito: 'E',
    comentario:
      'D8 contém demandas que precisam de ATÉ 8 analistas (de 1 a 8). Para exatamente 8 analistas seria #(D8 − D7)/#(D).',
    dificuldade: 'MEDIA'
  },
  {
    num: 42,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Teoria dos Conjuntos e Leis de Morgan',
    contexto: CONJUNTOS_DEMANDAS,
    assertiva: 'D6 ∩ D7 = D6.',
    gabarito: 'C',
    comentario:
      'Como toda demanda atendida por até 6 analistas também é atendida por até 7 analistas (D6 ⊂ D7), a interseção D6 ∩ D7 = D6.',
    dificuldade: 'FACIL'
  },
  {
    num: 43,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica Proposicional, Tabelas-Verdade e Equivalências',
    contexto: 'Considere a proposição P: "Eu aceito o risco ou perco a chance".',
    assertiva: 'A proposição "Se aceito o risco, perco a chance" é equivalente a P.',
    gabarito: 'E',
    comentario:
      'P = A ∨ B. A condicional A → B equivale a ¬A ∨ B, que não é equivalente a A ∨ B.',
    dificuldade: 'FACIL'
  },
  {
    num: 44,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica Proposicional, Tabelas-Verdade e Equivalências',
    contexto: 'Considere a proposição P: "Eu aceito o risco ou perco a chance".',
    assertiva: 'A proposição "Se perco a chance, aceito o risco" é equivalente a P.',
    gabarito: 'E',
    comentario:
      'B → A equivale a ¬B ∨ A, diferente de A ∨ B.',
    dificuldade: 'FACIL'
  },
  {
    num: 45,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica Proposicional, Tabelas-Verdade e Equivalências',
    contexto: 'Considere a proposição P: "Eu aceito o risco ou perco a chance".',
    assertiva: 'A proposição "Se não aceito o risco, perco a chance" é equivalente a P.',
    gabarito: 'C',
    comentario:
      '¬A → B equivale a ¬(¬A) ∨ B = A ∨ B, que é exatamente P.',
    dificuldade: 'FACIL'
  },
  {
    num: 46,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica Proposicional, Tabelas-Verdade e Equivalências',
    contexto: 'Considere a proposição P: "Eu aceito o risco ou perco a chance".',
    assertiva: 'A proposição "Eu não aceito o risco e não perco a chance" é equivalente a P.',
    gabarito: 'E',
    comentario:
      '¬A ∧ ¬B é a NEGAÇÃO de A ∨ B (Lei de Morgan), e não sua equivalência.',
    dificuldade: 'FACIL'
  },
  {
    num: 47,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica Proposicional, Tabelas-Verdade e Equivalências',
    contexto: 'Considere a proposição P: "Eu aceito o risco ou perco a chance".',
    assertiva: 'A proposição "Se não perco a chance, aceito o risco" é equivalente a P.',
    gabarito: 'C',
    comentario:
      '¬B → A equivale a ¬(¬B) ∨ A = B ∨ A = A ∨ B (equivalente a P).',
    dificuldade: 'FACIL'
  },
  {
    num: 48,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica Proposicional, Tabelas-Verdade e Equivalências',
    contexto:
      'Considere a proposição P: "Não basta que juízes sejam equilibrados nos seus votos, eles também precisam parecer equilibrados em público".',
    assertiva: 'A tabela-verdade associada à proposição P possui 8 linhas.',
    gabarito: 'E',
    comentario:
      'P é composta por apenas 2 proposições simples (ser equilibrado nos votos E parecer equilibrado em público), logo sua tabela-verdade possui 2² = 4 linhas, não 8.',
    dificuldade: 'MEDIA'
  },
  {
    num: 49,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica Proposicional, Tabelas-Verdade e Equivalências',
    contexto:
      'Considere a proposição P: "Não basta que juízes sejam equilibrados nos seus votos, eles também precisam parecer equilibrados em público".',
    assertiva:
      'Para que a proposição P seja verdadeira, é necessário que todas as suas proposições simples constituintes sejam verdadeiras.',
    gabarito: 'C',
    comentario:
      'A estrutura "Não basta A, também precisa B" equivale à conjunção A ∧ B, que somente é verdadeira quando ambas as proposições simples são verdadeiras.',
    dificuldade: 'FACIL'
  },
  {
    num: 50,
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica de Argumentação e Lógica de Primeira Ordem',
    contexto:
      'Considere a proposição P: "Não basta que juízes sejam equilibrados nos seus votos, eles também precisam parecer equilibrados em público".',
    assertiva:
      'A negação de "Não basta que juízes sejam equilibrados nos seus votos" está corretamente expressa em "Basta que juízes não sejam equilibrados nos seus votos".',
    gabarito: 'E',
    comentario:
      'A negação de "Não basta que X" é simplesmente "Basta que X" ("Basta que juízes sejam equilibrados nos seus votos"), sem negar o predicado interno.',
    dificuldade: 'MEDIA'
  }
];

export const BNB_2022_PART_1: QuestionImportRow[] = RAW_PART_1.map(toCeQuestion);
