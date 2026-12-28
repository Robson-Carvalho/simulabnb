export interface SyllabusDisciplineDef {
  name: string;
  code: string;
  examWeight: number;
  description: string;
  topics: Array<{
    name: string;
    examWeight: number;
  }>;
}

/**
 * Estrutura curricular oficial extraida do Edital BNB (Especialista Tecnico - Analista de Sistemas)
 * Perfil 1: Desenvolvimento de Sistemas (P1 Conhecimentos Gerais + P2 Conhecimentos Especificos).
 */
export const BNB_ANALISTA_DEV_SYLLABUS: SyllabusDisciplineDef[] = [
  {
    name: 'Língua Portuguesa',
    code: 'LP',
    examWeight: 2.0,
    description:
      'P1 (Gerais): Compreensão e interpretação de textos padrão FGV, coesão, morfossintaxe e reescrita.',
    topics: [
      { name: 'Compreensão, Interpretação e Tipologia Textual (FGV)', examWeight: 2.5 },
      { name: 'Coesão Textual, Referenciação e Conectores', examWeight: 2.0 },
      { name: 'Morfossintaxe, Pontuação, Concordância e Regência', examWeight: 2.0 },
      { name: 'Crase, Colocação Pronominal e Tempos Verbais', examWeight: 1.5 },
      { name: 'Reescrita de Frases e Equivalência Semântica', examWeight: 2.0 }
    ]
  },
  {
    name: 'Raciocínio Lógico e Quantitativo',
    code: 'RLQ',
    examWeight: 1.5,
    description:
      'P1 (Gerais): Lógica proposicional e de argumentação, conjuntos, combinatória, probabilidade e problemas quantitativos.',
    topics: [
      { name: 'Lógica Proposicional, Tabelas-Verdade e Equivalências', examWeight: 2.0 },
      { name: 'Lógica de Argumentação e Lógica de Primeira Ordem', examWeight: 1.5 },
      { name: 'Teoria dos Conjuntos e Leis de Morgan', examWeight: 1.5 },
      { name: 'Análise Combinatória e Probabilidade', examWeight: 2.0 },
      { name: 'Problemas Aritméticos, Geométricos e Matriciais', examWeight: 1.5 }
    ]
  },
  {
    name: 'Lógica de Programação e Estruturas de Dados',
    code: 'LPR',
    examWeight: 3.0,
    description:
      'P2 (Específicos): Algoritmos, expressões, recursividade, programação estruturada/OO, estruturas de dados, ordenação e hashing.',
    topics: [
      { name: 'Algoritmos, Tipos de Dados, Variáveis e Expressões', examWeight: 2.5 },
      { name: 'Estruturas de Controle, Funções e Recursividade', examWeight: 3.0 },
      { name: 'Estruturas de Dados (Pilhas, Filas, Listas e Árvores)', examWeight: 3.0 },
      { name: 'Complexidade, Ordenação, Pesquisa e Hashing', examWeight: 3.0 }
    ]
  },
  {
    name: 'Arquitetura de Software e DevOps',
    code: 'ARQ',
    examWeight: 3.5,
    description:
      'P2 (Específicos): MVC, N camadas, microsserviços, eventos, APIs REST/SOAP, mensageria, contêineres, Design Patterns, CI/CD e Git.',
    topics: [
      { name: 'MVC, N Camadas, Microsserviços e Arquitetura Orientada a Eventos', examWeight: 3.5 },
      { name: 'APIs REST, SOAP, JSON, XML, API Gateway, ESB e Mensageria', examWeight: 3.5 },
      { name: 'Design Patterns, ORM, Refatoração e Cloud Native', examWeight: 3.0 },
      { name: 'DevOps, CI/CD, Git e Conteinerização de Aplicações', examWeight: 3.5 },
      { name: 'Arquitetura Web (W3C) e Soluções Mobile', examWeight: 2.0 }
    ]
  },
  {
    name: 'Engenharia de Software e Métodos Ágeis',
    code: 'ENG',
    examWeight: 3.0,
    description:
      'P2 (Específicos): Scrum, Kanban, MVP, TDD/BDD/ATDD, requisitos, UX, testes de software e Pontos de Função (IFPUG/NESMA).',
    topics: [
      { name: 'Métodos Ágeis (Scrum, Kanban, MVP e Storytelling)', examWeight: 3.0 },
      { name: 'TDD, BDD e ATDD', examWeight: 3.0 },
      { name: 'Requisitos, Histórias de Usuário, UX e Prototipação', examWeight: 2.5 },
      { name: 'Testes de Software (Unitário, Integração, Carga e Automação)', examWeight: 3.0 },
      { name: 'Análise por Pontos de Função (IFPUG e NESMA)', examWeight: 2.5 }
    ]
  },
  {
    name: 'Linguagens e Tecnologias de Programação',
    code: 'LNG',
    examWeight: 3.0,
    description:
      'P2 (Específicos): Java/Spring Boot, .NET Core, Python, JS/HTML5/CSS3, OO, threads/deadlocks, HTTP/HTTPS, criptografia, IA/ML e RPA.',
    topics: [
      { name: 'Orientação a Objetos, Exceções, Java (Spring Boot) e .NET Core', examWeight: 3.5 },
      { name: 'Python, JavaScript, HTML5, CSS3 e HTTP/HTTPS', examWeight: 3.0 },
      { name: 'Threads, Escalonamento, Sincronização e Deadlocks', examWeight: 2.5 },
      { name: 'Criptografia Simétrica/Assimétrica, Assinatura e Certificação Digital', examWeight: 2.5 },
      { name: 'Mobile (Android/iOS/Ionic), RPA, Low/No Code, IA e Machine Learning', examWeight: 2.0 }
    ]
  },
  {
    name: 'Bancos de Dados e Governança de Dados',
    code: 'BD',
    examWeight: 3.5,
    description:
      'P2 (Específicos): Modelagem relacional/dimensional, normalização, SQL (DDL/DML), ACID, índices, NoSQL, ETL/BI/Data Lakes, DAMA-DMBoK e SGBDs.',
    topics: [
      { name: 'Modelagem de Dados, Normalização (1FN–3FN) e Integridade Referencial', examWeight: 3.5 },
      { name: 'SQL (DDL, DML, DQL), Transações (ACID), Índices e Performance', examWeight: 3.5 },
      { name: 'Bancos NoSQL e Administração (PostgreSQL, SQL Server, DB2)', examWeight: 3.0 },
      { name: 'Modelagem Dimensional, ETL, BI, Data Lakes e Big Data', examWeight: 3.0 },
      { name: 'Governança de Dados (DAMA-DMBoK) e Qualidade de Dados', examWeight: 2.5 }
    ]
  },
  {
    name: 'Computação em Nuvem',
    code: 'NUV',
    examWeight: 2.5,
    description:
      'P2 (Específicos): IaaS/PaaS/SaaS, nuvem pública/privada/híbrida, elasticidade, alta disponibilidade, regiões/AZs, segurança e IaC.',
    topics: [
      { name: 'Modelos de Serviço (IaaS, PaaS, SaaS) e Implantação (Pública/Privada/Híbrida)', examWeight: 2.5 },
      { name: 'Alta Disponibilidade, Escalabilidade, Elasticidade e DR', examWeight: 2.5 },
      { name: 'Regiões, Zonas de Disponibilidade, Identidade e Segurança em Nuvem', examWeight: 2.5 },
      { name: 'Infrastructure as Code (IaC), Multicloud e Automação', examWeight: 2.5 }
    ]
  }
];
