import type { QuestionImportRow } from '../schemas/question.schema';

interface RawCeItem {
  num: number;
  disciplina: string;
  assunto: string;
  assertiva: string;
  gabarito: 'C' | 'E';
  comentario: string;
  dificuldade: 'FACIL' | 'MEDIA' | 'DIFICIL';
}

function toCeQuestion(item: RawCeItem): QuestionImportRow {
  const prefix = `[BNB 2022 · Item ${String(item.num).padStart(3, '0')}]`;
  return {
    disciplina: item.disciplina,
    assunto: item.assunto,
    banca: 'Cebraspe',
    ano: 2022,
    enunciado: `${prefix} ${item.assertiva}`,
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

const RAW_PART_2: RawCeItem[] = [
  // Logica de Programacao e Estruturas de Dados (51-62)
  {
    num: 51,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Estruturas de Controle, Funções e Recursividade',
    assertiva:
      'Considere-se o seguinte algoritmo:\n\ninteiro função func(inteiro n)\ninicio\n  se (n == 4)\n    retorne n;\n  senão\n    retorne 2*func(n+1);\nfim\nescreva(func(1));\n\nO resultado final do referido algoritmo é 16.',
    gabarito: 'E',
    comentario:
      'Gabarito definitivo alterado para ERRADO: func(4)=4 -> func(3)=8 -> func(2)=16 -> func(1)=2*16=32 (e não 16).',
    dificuldade: 'MEDIA'
  },
  {
    num: 52,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Complexidade, Ordenação, Pesquisa e Hashing',
    assertiva:
      'A complexidade de tempo do algoritmo bubble sort é do tipo O(n×log n), logo, no caso desse algoritmo, o tempo de execução aumenta exponencialmente com o acréscimo do valor de n.',
    gabarito: 'E',
    comentario:
      'Duplamente errado: a complexidade de tempo do Bubble Sort no pior/médio caso é quadrática O(n²), e nem O(n log n) nem O(n²) representam crescimento exponencial (que seria O(2^n)).',
    dificuldade: 'FACIL'
  },
  {
    num: 53,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Estruturas de Dados (Pilhas, Filas, Listas e Árvores)',
    assertiva:
      'Os elementos de uma fila poderão ser retirados somente na ordem inversa em que foram inseridos, ou seja, respeitando-se o conceito last in, first out.',
    gabarito: 'E',
    comentario:
      'A fila (queue) segue o princípio FIFO (First In, First Out). Quem segue LIFO (Last In, First Out) é a pilha (stack).',
    dificuldade: 'FACIL'
  },
  {
    num: 54,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Algoritmos, Tipos de Dados, Variáveis e Expressões',
    assertiva:
      'O intervalo que corresponde aos números −128 e +127 equivale aos possíveis valores de um número inteiro armazenado em uma variável que aloca dois bytes de memória.',
    gabarito: 'E',
    comentario:
      'Gabarito definitivo alterado para ERRADO: o intervalo −128 a +127 (2^8 valores) corresponde a UM byte (8 bits) com sinal. Dois bytes (16 bits) com sinal abrangem −32.768 a +32.767.',
    dificuldade: 'FACIL'
  },
  {
    num: 55,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Algoritmos, Tipos de Dados, Variáveis e Expressões',
    assertiva:
      'Em um algoritmo, uma constante é um número que, durante a execução do algoritmo, não é alterado.',
    gabarito: 'C',
    comentario:
      'Gabarito definitivo alterado para CERTO: constantes armazenam valores imutáveis durante toda a execução do algoritmo.',
    dificuldade: 'FACIL'
  },
  {
    num: 56,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Algoritmos, Tipos de Dados, Variáveis e Expressões',
    assertiva:
      'Considerando-se o algoritmo:\nq = -4^2 + (-4)^2\nescreva(q)\n\nÉ correto afirmar que o algoritmo escreverá em tela o número 32.',
    gabarito: 'E',
    comentario:
      'Pela precedência da potenciação sobre o sinal unário: -4^2 = -(4^2) = -16, enquanto (-4)^2 = +16. Logo q = -16 + 16 = 0 (não 32).',
    dificuldade: 'MEDIA'
  },
  {
    num: 57,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Algoritmos, Tipos de Dados, Variáveis e Expressões',
    assertiva:
      'Considerando-se que a operação x << y desloque os bits da variável x y vezes para a esquerda e que x >> y desloque-os y vezes para a direita, assumindo p alocada em 2 bytes e:\np = (5<<1) + (4>>2)\nescreva(p)\n\nÉ correto afirmar que o algoritmo escreverá em tela o número 11.',
    gabarito: 'C',
    comentario:
      '5 << 1 = 5 * 2 = 10 (101₂ -> 1010₂); 4 >> 2 = 4 / 4 = 1 (100₂ -> 1₂). Portanto p = 10 + 1 = 11.',
    dificuldade: 'MEDIA'
  },
  {
    num: 58,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Estruturas de Controle, Funções e Recursividade',
    assertiva:
      'Considere o seguinte algoritmo:\n\nfunção real arredonda (real valor)\n  valor = inteiro ((valor)/8.0)*8\n  retorne valor\nreal x\nx = (leia("Digite um valor: "))\nescreva (arredonda(x))\n\nA função arredonda(), presente no algoritmo precedente, retorna o arredondamento de um número de entrada para um valor múltiplo de 8.',
    gabarito: 'C',
    comentario:
      'A divisão por 8.0 truncada para inteiro e multiplicada novamente por 8 resulta sempre no maior múltiplo de 8 menor ou igual ao valor (para valores positivos).',
    dificuldade: 'FACIL'
  },
  {
    num: 59,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Estruturas de Controle, Funções e Recursividade',
    assertiva: 'As funções com operações modificadoras são funções que alteram um conjunto de dados.',
    gabarito: 'C',
    comentario:
      'Em estrutura de dados e POO, operações modificadoras (mutators/setters) alteram o estado interno ou o conjunto de dados manipulado.',
    dificuldade: 'FACIL'
  },
  {
    num: 60,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Estruturas de Controle, Funções e Recursividade',
    assertiva:
      'Considere-se o algoritmo a seguir:\n\ny = 0;\npara i=1 até i<10\n  y = y+i\nescreva (y)\n\nO algoritmo escreverá, em tela, o número 10.',
    gabarito: 'E',
    comentario:
      'O laço acumula a soma de 1 até 9: y = 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 = 45 (nunca 10).',
    dificuldade: 'FACIL'
  },
  {
    num: 61,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Estruturas de Controle, Funções e Recursividade',
    assertiva:
      'Considere o algoritmo a seguir:\na = 5; b = 55; c = 555\nmaior = a\nse maior > b então maior = b\nsenão se maior > c então maior = c\nmenor = c\nse menor < a então menor = a\nsenão se menor < b então menor = b\noutro = a + b + c - maior - menor\nescreva(maior); escreva(menor); escreva(outro)\n\nO resultado correto da execução do algoritmo precedente será: 555, 5, 55.',
    gabarito: 'E',
    comentario:
      'Os operadores relacionais estão invertidos: como maior=5 não é > 55 nem > 555, maior permanece 5; como menor=555 não é < 5 nem < 55, menor permanece 555. A saída é 5, 555, 55.',
    dificuldade: 'MEDIA'
  },
  {
    num: 62,
    disciplina: 'Lógica de Programação e Estruturas de Dados',
    assunto: 'Algoritmos, Tipos de Dados, Variáveis e Expressões',
    assertiva:
      'Assuma-se o seguinte algoritmo:\ndim a[3]\na[0]=1; a[1]=10; a[2]=101\npara i = 0 até 2\n  escreva(a[i]&3)\n\nConsiderando-se & como o operador binário E, é correto afirmar que o resultado apresentado será: 1, 2, 1.',
    gabarito: 'C',
    comentario:
      'Em binário: 1 & 3 = 01 & 11 = 1; 10 & 3 = 1010 & 0011 = 0010 = 2; 101 & 3 = 1100101 & 0000011 = 1. Resultado exato: 1, 2, 1.',
    dificuldade: 'DIFICIL'
  },

  // Arquitetura de Software e DevOps (63-74)
  {
    num: 63,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'MVC, N Camadas, Microsserviços e Arquitetura Orientada a Eventos',
    assertiva: 'No padrão MVC, o componente de modelo gerencia as requisições dos usuários.',
    gabarito: 'E',
    comentario:
      'No MVC, quem recebe e gerencia as requisições dos usuários é o Controller (Controlador); o Model representa dados e regras de negócio.',
    dificuldade: 'FACIL'
  },
  {
    num: 64,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'MVC, N Camadas, Microsserviços e Arquitetura Orientada a Eventos',
    assertiva:
      'Na arquitetura em camadas, os componentes da camada mais interna operam o sistema operacional, ao passo que os da camada mais externa interagem com o usuário.',
    gabarito: 'C',
    comentario:
      'No modelo clássico de arquitetura em camadas (ex.: Sommerville / camadas concêntricas), a camada mais interna lida com infraestrutura/SO e a mais externa corresponde à interface com o usuário.',
    dificuldade: 'MEDIA'
  },
  {
    num: 65,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'DevOps, CI/CD, Git e Conteinerização de Aplicações',
    assertiva:
      'Nos sistemas de versionamento de software, o repositório de artefatos deverá manter as duas últimas versões para backup, o que, por conseguinte, leva à exclusão das demais versões.',
    gabarito: 'E',
    comentario:
      'Sistemas de versionamento mantêm todo o histórico completo de versões (commits/releases) para rastreabilidade e rollback, não apenas as duas últimas.',
    dificuldade: 'FACIL'
  },
  {
    num: 66,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'MVC, N Camadas, Microsserviços e Arquitetura Orientada a Eventos',
    assertiva:
      'Em uma arquitetura orientada a eventos, o produtor identifica um evento que chega ao consumidor de forma assíncrona.',
    gabarito: 'C',
    comentario:
      'Na EDA (Event-Driven Architecture), produtores publicam eventos em canais/brokers e consumidores os processam de modo desacoplado e assíncrono.',
    dificuldade: 'FACIL'
  },
  {
    num: 67,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'DevOps, CI/CD, Git e Conteinerização de Aplicações',
    assertiva:
      'A ferramenta Puppet permite escrever e executar um conjunto de diretivas para gerenciar a configuração de um sistema, seja o operacional, seja uma aplicação.',
    gabarito: 'C',
    comentario:
      'Puppet é uma ferramenta consolidada de gerenciamento de configuração declarativa (manifests) usada em DevOps para SOs e aplicações.',
    dificuldade: 'FACIL'
  },
  {
    num: 68,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'DevOps, CI/CD, Git e Conteinerização de Aplicações',
    assertiva:
      'A organização que investir em DevOps deve estar preparada para automatizar seus processos mediante a execução de scripts pré-definidos.',
    gabarito: 'C',
    comentario:
      'Automação de build, testes, provisionamento e deploy via scripts e pipelines é um dos pilares centrais da cultura DevOps.',
    dificuldade: 'FACIL'
  },
  {
    num: 69,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'DevOps, CI/CD, Git e Conteinerização de Aplicações',
    assertiva:
      'Testes automatizados locais, atualização local a partir do repositório central, novos testes automatizados locais e atualização do repositório central a partir do local são as etapas de integração contínua.',
    gabarito: 'C',
    comentario:
      'Descreve corretamente o fluxo clássico de CI (Martin Fowler): testar localmente, puxar alterações do repositório central, reexecutar testes para validar a integração e enviar (push) ao repositório central.',
    dificuldade: 'MEDIA'
  },
  {
    num: 70,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'DevOps, CI/CD, Git e Conteinerização de Aplicações',
    assertiva:
      'A recomendação da integração é contínua quando prevê que cada desenvolvedor faça, no mínimo, um commit por semana, atualizando o repositório central a partir do repositório local.',
    gabarito: 'E',
    comentario:
      'A recomendação de Integração Contínua (CI) é integrar código ao ramo principal diariamente (várias vezes ao dia), e não uma vez por semana.',
    dificuldade: 'FACIL'
  },
  {
    num: 71,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'DevOps, CI/CD, Git e Conteinerização de Aplicações',
    assertiva:
      'Os contêineres de software virtualizam o hardware físico da máquina em que estão instalados para melhorar o seu desempenho de execução.',
    gabarito: 'E',
    comentario:
      'Virtualizar hardware físico é papel de hypervisors/Máquinas Virtuais (VMs). Contêineres virtualizam em nível de sistema operacional, compartilhando o kernel do host.',
    dificuldade: 'FACIL'
  },
  {
    num: 72,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'DevOps, CI/CD, Git e Conteinerização de Aplicações',
    assertiva:
      'Ao conteinerizar uma aplicação, ela passa a ser executada de forma independente do sistema operacional e isolada de outras aplicações, o que aumenta a sua eficiência.',
    gabarito: 'C',
    comentario:
      'Gabarito oficial definitivo Cebraspe: CERTO. A banca adotou a perspectiva de portabilidade e isolamento da aplicação empacotada com suas bibliotecas/dependências frente às configurações do SO hospedeiro.',
    dificuldade: 'MEDIA'
  },
  {
    num: 73,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'APIs REST, SOAP, JSON, XML, API Gateway, ESB e Mensageria',
    assertiva:
      'JSON (JavaScript Object Notation) é uma linguagem de programação utilizada para construir APIs.',
    gabarito: 'E',
    comentario:
      'JSON é um formato leve de intercâmbio/serialização de dados baseado em texto, e não uma linguagem de programação.',
    dificuldade: 'FACIL'
  },
  {
    num: 74,
    disciplina: 'Arquitetura de Software e DevOps',
    assunto: 'APIs REST, SOAP, JSON, XML, API Gateway, ESB e Mensageria',
    assertiva:
      'Usuários que recebem um código de status HTTP 4XX podem refazer a solicitação mesmo sem alterar nada e ter sucesso na próxima resposta.',
    gabarito: 'E',
    comentario:
      'Códigos 4XX indicam erro na requisição do cliente (ex.: 400, 401, 403, 404, 422); repetir exatamente a mesma requisição sem correção não produzirá sucesso.',
    dificuldade: 'FACIL'
  },

  // Engenharia de Software e Metodos Ageis (75-86)
  {
    num: 75,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'TDD, BDD e ATDD',
    assertiva:
      'No desenvolvimento guiado por testes (TDD), utiliza-se uma linguagem derivada do domínio do negócio para a definição dos casos de testes, ao passo que, no desenvolvimento orientado por comportamento (BDD), prioriza-se uma linguagem de programação que apoie a correção na implementação dos cenários de uso.',
    gabarito: 'E',
    comentario:
      'Conceitos invertidos: BDD utiliza linguagem ubíqua derivada do domínio do negócio (Dado/Quando/Então), enquanto TDD foca em testes unitários escritos na linguagem de programação do projeto.',
    dificuldade: 'FACIL'
  },
  {
    num: 76,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Métodos Ágeis (Scrum, Kanban, MVP e Storytelling)',
    assertiva:
      'Durante um projeto de um software, caso haja algum eventual atraso no desenvolvimento do produto, a solução com efeitos mais imediatos será a contratação, com urgência, de mais programadores, a fim de que o cronograma de execução do projeto mantenha-se em dia.',
    gabarito: 'E',
    comentario:
      'Contradiz frontalmente a Lei de Brooks ("Adicionar mão de obra a um projeto de software atrasado o torna ainda mais atrasado", pelo custo de onboarding e comunicação).',
    dificuldade: 'FACIL'
  },
  {
    num: 77,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Requisitos, Histórias de Usuário, UX e Prototipação',
    assertiva:
      'No gerenciamento de requisitos, uma adequada configuração, em particular, de uma especificação tem a propriedade de ser imutável.',
    gabarito: 'C',
    comentario:
      'Gabarito oficial definitivo Cebraspe: CERTO. Em gerência de configuração de software (baseline), uma versão específica/configuração congelada de uma especificação é imutável (qualquer mudança gera uma nova versão/baseline).',
    dificuldade: 'DIFICIL'
  },
  {
    num: 78,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Requisitos, Histórias de Usuário, UX e Prototipação',
    assertiva:
      'Em uma história de usuário, em que se deseja fazer login com a impressão digital do cliente para o seu acesso à sua conta bancária, um exemplo correto de critério de aceitação é: dado que estou realizando login com minha digital, quando eu colocar o dedo cadastrado no leitor, então consigo acessar minha conta.',
    gabarito: 'C',
    comentario:
      'Estrutura clássica de critério de aceitação em BDD/Gherkin (Dado / Quando / Então) verificável e centrada no usuário.',
    dificuldade: 'FACIL'
  },
  {
    num: 79,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Requisitos, Histórias de Usuário, UX e Prototipação',
    assertiva:
      'Um dos critérios de boa qualidade para uma história de usuário é o denominado critério pequeno, ou seja, aquele cujo desenvolvimento da história deve representar um trabalho desenvolvido dentro de um limite de tempo de duração específica.',
    gabarito: 'E',
    comentario:
      'Gabarito oficial definitivo Cebraspe: ERRADO. O critério Small (INVEST) relaciona-se a esforço/escopo dimensionável e entregável em uma iteração, não a um limite rígido de tempo de duração específica.',
    dificuldade: 'DIFICIL'
  },
  {
    num: 80,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Requisitos, Histórias de Usuário, UX e Prototipação',
    assertiva:
      'Para capturar os requisitos da interface de um sistema, os protótipos podem ser desenhados como mockups, mesmo que estes não permitam interações do usuário com a execução das funcionalidades.',
    gabarito: 'C',
    comentario:
      'Protótipos de baixa/média fidelidade e mockups estáticos são amplamente empregados para elicitar e validar requisitos visuais e fluxos de tela antes da codificação.',
    dificuldade: 'FACIL'
  },
  {
    num: 81,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Métodos Ágeis (Scrum, Kanban, MVP e Storytelling)',
    assertiva:
      'MVP (mínimo produto viável) é um protótipo do sistema que é simples o suficiente para testar as características técnicas de um produto bem como é o conceito de uma solução utilizável e valiosa para o negócio.',
    gabarito: 'E',
    comentario:
      'Gabarito oficial definitivo Cebraspe: ERRADO. O MVP não é um mero protótipo técnico descartável, mas sim uma versão mínima funcional do próprio produto capaz de validar hipóteses de negócio em produção.',
    dificuldade: 'MEDIA'
  },
  {
    num: 82,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Métodos Ágeis (Scrum, Kanban, MVP e Storytelling)',
    assertiva:
      'Diferentemente do Scrum, o Kanban não prescreve iterações com metas pré-definidas e de mesmo tamanho para a execução de atividades, como, por exemplo, as de planejamento, de desenvolvimento e de liberação.',
    gabarito: 'C',
    comentario:
      'Scrum opera com Sprints time-boxed (tamanho fixo); Kanban foca em fluxo contínuo, visualização do quadro e limite de trabalho em progresso (WIP).',
    dificuldade: 'FACIL'
  },
  {
    num: 83,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Análise por Pontos de Função (IFPUG e NESMA)',
    assertiva:
      'Segundo o IFPUG, na contagem de pontos de função, o número de consultas externas (EQs) considera a quantidade de recuperação de dados gerados por dados derivados matematicamente de arquivos de interface externa (EIFs).',
    gabarito: 'E',
    comentario:
      'No manual IFPUG, Consulta Externa (EQ) NÃO contém cálculos matemáticos nem cria dados derivados — quando há cálculo ou derivação, a transação classifica-se como Saída Externa (EO).',
    dificuldade: 'DIFICIL'
  },
  {
    num: 84,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Testes de Software (Unitário, Integração, Carga e Automação)',
    assertiva:
      'Na seleção de casos para os testes de unidade, uma estratégia eficaz é a do teste baseado em diretriz, em que os casos são escolhidos com base nas indicações geradas a partir de erros mais comuns identificados no desenvolvimento dos programas.',
    gabarito: 'C',
    comentario:
      'Conforme Ian Sommerville (Engenharia de Software), o teste baseado em diretrizes (guideline-based testing) escolhe casos que refletem erros recorrentes de programação (ex.: sequências vazias, limites de arrays, nulos).',
    dificuldade: 'MEDIA'
  },
  {
    num: 85,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Testes de Software (Unitário, Integração, Carga e Automação)',
    assertiva:
      'O teste com base em casos de uso é um procedimento efetivo para se alcançar o resultado pretendido com um teste de integração do sistema.',
    gabarito: 'C',
    comentario:
      'Casos de uso exercitam interações entre múltiplos componentes ponta a ponta, sendo muito eficazes para testes de integração e de sistema.',
    dificuldade: 'MEDIA'
  },
  {
    num: 86,
    disciplina: 'Engenharia de Software e Métodos Ágeis',
    assunto: 'Testes de Software (Unitário, Integração, Carga e Automação)',
    assertiva:
      'O teste automatizado usualmente é mais apropriado que o teste manual quando a interface do usuário do aplicativo muda consideravelmente em prazos curtos e a automação de teste ainda não está disponível.',
    gabarito: 'E',
    comentario:
      'Interfaces muito voláteis quebram scripts automatizados constantemente, elevando o custo de manutenção — nesse cenário, testes manuais/exploratórios são mais indicados até a UI estabilizar.',
    dificuldade: 'FACIL'
  },

  // Linguagens e Tecnologias de Programacao (87-98)
  {
    num: 87,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Python, JavaScript, HTML5, CSS3 e HTTP/HTTPS',
    assertiva:
      'Considere-se o seguinte código Python:\n\nclass Animal():\n  def mamifero(self): print("possui mama")\nclass pombo(Animal):\n  def idade(self): print("define a idade pombo")\n  def cor(self): print("define a cor pombo")\n  def mamifero(self): print("pombo não é mamifero")\nclass coelho(Animal):\n  def idade(self): print("define a idade do coelho")\n  def cor(self): print("define a cor do coelho")\nclass cavalo(Animal):\n  def idade(self): print("define a idade do cavalo")\n  def cor(self): print("define a cor do cavalo")\n\nobj1 = coelho(); obj2 = pombo(); obj3 = cavalo()\nfor type in (obj1, obj2, obj3):\n  type.idade(); type.cor(); type.mamifero()\n\nA saída apresenta os dados de coelho ("possui mama"), pombo ("pombo não é mamífero") e cavalo ("possui mama"), nessa ordem.',
    gabarito: 'C',
    comentario:
      'Conceitualmente CERTO (herança + polimorfismo/sobrescrita em pombo.mamifero). Observação oficial: o Cebraspe anulou este item no gabarito definitivo por divergência de acento ("mamifero" no código vs. "mamífero" na saída) e aspas tipográficas.',
    dificuldade: 'MEDIA'
  },
  {
    num: 88,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Python, JavaScript, HTML5, CSS3 e HTTP/HTTPS',
    assertiva:
      'Considere-se o seguinte código JavaScript:\n\nclass Retangulo {\n  constructor(altura, largura) { this.altura = altura; this.largura = largura; }\n  get area() { return this.calcArea(); }\n  calcArea() { return this.altura * this.largura; }\n}\nclass Quadrado extends Retangulo {\n  constructor(lado) { super(lado, lado); }\n}\nconst quadrado = new Retangulo(10, 10);\nconst quad = new Quadrado(15);\nconsole.log(quadrado.area);\nconsole.log(quad.area);\n\nO resultado da execução do código precedente será: "Erro: função area() não definida."',
    gabarito: 'E',
    comentario:
      'O código executa sem erros e imprime 100 e 225, pois get area() define uma propriedade getter válida em classes ES6, herdada por Quadrado.',
    dificuldade: 'FACIL'
  },
  {
    num: 89,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Python, JavaScript, HTML5, CSS3 e HTTP/HTTPS',
    assertiva:
      'A tag <article> é um dos novos elementos de seção em HTML5 e é usada para representar um artigo. O conteúdo dentro da tag <article> é independente de outro conteúdo do site (mesmo que possa ser relacionado).',
    gabarito: 'C',
    comentario:
      'Na especificação W3C do HTML5, <article> representa uma composição autônoma e distribuível de forma independente (post, notícia, comentário etc.).',
    dificuldade: 'FACIL'
  },
  {
    num: 90,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Python, JavaScript, HTML5, CSS3 e HTTP/HTTPS',
    assertiva: 'A tag <table> permite que uma tabela seja inserida em um código HTML5.',
    gabarito: 'C',
    comentario:
      'Correto: o elemento <table> define dados tabulares em HTML5 (junto com <thead>, <tbody>, <tr>, <th>, <td>).',
    dificuldade: 'FACIL'
  },
  {
    num: 91,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Mobile (Android/iOS/Ionic), RPA, Low/No Code, IA e Machine Learning',
    assertiva:
      'Low code foi criado para desenvolver interfaces que funcionassem sem alfabetização em nenhum idioma e, principalmente, sem alfabetização em inglês.',
    gabarito: 'E',
    comentario:
      'Low-code refere-se a plataformas de desenvolvimento rápido com modelagem visual e mínima escrita manual de código — nada tem a ver com ausência de alfabetização.',
    dificuldade: 'FACIL'
  },
  {
    num: 92,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Threads, Escalonamento, Sincronização e Deadlocks',
    assertiva:
      'Threads permitem, em um processo, que várias execuções, em grande parte independentes umas das outras, ocorram no mesmo ambiente de processo.',
    gabarito: 'C',
    comentario:
      'Threads são fluxos de execução concorrentes dentro de um mesmo processo, compartilhando espaço de endereçamento e recursos do processo.',
    dificuldade: 'FACIL'
  },
  {
    num: 93,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Criptografia Simétrica/Assimétrica, Assinatura e Certificação Digital',
    assertiva:
      'Para validar o HTTP de um site, é necessário que este tenha um certificado de segurança SSL (secure socket layer), o qual é emitido por um validador de criptografia.',
    gabarito: 'E',
    comentario:
      'Certificados digitais SSL/TLS habilitam HTTPS (não validam HTTP puro) e são emitidos por uma Autoridade Certificadora (CA/AC), não por "validador de criptografia".',
    dificuldade: 'FACIL'
  },
  {
    num: 94,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Criptografia Simétrica/Assimétrica, Assinatura e Certificação Digital',
    assertiva:
      'Existem vários modelos de ataque para esquemas de assinatura digital, classificados de acordo com os recursos disponíveis para o invasor e a capacidade visada por um invasor, como CMA (chosen message attack). O adversário pode escolher mensagens para que sejam assinadas, após conhecer a chave pública do assinante.',
    gabarito: 'C',
    comentario:
      'No ataque de mensagem escolhida (CMA — Chosen Message Attack), o adversário conhece a chave pública do signatário e consegue obter assinaturas válidas de mensagens escolhidas por ele.',
    dificuldade: 'DIFICIL'
  },
  {
    num: 95,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Mobile (Android/iOS/Ionic), RPA, Low/No Code, IA e Machine Learning',
    assertiva:
      'Classificadores bayesianos são classificadores estatísticos usados para predizer a probabilidade de pertinência de um objeto a determinada classe.',
    gabarito: 'C',
    comentario:
      'Baseados no Teorema de Bayes (ex.: Naive Bayes), estimam a probabilidade a posteriori de uma instância pertencer a cada classe.',
    dificuldade: 'FACIL'
  },
  {
    num: 96,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Mobile (Android/iOS/Ionic), RPA, Low/No Code, IA e Machine Learning',
    assertiva:
      'RPA consiste num microcontrolador de 8 bits, com componentes complementares, para facilitar a programação e a incorporação em outros circuitos.',
    gabarito: 'E',
    comentario:
      'RPA (Robotic Process Automation) é automação de processos de negócio por robôs de software (ex.: UiPath, Automation Anywhere), não um microcontrolador de hardware (que descreve um Arduino/AVR).',
    dificuldade: 'FACIL'
  },
  {
    num: 97,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Orientação a Objetos, Exceções, Java (Spring Boot) e .NET Core',
    assertiva:
      'Considere a classe Java Fruta com dois construtores: Fruta(double fPreco, String fNome) e Fruta(Fruta fruta), instanciados no main com new Fruta(399, "Laranja Lima") e new Fruta(f1). O código apresentado não será compilado, pois há dois métodos construtores.',
    gabarito: 'E',
    comentario:
      'Java suporta perfeitamente sobrecarga (overloading) de construtores com assinaturas de parâmetros diferentes. O código compila e executa normalmente.',
    dificuldade: 'FACIL'
  },
  {
    num: 98,
    disciplina: 'Linguagens e Tecnologias de Programação',
    assunto: 'Threads, Escalonamento, Sincronização e Deadlocks',
    assertiva:
      'O algoritmo de escalonamento que proporciona os menores tempos médios de execução e de espera é conhecido como menor tarefa primeiro, ou SJF (shortest job first).',
    gabarito: 'C',
    comentario:
      'O escalonamento SJF (Shortest Job First) é comprovadamente ótimo para minimizar o tempo médio de espera de um conjunto de processos prontos.',
    dificuldade: 'FACIL'
  },

  // Bancos de Dados e Governanca de Dados (99-110)
  {
    num: 99,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Bancos NoSQL e Administração (PostgreSQL, SQL Server, DB2)',
    assertiva:
      'Um sistema de armazenamento de valor-chave é um sistema que fornece uma maneira de armazenar ou atualizar um registro com uma chave associada e recuperar o registro com determinada chave.',
    gabarito: 'C',
    comentario:
      'Definição exata de bancos NoSQL chave-valor (ex.: Redis, DynamoDB): acesso direto via chave única para armazenar, atualizar e recuperar valores.',
    dificuldade: 'FACIL'
  },
  {
    num: 100,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Modelagem Dimensional, ETL, BI, Data Lakes e Big Data',
    assertiva:
      'O termo data lake é usado para se referir a uma arquitetura em que os dados são armazenados em vários sistemas de armazenamento de dados e em diferentes formatos, inclusive em sistemas de arquivos, mas podem ser consultados em um único sistema.',
    gabarito: 'C',
    comentario:
      'Data lakes armazenam dados brutos em formatos diversos (estruturados, semiestruturados e não estruturados, arquivos/objetos) unificando a camada de consulta e análise.',
    dificuldade: 'MEDIA'
  },
  {
    num: 101,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Modelagem de Dados, Normalização (1FN–3FN) e Integridade Referencial',
    assertiva:
      'Modelo físico é o modelo de dados que representa a estrutura de dados de um banco de dados conforme vista pelo usuário do sistema de gerenciamento de banco de dados.',
    gabarito: 'E',
    comentario:
      'O modelo físico descreve como os dados são armazenados fisicamente (arquivos, índices, partições, tipos internos do SGBD). A visão do usuário corresponde ao nível conceitual/externo.',
    dificuldade: 'FACIL'
  },
  {
    num: 102,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Modelagem de Dados, Normalização (1FN–3FN) e Integridade Referencial',
    assertiva:
      'Um modelo de dados relacional, cujo esquema é visto como um gráfico em que os tipos de relacionamento são arcos e os tipos de objetos são nós, é um modelo de banco de dados projetado como uma abordagem flexível para representar objetos e seus relacionamentos.',
    gabarito: 'E',
    comentario:
      'A descrição de nós e arcos refere-se ao modelo em REDE ou orientado a GRAFOS, e não ao modelo relacional (baseado em tabelas/relações).',
    dificuldade: 'FACIL'
  },
  {
    num: 103,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Modelagem de Dados, Normalização (1FN–3FN) e Integridade Referencial',
    assertiva:
      'Na terceira forma normal, devem-se eliminar os campos que podem ser obtidos pela equação de outros campos da mesma tabela.',
    gabarito: 'C',
    comentario:
      'Na 3FN eliminam-se dependências transitivas entre atributos não chave — incluindo atributos derivados/calculados a partir de outros campos não chave da mesma relação.',
    dificuldade: 'MEDIA'
  },
  {
    num: 104,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Modelagem de Dados, Normalização (1FN–3FN) e Integridade Referencial',
    assertiva:
      'Denomina-se integridade referencial a declaração de um atributo ou um conjunto de atributos para ser de um domínio específico para que se garanta que todas as operações aplicadas sejam executadas de forma íntegra ou desfeitas totalmente voltando ao estado anterior às aplicações das operações.',
    gabarito: 'E',
    comentario:
      'Mistura integridade de domínio com atomicidade de transações. Integridade referencial garante a consistência entre chave estrangeira e chave primária referenciada. (Observação: item também anulado/questionado no definitivo por redação defeituosa).',
    dificuldade: 'MEDIA'
  },
  {
    num: 105,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Modelagem Dimensional, ETL, BI, Data Lakes e Big Data',
    assertiva:
      'As operações denominadas slicing consistem em selecionar valores específicos para certos intervalos, que são, então, exibidos em cima da tabulação cruzada e permitem que usuários vejam dados em qualquer nível de detalhamento desejado.',
    gabarito: 'C',
    comentario:
      'Gabarito oficial definitivo Cebraspe: CERTO. A banca considerou válida a definição apresentada para fatiamento (slicing) em cubos OLAP/tabulação cruzada.',
    dificuldade: 'MEDIA'
  },
  {
    num: 106,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'SQL (DDL, DML, DQL), Transações (ACID), Índices e Performance',
    assertiva:
      'Considere-se a tabela e o script SQL a seguir:\n\nTabela: colaboradores\n| id | sexo      | idade |\n| 1  | Masculino | 32    |\n| 2  | Feminino  | 0     |\n| 3  | Feminino  | 30    |\n\nSELECT avg(idade), sexo\nFROM colaboradores\nGROUP BY sexo\n\nO resultado da consulta SQL é:\navg(idade) | sexo\n15         | Feminino\n32         | Masculino',
    gabarito: 'C',
    comentario:
      'Como o valor 0 (zero) não é NULL, ele entra no cálculo da média: para Feminino, AVG = (0 + 30) / 2 = 15; para Masculino, AVG = 32 / 1 = 32.',
    dificuldade: 'FACIL'
  },
  {
    num: 107,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'SQL (DDL, DML, DQL), Transações (ACID), Índices e Performance',
    assertiva:
      'A linguagem de manipulação de dados (DML) inclui instruções que modificam a estrutura de um banco de dados.',
    gabarito: 'E',
    comentario:
      'Instruções que modificam a estrutura (CREATE, ALTER, DROP) pertencem à DDL (Data Definition Language). DML manipula registros (INSERT, UPDATE, DELETE).',
    dificuldade: 'FACIL'
  },
  {
    num: 108,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'SQL (DDL, DML, DQL), Transações (ACID), Índices e Performance',
    assertiva:
      'Um índice de banco de dados é uma estrutura que deve receber um ou mais atributos de uma relação que identificam uma única tupla.',
    gabarito: 'E',
    comentario:
      'Índices não precisam identificar unicamente uma tupla — existem índices secundários não únicos (apenas índices UNIQUE ou chaves primárias impõem unicidade).',
    dificuldade: 'FACIL'
  },
  {
    num: 109,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'SQL (DDL, DML, DQL), Transações (ACID), Índices e Performance',
    assertiva:
      'Em sistemas de bancos de dados, uma transação é a estrutura do banco de dados destinada a garantir que o valor que aparece em uma relação para dado conjunto de atributos também apareça em determinado conjunto de atributos em outra relação.',
    gabarito: 'E',
    comentario:
      'O enunciado descreve integridade referencial (chave estrangeira), e não uma transação (unidade lógica de trabalho com propriedades ACID).',
    dificuldade: 'FACIL'
  },
  {
    num: 110,
    disciplina: 'Bancos de Dados e Governança de Dados',
    assunto: 'Governança de Dados (DAMA-DMBoK) e Qualidade de Dados',
    assertiva:
      'O DAMA-DMBoK introduz a figura do mordomo de dados, indivíduo cujo trabalho é administrar a propriedade ou os dados de outra pessoa.',
    gabarito: 'C',
    comentario:
      'No DAMA-DMBoK, Data Steward (traduzido como mordomo ou curador de dados) é o responsável por administrar/zelar pela qualidade e governança dos ativos de dados em nome da organização.',
    dificuldade: 'MEDIA'
  },

  // Computacao em Nuvem (111-120)
  {
    num: 111,
    disciplina: 'Computação em Nuvem',
    assunto: 'Modelos de Serviço (IaaS, PaaS, SaaS) e Implantação (Pública/Privada/Híbrida)',
    assertiva:
      'A nuvem é um paradigma computacional baseado em um reservatório de recursos virtualizados, facilmente utilizáveis e acessíveis. Esses recursos podem ser dinamicamente reconfigurados para ajustar à carga variável do sistema, permitindo o uso otimizado desses.',
    gabarito: 'C',
    comentario:
      'Definição clássica de Computação em Nuvem (Vaquero et al. / NIST): pool de recursos virtualizados, acesso sob demanda e reconfiguração elástica conforme a carga.',
    dificuldade: 'FACIL'
  },
  {
    num: 112,
    disciplina: 'Computação em Nuvem',
    assunto: 'Modelos de Serviço (IaaS, PaaS, SaaS) e Implantação (Pública/Privada/Híbrida)',
    assertiva:
      'Na infraestrutura como serviço (IaaS), a precificação classificada como transiente sofre forte influência nos custos das instâncias contratadas, em razão de não haver garantia quanto à disponibilidade futura da instância, recaindo, assim, ao usuário a necessidade de implementar tratamento de interrupções no fornecimento desses recursos.',
    gabarito: 'C',
    comentario:
      'Descreve instâncias spot / preemptíveis (transientes): preços muito menores, mas sujeitas a interrupção pelo provedor, exigindo tolerância a falhas na aplicação.',
    dificuldade: 'MEDIA'
  },
  {
    num: 113,
    disciplina: 'Computação em Nuvem',
    assunto: 'Infrastructure as Code (IaC), Multicloud e Automação',
    assertiva:
      'Em um ambiente multicloud, as ferramentas de orquestração (chamadas de orquestrador de nuvem) podem agir como gerentes dos diversos recursos de infraestrutura que uma aplicação necessite e que estejam presentes em um ou mais provedores.',
    gabarito: 'C',
    comentario:
      'Orquestradores multicloud coordenam provisionamento, rede e ciclo de vida de recursos distribuídos em múltiplos provedores de nuvem.',
    dificuldade: 'FACIL'
  },
  {
    num: 114,
    disciplina: 'Computação em Nuvem',
    assunto: 'Alta Disponibilidade, Escalabilidade, Elasticidade e DR',
    assertiva:
      'A elasticidade manual é feita por meio de APIs disponibilizadas pelos provedores e disparadas manualmente pelos usuários que podem monitorar as ações de elasticidade que julgar pertinentes de serem ativadas.',
    gabarito: 'E',
    comentario:
      'Gabarito oficial definitivo Cebraspe: ERRADO. Na literatura de computação em nuvem (NIST/Herbst), elasticidade caracteriza-se pelo provisionamento e liberação autônomos/automáticos sob demanda; o acionamento manual via API não configura elasticidade plena.',
    dificuldade: 'MEDIA'
  },
  {
    num: 115,
    disciplina: 'Computação em Nuvem',
    assunto: 'Alta Disponibilidade, Escalabilidade, Elasticidade e DR',
    assertiva:
      'A elasticidade é uma característica essencial das plataformas de nuvem, pois permite que a nuvem permaneça eficiente quando há um aumento significativo no número de recursos ou no número de usuários.',
    gabarito: 'E',
    comentario:
      'Gabarito oficial definitivo Cebraspe: ERRADO. O enunciado descreve ESCALABILIDADE (capacidade de sustentar crescimento de carga/usuários mantendo eficiência), enquanto elasticidade envolve adaptação dinâmica tanto para expandir quanto para reduzir recursos conforme a variação da demanda.',
    dificuldade: 'MEDIA'
  },
  {
    num: 116,
    disciplina: 'Computação em Nuvem',
    assunto: 'Regiões, Zonas de Disponibilidade, Identidade e Segurança em Nuvem',
    assertiva:
      'Na nomenclatura de nuvem computacional, uma região é um subconjunto de recursos de computação dentro de uma zona de disponibilidade que pode ter várias regiões. Entretanto cada região só pode pertencer apenas a uma zona de disponibilidade.',
    gabarito: 'E',
    comentario:
      'Hierarquia invertida: uma REGIÃO geográfica contém várias ZONAS DE DISPONIBILIDADE (AZs) isoladas, e cada zona pertence a uma única região.',
    dificuldade: 'FACIL'
  },
  {
    num: 117,
    disciplina: 'Computação em Nuvem',
    assunto: 'Infrastructure as Code (IaC), Multicloud e Automação',
    assertiva:
      'Sky computing é definida como um nível acima da computação em nuvem, uma vez que seus recursos são dinamicamente provisionados em diversos provedores.',
    gabarito: 'C',
    comentario:
      'Na literatura acadêmica (UC Berkeley), Sky Computing propõe uma camada de abstração acima das nuvens individuais para provisionamento dinâmico interprovedores. (Observação oficial: item anulado no definitivo por extrapolação do edital).',
    dificuldade: 'DIFICIL'
  },
  {
    num: 118,
    disciplina: 'Computação em Nuvem',
    assunto: 'Modelos de Serviço (IaaS, PaaS, SaaS) e Implantação (Pública/Privada/Híbrida)',
    assertiva:
      'Uma nuvem do tipo híbrida é a separação lógica de uma parte de uma nuvem pública em uma nuvem privada.',
    gabarito: 'E',
    comentario:
      'Nuvem híbrida combina duas ou mais infraestruturas distintas (privada e pública) integradas por tecnologia que permite portabilidade de dados e aplicações. Separação lógica em nuvem pública é VPC (Virtual Private Cloud).',
    dificuldade: 'FACIL'
  },
  {
    num: 119,
    disciplina: 'Computação em Nuvem',
    assunto: 'Infrastructure as Code (IaC), Multicloud e Automação',
    assertiva:
      'Infrastructure as code (IaC) consiste na utilização de uma linguagem de codificação descritiva de alto nível cujo objetivo é automatizar o provisionamento da infraestrutura de TI.',
    gabarito: 'C',
    comentario:
      'IaC (como Terraform, Pulumi, CloudFormation) utiliza código declarativo/descritivo versionável para automatizar a criação e gestão da infraestrutura.',
    dificuldade: 'FACIL'
  },
  {
    num: 120,
    disciplina: 'Computação em Nuvem',
    assunto: 'Modelos de Serviço (IaaS, PaaS, SaaS) e Implantação (Pública/Privada/Híbrida)',
    assertiva:
      'O acrônimo XaaS (everything as a service) tem sido usado para identificar uma modalidade de serviços que é ofertada em uma camada acima do modelo SaaS (software as a service) nos ambientes multicloud.',
    gabarito: 'E',
    comentario:
      'XaaS (Anything/Everything as a Service) é um termo guarda-chuva que engloba qualquer categoria de serviço em nuvem (IaaS, PaaS, SaaS, FaaS, DBaaS), não uma camada acima do SaaS. (Observação oficial: item anulado no definitivo).',
    dificuldade: 'MEDIA'
  }
];

export const BNB_2022_PART_2: QuestionImportRow[] = RAW_PART_2.map(toCeQuestion);
