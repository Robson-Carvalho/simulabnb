import { ArrowRight, CheckCircle2, RotateCcw, Scissors, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/utils';
import { getStoredToken } from '@/services/api';

const EDITAL_MATRIX = [
  { group: 'P1', code: 'LP', name: 'Língua Portuguesa', focus: 'Interpretação, coesão, morfossintaxe e reescrita' },
  { group: 'P1', code: 'RLQ', name: 'Raciocínio Lógico e Quantitativo', focus: 'Proposições, equivalências, conjuntos e combinatória' },
  { group: 'P2', code: 'LPR', name: 'Lógica de Programação e Estruturas de Dados', focus: 'Recursividade, complexidade, ordenação, pilhas e filas' },
  { group: 'P2', code: 'ARQ', name: 'Arquitetura de Software e DevOps', focus: 'MVC, microsserviços, eventos, REST, Docker e CI/CD' },
  { group: 'P2', code: 'ENG', name: 'Engenharia de Software e Métodos Ágeis', focus: 'Scrum, Kanban, TDD/BDD, requisitos, testes e IFPUG' },
  { group: 'P2', code: 'LNG', name: 'Linguagens e Tecnologias de Programação', focus: 'Java/Spring, .NET, Python, JS, threads e criptografia' },
  { group: 'P2', code: 'BD', name: 'Bancos de Dados e Governança', focus: 'Normalização 1FN–3FN, SQL, ACID, NoSQL, BI e DAMA-DMBoK' },
  { group: 'P2', code: 'NUV', name: 'Computação em Nuvem', focus: 'IaaS/PaaS/SaaS, elasticidade, regiões/AZs e IaC' }
];

const WORKFLOW_MODULES = [
  {
    index: '01',
    title: 'Banco de Questões com Eliminação por Tesoura',
    detail:
      '120 itens reais do último concurso (BNB 2022 · Cebraspe) + baterias no padrão FGV (A–E), com leitura editorial, código em fonte monoespaçada e corte de alternativas.'
  },
  {
    index: '02',
    title: 'Simulados Cronometrados por Banca ou Matéria',
    detail:
      'Monte provas no formato Cebraspe (Certo/Errado) ou FGV (A–E) com relógio regressivo, correção imediata e gabarito comentado questão a questão.'
  },
  {
    index: '03',
    title: 'Cronograma Semanal Orientado ao Peso do Edital',
    detail:
      'Quadro de segunda a domingo com blocos de teoria, questões, revisões 24h/7d e simulados, acompanhando a distribuição real de carga por disciplina.'
  },
  {
    index: '04',
    title: 'Diagnóstico Real sem Dados Fictícios',
    detail:
      'Gráficos de aproveitamento por matéria, evolução diária e raio-x de pontos abaixo da sua meta calculados exclusivamente sobre o seu histórico real.'
  }
];

const DEMO_OPTIONS = [
  { key: 'A', text: '16' },
  { key: 'B', text: '24' },
  { key: 'C', text: '32' },
  { key: 'D', text: '64' }
] as const;

export function LandingPage() {
  const isLoggedIn = Boolean(getStoredToken());
  const primaryHref = isLoggedIn ? '/app/dashboard' : '/login';

  // Interactive mini-question preview
  const [selected, setSelected] = useState<string | null>(null);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  function toggleCut(key: string) {
    if (checked) return;
    setEliminated((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
    if (selected === key) setSelected(null);
  }

  function resetDemo() {
    setSelected(null);
    setEliminated([]);
    setChecked(false);
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827]">
      {/* Institutional Top Navigation */}
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white">
        <div className="h-[3px] w-full bg-[#A6193C]" />
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded bg-[#A6193C] text-[11px] font-bold tracking-wider text-white">
              BNB
            </span>
            <span className="text-sm font-bold tracking-tight text-[#111827]">SimulaBNB</span>
            <span className="hidden border-l border-[#E2E8F0] pl-2.5 text-xs text-[#4B5563] sm:inline">
              Especialista Técnico · Analista de Sistemas
            </span>
          </Link>

          <nav className="flex items-center gap-5">
            <a
              href="#edital"
              className="hidden text-xs font-medium text-[#4B5563] hover:text-[#111827] md:inline"
            >
              Edital Verticalizado
            </a>
            <a
              href="#modulos"
              className="hidden text-xs font-medium text-[#4B5563] hover:text-[#111827] md:inline"
            >
              Plataforma
            </a>
            <div className="flex items-center gap-2">
              {!isLoggedIn && (
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Entrar
                  </Button>
                </Link>
              )}
              <Link to={primaryHref}>
                <Button size="sm">
                  {isLoggedIn ? 'Abrir Painel' : 'Acessar'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* Architectural Editorial Hero */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6193C]">
                Banco do Nordeste · Perfil 1 — Desenvolvimento de Sistemas
              </p>

              <h1 className="mt-4 text-3xl font-bold leading-[1.15] tracking-tight text-[#111827] sm:text-[40px]">
                Preparação técnica e mensurável para Analista de Sistemas do BNB.
              </h1>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#4B5563]">
                Centralize o edital verticalizado, resolva a prova completa do último concurso e
                baterias no padrão FGV, organize seu cronograma semanal e acompanhe seu desempenho
                real por assunto.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to={primaryHref}>
                  <Button size="lg">
                    {isLoggedIn ? 'Continuar Estudos' : 'Entrar na Plataforma'}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a href="#edital">
                  <Button variant="outline" size="lg">
                    Ver Estrutura do Edital
                  </Button>
                </a>
              </div>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6">
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-[#4B5563]">
                  Edital
                </dt>
                <dd className="tabular-nums mt-1 text-lg font-bold text-[#111827]">
                  8 matérias
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-[#4B5563]">
                  Banco Inicial
                </dt>
                <dd className="tabular-nums mt-1 text-lg font-bold text-[#111827]">
                  145 questões
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-[#4B5563]">
                  Formatos
                </dt>
                <dd className="mt-1 text-lg font-bold text-[#A6193C]">FGV &amp; C/E</dd>
              </div>
            </dl>
          </div>

          {/* Interactive Real Question Workbench Preview */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-subtle">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8F9FA] px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded bg-[#A6193C] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    ITEM 51
                  </span>
                  <span className="font-semibold text-[#111827]">Lógica de Programação</span>
                  <span className="hidden text-[#4B5563] sm:inline">· Recursividade</span>
                </div>
                <span className="font-mono text-[11px] text-[#4B5563]">Teste interativo</span>
              </div>

              <div className="space-y-4 p-5">
                <p className="text-sm leading-relaxed text-[#111827]">
                  Considere a função recursiva abaixo (adaptada do BNB 2022). Ao executar{' '}
                  <code className="rounded bg-[#F8F9FA] px-1 py-0.5 font-mono text-xs">
                    escreva(func(1))
                  </code>
                  , qual valor será impresso?
                </p>

                <pre className="overflow-x-auto rounded-md border border-[#E2E8F0] border-l-[3px] border-l-[#A6193C]/70 bg-[#F8F9FA] px-3.5 py-3 font-mono text-xs leading-relaxed text-[#111827]">
                  <code>{`inteiro func(inteiro n):
  se (n == 4) retorne n
  senao retorne 2 * func(n + 1)`}</code>
                </pre>

                <div className="space-y-1.5">
                  {DEMO_OPTIONS.map((opt) => {
                    const isCut = eliminated.includes(opt.key);
                    const isSelected = selected === opt.key;
                    const isCorrect = checked && opt.key === 'C';
                    const isWrong = checked && isSelected && opt.key !== 'C';

                    return (
                      <div key={opt.key} className="flex items-stretch gap-1.5">
                        <button
                          type="button"
                          disabled={checked}
                          onClick={() => toggleCut(opt.key)}
                          title={isCut ? 'Restaurar alternativa' : 'Cortar alternativa'}
                          className={cn(
                            'flex w-8 shrink-0 items-center justify-center rounded border text-xs transition-colors',
                            isCut
                              ? 'border-[#A6193C]/40 bg-[#F9EBEE] text-[#A6193C]'
                              : 'border-[#E2E8F0] bg-white text-[#4B5563]/60 hover:border-[#A6193C]/40 hover:text-[#A6193C]',
                            checked && 'pointer-events-none opacity-40'
                          )}
                        >
                          <Scissors className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={checked || isCut}
                          onClick={() => setSelected(opt.key)}
                          className={cn(
                            'flex flex-1 items-center gap-2.5 rounded border px-3 py-2 text-left text-xs transition-colors',
                            !checked && !isCut && isSelected && 'border-[#A6193C] bg-[#F9EBEE]',
                            !checked && !isCut && !isSelected && 'border-[#E2E8F0] hover:bg-[#F8F9FA]',
                            !checked && isCut && 'border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]/50 line-through',
                            isCorrect && 'border-[#15803D] bg-[#F0FDF4]',
                            isWrong && 'border-[#B91C1C] bg-[#FEF2F2]'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-5 w-5 items-center justify-center rounded border font-mono text-[11px] font-semibold',
                              isSelected && !checked
                                ? 'border-[#A6193C] bg-[#A6193C] text-white'
                                : 'border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]',
                              isCorrect && 'border-[#15803D] bg-[#15803D] text-white',
                              isWrong && 'border-[#B91C1C] bg-[#B91C1C] text-white'
                            )}
                          >
                            {opt.key}
                          </span>
                          <span className="font-mono font-medium">{opt.text}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {!checked ? (
                  <div className="flex items-center justify-between pt-1">
                    <Button size="sm" disabled={!selected} onClick={() => setChecked(true)}>
                      Conferir Resposta
                    </Button>
                    <span className="text-[11px] text-[#4B5563]">
                      Experimente cortar itens com a tesoura
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      {selected === 'C' ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
                          <span className="text-[#15803D]">
                            <strong>Correto!</strong> func(4)=4 → 8 → 16 → <strong>32</strong>.
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" />
                          <span className="text-[#B91C1C]">
                            Gabarito <strong>C (32)</strong>: 2 × 2 × 2 × 4 = 32.
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={resetDemo}
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#4B5563] hover:text-[#A6193C]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Refazer
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Syllabus Table + Platform Architecture */}
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left: Official Syllabus Structure */}
          <section id="edital" className="lg:col-span-7">
            <div className="mb-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5563]">
                Base Oficial · Edital BNB
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#111827]">
                Disciplinas Verticalizadas — Desenvolvimento de Sistemas
              </h2>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
              <div className="grid grid-cols-12 border-b border-[#E2E8F0] bg-[#F8F9FA] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                <span className="col-span-2">Prova</span>
                <span className="col-span-10">Disciplina e Eixos Principais</span>
              </div>
              <ul className="divide-y divide-[#E2E8F0]">
                {EDITAL_MATRIX.map((item) => (
                  <li key={item.code} className="grid grid-cols-12 items-start gap-2 px-4 py-3">
                    <div className="col-span-2 flex items-center gap-1.5 pt-0.5">
                      <span
                        className={cn(
                          'rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                          item.group === 'P2'
                            ? 'bg-[#F9EBEE] text-[#A6193C]'
                            : 'bg-[#F8F9FA] text-[#4B5563] border border-[#E2E8F0]'
                        )}
                      >
                        {item.group}
                      </span>
                      <span className="hidden font-mono text-[11px] text-[#4B5563] sm:inline">
                        {item.code}
                      </span>
                    </div>
                    <div className="col-span-10">
                      <p className="text-sm font-semibold text-[#111827]">{item.name}</p>
                      <p className="mt-0.5 text-xs text-[#4B5563]">{item.focus}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Right: Platform Workflow (Numbered Editorial List) */}
          <section id="modulos" className="lg:col-span-5">
            <div className="mb-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5563]">
                Fluxo de Trabalho
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#111827]">
                Como o SimulaBNB organiza seu ciclo
              </h2>
            </div>

            <ol className="divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0] bg-white">
              {WORKFLOW_MODULES.map((mod) => (
                <li key={mod.index} className="flex gap-4 p-5">
                  <span className="font-mono text-sm font-bold text-[#A6193C]">{mod.index}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#111827]">{mod.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{mod.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-[#111827]">Pronto para iniciar?</p>
                <p className="text-xs text-[#4B5563]">
                  Acesse com sua conta para salvar histórico e cronograma.
                </p>
              </div>
              <Link to={primaryHref}>
                <Button size="sm">
                  {isLoggedIn ? 'Ir ao Painel' : 'Entrar'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </main>

      <footer className="bg-[#111827] text-[#D1D5DB]">
        <div className="flex h-[3px] w-full">
          <div className="w-3/4 bg-[#A6193C]" />
          <div className="w-1/4 bg-[#E87722]" />
        </div>

        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
          <div className="grid gap-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="space-y-4 md:col-span-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded bg-[#A6193C] text-xs font-bold tracking-wider text-white">
                  BNB
                </span>
                <div>
                  <p className="text-sm font-bold tracking-tight text-white">SimulaBNB</p>
                  <p className="text-[11px] text-[#9CA3AF]">
                    Especialista Técnico · Analista de Sistemas
                  </p>
                </div>
              </div>

              <p className="max-w-sm text-xs leading-relaxed text-[#9CA3AF]">
                Ambiente editorial de estudos focado no concurso do Banco do Nordeste (Perfil 1 —
                Desenvolvimento de Sistemas), reunindo edital verticalizado, questões comentadas,
                simulados cronometrados e métricas reais de desempenho.
              </p>

              <p className="font-mono text-[11px] text-[#9CA3AF]/80">
                8 disciplinas · 145 questões iniciais · Padrão FGV &amp; Cebraspe
              </p>
            </div>

            {/* Navigation Column */}
            <div className="md:col-span-3">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-white">
                Navegação
              </p>
              <ul className="mt-4 space-y-2.5 text-xs text-[#9CA3AF]">
                <li>
                  <a href="#edital" className="transition-colors hover:text-white">
                    Edital Verticalizado
                  </a>
                </li>
                <li>
                  <a href="#modulos" className="transition-colors hover:text-white">
                    Como Funciona
                  </a>
                </li>
                <li>
                  <Link to="/login" className="transition-colors hover:text-white">
                    Entrar / Criar Conta
                  </Link>
                </li>
                <li>
                  <Link to={primaryHref} className="transition-colors hover:text-white">
                    Dashboard Analítico
                  </Link>
                </li>
              </ul>
            </div>

            {/* Study Modules Column */}
            <div className="md:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-white">
                Módulos de Estudo
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-[#9CA3AF]">
                <li>
                  <Link to="/app/questoes" className="transition-colors hover:text-white">
                    Banco de Questões
                  </Link>
                </li>
                <li>
                  <Link to="/app/simulados" className="transition-colors hover:text-white">
                    Simulados FGV
                  </Link>
                </li>
                <li>
                  <Link to="/app/cronograma" className="transition-colors hover:text-white">
                    Cronograma Semanal
                  </Link>
                </li>
                <li>
                  <Link to="/app/disciplinas" className="transition-colors hover:text-white">
                    Disciplinas &amp; Pesos
                  </Link>
                </li>
                <li>
                  <Link to="/app/importar" className="transition-colors hover:text-white">
                    Importar Planilha
                  </Link>
                </li>
                <li>
                  <Link to="/app/perfil" className="transition-colors hover:text-white">
                    Meu Perfil &amp; Metas
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-[#9CA3AF] sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} SimulaBNB. Plataforma independente de estudos — sem
              vínculo institucional com o Banco do Nordeste do Brasil S.A.
            </p>
            <span className="font-mono text-[11px] text-[#9CA3AF]/90">
              BNB TI · Foco FGV 2027
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
