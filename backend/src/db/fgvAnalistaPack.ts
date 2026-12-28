import type { QuestionImportRow } from '../schemas/question.schema';

type FgvSeedRow = Omit<QuestionImportRow, 'tipo'>;

/**
 * Pacote de 25 questoes no padrao FGV (multipla escolha A-E) construidas diretamente
 * sobre os objetos de avaliacao do Edital BNB 2022 e os temas cobrados na prova oficial
 * de Especialista Tecnico - Analista de Sistemas (Perfil 1: Desenvolvimento de Sistemas).
 */
const RAW_FGV_ANALISTA_PACK: FgvSeedRow[] = [
  // 1. Lingua Portuguesa (FGV)
  {
    disciplina: 'Língua Portuguesa',
    assunto: 'Compreensão, Interpretação e Tipologia Textual (FGV)',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Leia o trecho: "Tecnologia social é entendida como um conjunto de técnicas e metodologias transformadoras, desenvolvidas e aplicadas na interação com a população e apropriadas por ela, aliando saber popular, cooperação social e conhecimento técnico-científico." Segundo a compreensão estrita do fragmento, no estilo interpretativo da FGV, é correto inferir que:',
    alternativa_a: 'O conhecimento técnico-científico é secundário e dispensável frente aos saberes populares.',
    alternativa_b: 'As tecnologias sociais exigem protagonismo da comunidade envolvida, integrando saber popular e base técnico-científica.',
    alternativa_c: 'O avanço tecnológico entra em contradição direta com as práticas tradicionais locais.',
    alternativa_d: 'O trecho pertence predominantemente ao tipo textual narrativo por apresentar fatos em ordem cronológica.',
    alternativa_e: 'A apropriação popular ocorre apenas após a privatização integral das metodologias desenvolvidas.',
    gabarito: 'B',
    comentario:
      'O texto afirma explicitamente que a tecnologia social alia saber popular, cooperação social e conhecimento técnico-científico, sendo desenvolvida na interação com a população e apropriada por ela. Não há contradição nem caráter narrativo (o trecho é expositivo/conceitual).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Língua Portuguesa',
    assunto: 'Coesão Textual, Referenciação e Conectores',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Observe o período: "As graves consequências da exclusão digital não podem ser abordadas por projetos meramente paliativos. Ao contrário, requerem estudos aprofundados sobre um novo tipo de desenvolvimento." A locução "Ao contrário" estabelece coesão interfrasal com valor semântico de:',
    alternativa_a: 'Conclusão, podendo ser substituída por "Por isso" sem alteração de sentido.',
    alternativa_b: 'Causa, justificando o motivo de os projetos serem paliativos.',
    alternativa_c: 'Oposição/contraste, contrapondo soluções paliativas à necessidade de estudos aprofundados.',
    alternativa_d: 'Condição, impondo restrição temporal à ocorrência da oração anterior.',
    alternativa_e: 'Finalidade, indicando o objetivo principal dos projetos compensatórios.',
    gabarito: 'C',
    comentario:
      '"Ao contrário" introduz contraste/oposição direta à ideia negada no período anterior (projetos paliativos vs. estudos aprofundados). Substituir por "Por isso" (conclusão) destruiria a relação lógica original — cobrança clássica da FGV.',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Língua Portuguesa',
    assunto: 'Morfossintaxe, Pontuação, Concordância e Regência',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Assinale a alternativa cuja reescrita preserva integralmente a correção gramatical (concordância, regência, crase e pontuação) de acordo com a norma-padrão exigida pela FGV:',
    alternativa_a: 'O conceito de arquitetura limpa remete a uma proposta inovadora de desenvolvimento, cuja a manutenção torna-se mais previsível.',
    alternativa_b: 'A crescente adoção das tecnologias sociais ocorrem concomitantemente com o avanço de dois conceitos complementares.',
    alternativa_c: 'O pesquisador pontua que, em todos os debates travados nos últimos anos, o conceito de capital social tem ocupado espaço crescente.',
    alternativa_d: 'As graves consequências da globalização requer estudos aprofundados para superação da pobreza.',
    alternativa_e: 'O sistema proporcionou à toda a equipe realizar a entrega de forma sustentável.',
    gabarito: 'C',
    comentario:
      'Em C, o adjunto adverbial deslocado ("em todos os debates travados nos últimos anos") está corretamente isolado por vírgulas e a concordância verbal ("tem ocupado") está exata. Erros nas demais: A ("cuja a"), B ("adoção... ocorrem"), D ("consequências... requer"), E (crase proibida antes de pronome indefinido "toda").',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },

  // 2. Raciocinio Logico e Quantitativo (FGV)
  {
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Lógica Proposicional, Tabelas-Verdade e Equivalências',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Considere a proposição composta P: "Eu aceito o risco ou perco a chance." Uma proposição logicamente equivalente a P é:',
    alternativa_a: 'Se eu aceito o risco, então perco a chance.',
    alternativa_b: 'Eu não aceito o risco e não perco a chance.',
    alternativa_c: 'Se eu não aceito o risco, então perco a chance.',
    alternativa_d: 'Se eu perco a chance, então aceito o risco.',
    alternativa_e: 'Eu aceito o risco e não perco a chance.',
    gabarito: 'C',
    comentario:
      'A disjunção A v B é logicamente equivalente à condicional ~A -> B (e também a ~B -> A). Sendo A = "aceito o risco" e B = "perco a chance", temos ~A -> B: "Se eu não aceito o risco, então perco a chance." (Baseado nos itens 43-47 da prova BNB 2022).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Análise Combinatória e Probabilidade',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Uma diretoria de TI do BNB dispõe de 12 analistas de sistemas, entre os quais Antônio e Maria. Para atender a uma arquitetura crítica, será formada uma comissão com 5 analistas, todos com a mesma função. O número de comissões distintas possíveis em que Antônio e Maria NÃO participam juntos é:',
    alternativa_a: '792',
    alternativa_b: '672',
    alternativa_c: '252',
    alternativa_d: '120',
    alternativa_e: '540',
    gabarito: 'B',
    comentario:
      'Total de comissões: C(12,5) = (12×11×10×9×8)/120 = 792. Comissões com Antônio e Maria juntos: escolhem-se os outros 3 entre os 10 restantes -> C(10,3) = 120. Logo, comissões em que NÃO participam juntos = 792 - 120 = 672. (Adaptado dos itens 35-38 da prova BNB 2022).',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Raciocínio Lógico e Quantitativo',
    assunto: 'Teoria dos Conjuntos e Leis de Morgan',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Um gerente de sistemas classifica as demandas pendentes do banco definindo o conjunto Dn como o conjunto de todas as demandas que precisam de ATÉ n analistas para atendimento (com n inteiro positivo). Sendo D1, D2, D6 e D7 conjuntos não vazios com quantidades distintas de elementos, é necessariamente verdadeiro que:',
    alternativa_a: 'D1 − D2 é um conjunto não vazio.',
    alternativa_b: 'D6 ∩ D7 = D7.',
    alternativa_c: 'D6 ∩ D7 = D6 e D1 − D2 = ∅.',
    alternativa_d: 'D4 ∪ D5 = D4.',
    alternativa_e: 'A probabilidade de uma demanda exigir exatamente 8 analistas é #(D8)/#(D).',
    gabarito: 'C',
    comentario:
      'Como Dn reúne demandas de ATÉ n analistas, vale a inclusão encadeada D1 ⊂ D2 ⊂ ... ⊂ D6 ⊂ D7. Logo, todo elemento de D1 está em D2 (D1 - D2 = ∅) e a interseção D6 ∩ D7 resulta no menor conjunto D6. (Adaptado dos itens 39-42 da prova BNB 2022).',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },

  // 3. Logica de Programacao e Estruturas de Dados
  {
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Estruturas de Controle, Funções e Recursividade',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Considere a função recursiva abaixo em pseudocódigo:\n\ninteiro func(inteiro n):\n  se (n == 4) retorne n\n  senao retorne 2 * func(n + 1)\n\nAo executar escreva(func(1)), o valor impresso na tela será:',
    alternativa_a: '8',
    alternativa_b: '16',
    alternativa_c: '24',
    alternativa_d: '32',
    alternativa_e: '64',
    gabarito: 'D',
    comentario:
      'Desdobrando as chamadas recursivas: func(4) = 4; func(3) = 2 * 4 = 8; func(2) = 2 * 8 = 16; func(1) = 2 * 16 = 32. (Adaptado do item 51 da prova BNB 2022 — pegadinha clássica onde muitos respondem 16).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Complexidade, Ordenação, Pesquisa e Hashing',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Na análise assintótica de algoritmos de ordenação e pesquisa para sistemas de alto volume, assinale a alternativa correta:',
    alternativa_a: 'O algoritmo Bubble Sort possui complexidade de tempo O(n log n) no pior caso.',
    alternativa_b: 'O Merge Sort garante complexidade O(n log n) no pior caso, exigindo espaço auxiliar O(n) na implementação clássica.',
    alternativa_c: 'A busca binária pode ser aplicada diretamente em vetores não ordenados com complexidade O(log n).',
    alternativa_d: 'Uma tabela hash sem colisões possui complexidade de busca O(n²) no caso médio.',
    alternativa_e: 'O Quick Sort possui complexidade de pior caso O(n) independente da escolha do pivô.',
    gabarito: 'B',
    comentario:
      'Merge Sort divide recursivamente o vetor e intercala em tempo linear, garantindo O(n log n) mesmo no pior caso (com memória auxiliar O(n)). Bubble Sort é O(n²); busca binária exige vetor ordenado; hash bem distribuída é O(1) médio; Quick Sort tem pior caso O(n²).',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Estruturas de Dados (Pilhas, Filas, Listas e Árvores)',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Em um sistema de processamento de ordens bancárias, duas estruturas lineares são comparadas: uma Fila (Queue) e uma Pilha (Stack). Sobre o comportamento dessas estruturas, assinale a afirmação correta:',
    alternativa_a: 'Na Fila, os elementos são retirados na ordem inversa à de inserção, segundo a política LIFO.',
    alternativa_b: 'Na Pilha, o primeiro elemento inserido é sempre o primeiro a ser removido (FIFO).',
    alternativa_c: 'A Fila segue a política FIFO (First In, First Out), enquanto a Pilha segue LIFO (Last In, First Out), sendo amplamente usada na pilha de chamadas recursivas.',
    alternativa_d: 'Listas encadeadas simples permitem acesso aleatório direto ao k-ésimo elemento em tempo O(1).',
    alternativa_e: 'Em uma árvore binária de busca balanceada, a inserção e a busca têm complexidade O(n²) no caso médio.',
    gabarito: 'C',
    comentario:
      'Fila = FIFO (primeiro a entrar é o primeiro a sair); Pilha = LIFO (último a entrar é o primeiro a sair, base da call stack). Listas encadeadas têm acesso sequencial O(n) e árvores balanceadas operam em O(log n).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Algoritmos, Tipos de Dados, Variáveis e Expressões',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Considere os operadores bit a bit << (deslocamento à esquerda), >> (deslocamento à direita) e & (E binário). Ao avaliar as expressões:\n\np = (5 << 1) + (4 >> 2)\nr = 101 & 3\n\nOs valores resultantes para p e r são, respectivamente:',
    alternativa_a: '10 e 3',
    alternativa_b: '11 e 1',
    alternativa_c: '11 e 2',
    alternativa_d: '12 e 1',
    alternativa_e: '9 e 0',
    gabarito: 'B',
    comentario:
      '5 << 1 desloca 101₂ para 1010₂ = 10; 4 >> 2 desloca 100₂ para 1₂ = 1; logo p = 10 + 1 = 11. Em binário, 101₁₀ = 1100101₂ e 3₁₀ = 0000011₂; o E binário (101 & 3) resulta em 0000001₂ = 1. (Adaptado dos itens 57 e 62 da prova BNB 2022).',
    dificuldade: 'DIFICIL',
    origem: 'INEDITA'
  },

  // 4. Arquitetura de Software e DevOps
  {
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'MVC, N Camadas, Microsserviços e Arquitetura Orientada a Eventos',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Durante a modernização de um sistema legado do BNB para arquitetura baseada em eventos e padrão MVC em módulos web, um arquiteto apresentou as seguintes afirmações. Assinale a ÚNICA correta:',
    alternativa_a: 'No padrão MVC, o componente Model (Modelo) é responsável por interceptar diretamente as requisições HTTP e roteá-las às visões.',
    alternativa_b: 'Em uma arquitetura orientada a eventos (EDA), produtores publicam eventos de forma desacoplada e consumidores os processam assincronamente.',
    alternativa_c: 'Em arquiteturas de microsserviços, recomenda-se que todos os serviços compartilhem o mesmo esquema transacional em um único banco monolítico.',
    alternativa_d: 'Na arquitetura em camadas, a camada de apresentação deve acessar diretamente o núcleo do sistema operacional sem intermediários.',
    alternativa_e: 'Microsserviços eliminam a necessidade de observabilidade distribuída e tratamento de falhas parciais de rede.',
    gabarito: 'B',
    comentario:
      'Na Arquitetura Orientada a Eventos (EDA), produtores emitem eventos sem precisar conhecer os consumidores, que os processam de forma assíncrona. No MVC, quem gerencia requisições é o Controller (não o Model), e microsserviços favorecem banco por serviço (Database per Service).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'DevOps, CI/CD, Git e Conteinerização de Aplicações',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Sobre contêineres de aplicação (Docker), integração contínua (CI) e práticas DevOps em ambientes corporativos, assinale a alternativa correta:',
    alternativa_a: 'Contêineres virtualizam completamente o hardware físico e carregam um kernel de sistema operacional separado para cada instância.',
    alternativa_b: 'A integração contínua preconiza que cada desenvolvedor integre código no repositório principal no máximo uma vez por semana.',
    alternativa_c: 'Contêineres compartilham o kernel do sistema operacional hospedeiro, oferecendo isolamento de processos e empacotamento portável da aplicação com suas dependências.',
    alternativa_d: 'Em sistemas de versionamento Git, o repositório remoto exclui automaticamente todo o histórico anterior mantendo apenas as duas últimas versões.',
    alternativa_e: 'DevOps dispensa automação de testes e infraestrutura como código, priorizando implantações manuais em produção.',
    gabarito: 'C',
    comentario:
      'Diferente de VMs (que virtualizam hardware e sobem SO completo), contêineres compartilham o kernel do host usando namespaces e cgroups, sendo leves e isolados. CI recomenda integrações frequentes (diárias/múltiplas vezes ao dia) com build e testes automatizados.',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'APIs REST, SOAP, JSON, XML, API Gateway, ESB e Mensageria',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Uma API RESTful exposta por meio de um API Gateway retorna o código de status HTTP 422 (ou família 4XX) para uma requisição POST de cadastro de proposta de crédito. A interpretação técnica correta segundo o padrão HTTP/REST é:',
    alternativa_a: 'JSON é uma linguagem de programação compilada utilizada para executar regras dentro do API Gateway.',
    alternativa_b: 'Respostas da família 4XX indicam erro originado na requisição do cliente (como sintaxe, autenticação ou validação), não devendo ser repetidas de forma idêntica sem correção.',
    alternativa_c: 'O método GET deve ser usado para alterar o estado de recursos críticos no servidor por ser não idempotente.',
    alternativa_d: 'Serviços REST obrigam o uso de envelope XML e contrato WSDL para serialização de payloads.',
    alternativa_e: 'Um código 403 indica que o servidor sofreu timeout ao consultar um serviço externo de mensageria.',
    gabarito: 'B',
    comentario:
      'Códigos 4XX sinalizam erro do cliente (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 422 Unprocessable Entity); reenviar a mesma requisição sem ajuste continuará falhando (diferente de erros transitórios 503). JSON é formato de intercâmbio de dados; SOAP usa XML/WSDL.',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'Design Patterns, ORM, Refatoração e Cloud Native',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Em uma aplicação corporativa Java/TypeScript, deseja-se permitir que diferentes algoritmos de cálculo de tarifa bancária sejam trocados dinamicamente em tempo de execução sem acoplar a classe de negócio a condicionais extensas (if/else). O padrão de projeto GoF mais adequado para esse cenário é:',
    alternativa_a: 'Singleton',
    alternativa_b: 'Strategy',
    alternativa_c: 'Adapter',
    alternativa_d: 'Flyweight',
    alternativa_e: 'Memento',
    gabarito: 'B',
    comentario:
      'O padrão comportamental Strategy encapsula uma família de algoritmos intercambiáveis atrás de uma interface comum, permitindo variar o comportamento em tempo de execução sem acoplamento por condicionais.',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },

  // 5. Engenharia de Software e Metodos Ageis
  {
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'TDD, BDD e ATDD',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Um time ágil está estruturando sua estratégia de qualidade usando TDD e BDD. Assinale a alternativa que descreve corretamente a diferença e a aplicação dessas práticas:',
    alternativa_a: 'No TDD, escrevem-se primeiro cenários em linguagem natural voltada ao negócio; no BDD, escreve-se o código de produção antes de qualquer teste.',
    alternativa_b: 'O TDD segue o ciclo Red-Green-Refactor (escrever teste unitário que falha, implementar o mínimo para passar e refatorar), enquanto o BDD expressa comportamentos esperados em linguagem ubíqua (ex.: Dado/Quando/Então).',
    alternativa_c: 'BDD substitui integralmente a necessidade de testes unitários e impede automação de testes de aceitação.',
    alternativa_d: 'No ciclo do TDD, a refatoração deve ser evitada para não alterar código que já está passando nos testes.',
    alternativa_e: 'Critérios de aceitação no formato "Dado / Quando / Então" são exclusivos do modelo cascata (Waterfall).',
    gabarito: 'B',
    comentario:
      'TDD (Test-Driven Development) orienta o design no nível de código via ciclo Red-Green-Refactor. BDD (Behavior-Driven Development) aproxima negócio e engenharia descrevendo comportamentos em linguagem compartilhada (Gherkin: Dado/Quando/Então). (Tema dos itens 75 e 78 da prova BNB 2022).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Métodos Ágeis (Scrum, Kanban, MVP e Storytelling)',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Comparando Scrum, Kanban e o conceito de MVP (Minimum Viable Product) no gerenciamento ágil de produtos de software, assinale a opção correta:',
    alternativa_a: 'Diferentemente do Scrum, o Kanban não prescreve iterações de tamanho fixo (Sprints), focando em fluxo contínuo, visualização do trabalho e limites de WIP.',
    alternativa_b: 'Em caso de atraso em um projeto de software, adicionar imediatamente novos programadores sempre reduz linearmente o prazo de entrega (Lei de Brooks).',
    alternativa_c: 'O MVP deve conter todas as funcionalidades futuras previstas no roadmap antes de ir ao primeiro usuário.',
    alternativa_d: 'No Scrum, o Product Owner é responsável por definir tecnicamente a arquitetura e atribuir tarefas individuais a cada desenvolvedor.',
    alternativa_e: 'Uma especificação de requisitos ágil é imutável após a primeira reunião de planejamento.',
    gabarito: 'A',
    comentario:
      'Kanban trabalha com fluxo contínuo e limitação de Work In Progress (WIP), sem obrigar Sprints de duração fixa como o Scrum. A Lei de Brooks afirma justamente o oposto de B ("adicionar pessoas a um projeto atrasado o atrasa ainda mais"). (Temas dos itens 76, 81 e 82 da prova BNB 2022).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Análise por Pontos de Função (IFPUG e NESMA)',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Na métrica de Análise por Pontos de Função segundo o manual do IFPUG (CPM), uma transação elementar cuja intenção primária é apresentar informações ao usuário por meio de recuperação de dados SEM realizar cálculos matemáticos, fórmulas ou criação de dados derivados é classificada como:',
    alternativa_a: 'Entrada Externa (EE)',
    alternativa_b: 'Saída Externa (SE / EO)',
    alternativa_c: 'Consulta Externa (CE / EQ)',
    alternativa_d: 'Arquivo Lógico Interno (ALI / ILF)',
    alternativa_e: 'Arquivo de Interface Externa (AIE / EIF)',
    gabarito: 'C',
    comentario:
      'No IFPUG: Consulta Externa (EQ) recupera e apresenta dados sem lógica de processamento com cálculos/dados derivados (se houver cálculo ou dado derivado, torna-se Saída Externa — EO). ALI e AIE são funções de dados, não de transação. (Baseado no item 83 da prova BNB 2022).',
    dificuldade: 'DIFICIL',
    origem: 'INEDITA'
  },

  // 6. Linguagens e Tecnologias de Programacao
  {
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Orientação a Objetos, Exceções, Java (Spring Boot) e .NET Core',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Em Java, uma classe Fruta declara dois construtores: Fruta(double preco, String nome) e Fruta(Fruta outraFruta). Sobre a compilação e o conceito de orientação a objetos envolvido, assinale a alternativa correta:',
    alternativa_a: 'O código não compilará, pois Java proíbe a existência de mais de um construtor na mesma classe.',
    alternativa_b: 'O código compila normalmente, configurando sobrecarga (overloading) de construtores, inclusive com um construtor de cópia.',
    alternativa_c: 'Trata-se de sobrescrita (overriding), que exige obrigatoriamente a anotação @Override no segundo construtor.',
    alternativa_d: 'Construtores em Java devem declarar explicitamente o tipo de retorno void para serem válidos.',
    alternativa_e: 'O segundo construtor não pode acessar atributos privados da instância passada como parâmetro mesmo estando na mesma classe.',
    gabarito: 'B',
    comentario:
      'Java suporta sobrecarga de construtores (assinaturas distintas de parâmetros). Além disso, métodos/construtores da mesma classe podem acessar membros private de outra instância da mesma classe. (Adaptado do item 97 da prova BNB 2022).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Python, JavaScript, HTML5, CSS3 e HTTP/HTTPS',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Considere o código JavaScript abaixo:\n\nclass Retangulo {\n  constructor(altura, largura) { this.altura = altura; this.largura = largura; }\n  get area() { return this.altura * this.largura; }\n}\nclass Quadrado extends Retangulo {\n  constructor(lado) { super(lado, lado); }\n}\nconst q = new Quadrado(15);\nconsole.log(q.area);\n\nQual será o comportamento na execução desse script?',
    alternativa_a: 'Erro de sintaxe: palavra-chave get não pode ser usada dentro de classes ES6.',
    alternativa_b: 'Erro em tempo de execução: função area() não definida.',
    alternativa_c: 'Imprime undefined, pois super() não inicializa propriedades da superclasse.',
    alternativa_d: 'Imprime 225, pois get area() define uma propriedade computada herdada por Quadrado.',
    alternativa_e: 'Imprime 30, somando altura e largura no construtor.',
    gabarito: 'D',
    comentario:
      'O modificador get define um getter acessado como propriedade (q.area, sem parênteses). Quadrado chama super(15, 15) e herda o getter area, retornando 15 * 15 = 225. (Adaptado do item 88 da prova BNB 2022).',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Threads, Escalonamento, Sincronização e Deadlocks',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'No contexto de concorrência, threads e escalonamento de processos em sistemas operacionais, assinale a alternativa correta:',
    alternativa_a: 'Threads pertencentes ao mesmo processo não compartilham espaço de endereçamento de memória (heap), exigindo comunicação exclusiva por sockets.',
    alternativa_b: 'O algoritmo de escalonamento Shortest Job First (SJF) minimiza o tempo médio de espera para um dado conjunto de processos, embora possa causar starvation em processos longos.',
    alternativa_c: 'Um deadlock ocorre apenas quando há um único recurso disponível e uma única thread em execução.',
    alternativa_d: 'A condição de exclusão mútua não faz parte das quatro condições de Coffman necessárias para a ocorrência de deadlock.',
    alternativa_e: 'Threads compartilham a mesma pilha de execução (stack) e os mesmos registradores de CPU simultaneamente.',
    gabarito: 'B',
    comentario:
      'SJF (Shortest Job First) é comprovadamente ótimo quanto ao tempo médio de espera (embora exija estimativa do burst de CPU e possa gerar inanição/starvation). Threads do mesmo processo compartilham heap/código/arquivos, mas cada thread possui sua própria pilha e registradores. (Item 92 e 98 BNB 2022).',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Criptografia Simétrica/Assimétrica, Assinatura e Certificação Digital',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Para garantir autenticidade, integridade e não repúdio de um documento eletrônico assinado digitalmente no padrão de criptografia assimétrica (ICP-Brasil), o procedimento tecnicamente correto consiste em:',
    alternativa_a: 'Cifrar todo o documento com a chave pública do remetente e distribuir sua chave privada aos destinatários.',
    alternativa_b: 'Calcular o resumo criptográfico (hash) do documento e cifrar esse hash com a chave privada do remetente; o destinatário valida usando a chave pública do remetente.',
    alternativa_c: 'Utilizar apenas algoritmo simétrico AES sem certificado digital para garantir o não repúdio perante terceiros.',
    alternativa_d: 'Aplicar uma função hash reversível para recuperar o texto original sem uso de chaves.',
    alternativa_e: 'Transmitir o documento em HTTP puro, dispensando TLS quando há certificado instalado no servidor.',
    gabarito: 'B',
    comentario:
      'Assinatura digital combina função hash (integridade) + cifragem do hash com a chave PRIVADA do signatário (autenticidade e não repúdio). Qualquer destinatário verifica a assinatura com a chave PÚBLICA presente no certificado digital.',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },

  // 7. Bancos de Dados e Governanca de Dados
  {
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Modelagem de Dados, Normalização (1FN–3FN) e Integridade Referencial',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Ao revisar o projeto lógico de um banco de dados relacional para evitar anomalias de atualização, inserção e exclusão, um analista aplica a Terceira Forma Normal (3FN). Para que uma relação já na 2FN esteja na 3FN, é necessário eliminar:',
    alternativa_a: 'Apenas atributos multivalorados, sem analisar dependências entre colunas não chave.',
    alternativa_b: 'Todas as chaves estrangeiras que referenciem outras tabelas do esquema.',
    alternativa_c: 'Dependências funcionais transitivas de atributos não chave em relação à chave primária (incluindo atributos derivados de outros atributos não chave).',
    alternativa_d: 'Todos os índices secundários criados sobre colunas de busca.',
    alternativa_e: 'A chave primária composta em qualquer tabela de relacionamento N:N.',
    gabarito: 'C',
    comentario:
      '1FN elimina grupos repetitivos/atributos multivalorados; 2FN elimina dependências parciais em chaves compostas; 3FN elimina dependências transitivas (um atributo não chave dependendo de outro atributo não chave). (Tema do item 103 da prova BNB 2022).',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'SQL (DDL, DML, DQL), Transações (ACID), Índices e Performance',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Sobre os subconjuntos da linguagem SQL (DDL e DML) e as propriedades ACID das transações em SGBDs relacionais (como PostgreSQL, SQL Server e DB2), assinale a alternativa correta:',
    alternativa_a: 'Comandos DML (como INSERT, UPDATE e DELETE) são usados para modificar a estrutura de tabelas e criar índices.',
    alternativa_b: 'A propriedade de Atomicidade garante que todas as operações de uma transação sejam efetivadas integralmente (COMMIT) ou totalmente desfeitas em caso de falha (ROLLBACK).',
    alternativa_c: 'Um índice em banco de dados exige que a coluna indexada identifique unicamente cada tupla da tabela, não existindo índices não únicos.',
    alternativa_d: 'A integridade referencial é sinônimo da propriedade de Durabilidade do modelo ACID.',
    alternativa_e: 'A cláusula GROUP BY é utilizada exclusivamente em instruções DDL para particionar tabelas físicas.',
    gabarito: 'B',
    comentario:
      'Atomicidade = tudo ou nada (COMMIT/ROLLBACK). Quem modifica estrutura de tabelas é DDL (CREATE/ALTER/DROP), não DML. Índices não precisam ser únicos (exceto UNIQUE INDEX), e integridade referencial refere-se a chaves estrangeiras. (Temas dos itens 104, 107, 108 e 109 da prova BNB 2022).',
    dificuldade: 'FACIL',
    origem: 'INEDITA'
  },
  {
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Governança de Dados (DAMA-DMBoK) e Qualidade de Dados',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'No framework DAMA-DMBoK para Governança de Dados e em arquiteturas analíticas modernas (Data Lake e NoSQL), assinale a afirmação correta:',
    alternativa_a: 'Data Lake aceita exclusivamente dados estruturados em tabelas relacionais normalizadas em 3FN.',
    alternativa_b: 'No DAMA-DMBoK, o Data Steward (mordomo/curador de dados) atua na gestão operacional da qualidade, definição de metadados e conformidade dos ativos de dados sob sua responsabilidade.',
    alternativa_c: 'Bancos NoSQL do tipo chave-valor não permitem recuperar registros diretamente por meio de sua chave associada.',
    alternativa_d: 'A governança de dados no DAMA-DMBoK é uma área isolada sem relação com qualidade, segurança ou arquitetura de dados.',
    alternativa_e: 'Processos de ETL não podem integrar dados oriundos de sistemas legados a um Data Warehouse.',
    gabarito: 'B',
    comentario:
      'No DAMA-DMBoK, a Governança de Dados fica no centro da roda de conhecimento e conta com o papel do Data Steward (curador/mordomo de dados). Data Lakes armazenam dados brutos em múltiplos formatos (estruturados, semiestruturados e não estruturados). (Temas dos itens 99, 100 e 110 da prova BNB 2022).',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  },

  // 8. Computacao em Nuvem
  {
    disciplina: 'Computação em Nuvem',
    assunto: 'Regiões, Zonas de Disponibilidade, Identidade e Segurança em Nuvem',
    banca: 'FGV',
    ano: 2026,
    enunciado:
      'Na arquitetura física e lógica dos principais provedores de computação em nuvem, bem como na aplicação de Infrastructure as Code (IaC), assinale a alternativa correta:',
    alternativa_a: 'Uma Região é um subconjunto físico localizado dentro de uma única Zona de Disponibilidade (AZ).',
    alternativa_b: 'Uma nuvem híbrida é definida apenas como a subdivisão lógica interna de uma nuvem pública sem integração com infraestrutura privada.',
    alternativa_c: 'Uma Região geográfica é composta por uma ou mais Zonas de Disponibilidade (AZs) isoladas quanto a energia e rede, e o IaC permite provisionar e versionar essa infraestrutura por meio de código declarativo.',
    alternativa_d: 'Elasticidade em nuvem significa exclusivamente aumentar a capacidade física comprando servidores locais com meses de antecedência.',
    alternativa_e: 'Instâncias spot/transientes em IaaS oferecem garantia contratual de nunca sofrerem interrupção pelo provedor.',
    gabarito: 'C',
    comentario:
      'Na topologia de nuvem, uma Região contém múltiplas Zonas de Disponibilidade (AZs) isoladas para alta disponibilidade/DR — o inverso do que afirma A. IaC (Terraform, Ansible, CloudFormation) automatiza o provisionamento via código. Instâncias transientes/spot podem ser interrompidas pelo provedor. (Temas dos itens 112, 115, 116, 118 e 119 da prova BNB 2022).',
    dificuldade: 'MEDIA',
    origem: 'INEDITA'
  }
];

export const FGV_ANALISTA_SISTEMAS_PACK: QuestionImportRow[] = RAW_FGV_ANALISTA_PACK.map((row) => ({
  ...row,
  tipo: 'MULTIPLA_ESCOLHA'
}));
