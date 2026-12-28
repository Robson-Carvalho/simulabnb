import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Scissors
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const CAPABILITIES = [
  {
    icon: BookOpen,
    title: 'Banco de Questões com Eliminação por Tesoura',
    description:
      'Filtre por banca (FGV/Cesgranrio), matéria, assunto, origem e dificuldade. Risque alternativas descartadas com a tesoura como na prova real.'
  },
  {
    icon: CalendarClock,
    title: 'Quadro Semanal de Estudos',
    description:
      'Organize sua semana de segunda a domingo por bloco, horário, tipo de revisão (24h/7d) e acompanhe a distribuição real por disciplina.'
  },
  {
    icon: BarChart3,
    title: 'Analytics 100% Baseado no Seu Histórico',
    description:
      'Sem números fictícios: acompanhe sua taxa real por matéria e assunto em relação à sua meta de aprovação e identifique pontos críticos.'
  },
  {
    icon: ClipboardCheck,
    title: 'Simulados Cronometrados',
    description:
      'Resolva baterias com relógio em tempo real, eliminação de alternativas, correção automática e gabarito comentado questão a questão.'
  },
  {
    icon: FileSpreadsheet,
    title: 'Importação em Lote (.csv / .xlsx)',
    description:
      'Suba suas planilhas de questões com validação rigorosa das 14 colunas obrigatórias, prévia instantânea e relatório de erros por linha.'
  }
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827]">
      {/* Top Bar */}
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#A6193C] text-xs font-bold tracking-wider text-white">
              BNB
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-[#111827]">SimulaBNB</p>
              <p className="text-[11px] text-[#4B5563]">
                Especialista Técnico — Analista de Sistemas · FGV 2027
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Entrar
              </Button>
            </Link>
            <Link to="/app/dashboard">
              <Button size="sm">
                Acessar Plataforma
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        {/* Editorial Split Hero */}
        <section className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded border border-[#A6193C]/20 bg-[#F9EBEE] px-2.5 py-1 text-xs font-medium text-[#A6193C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A6193C]" />
              BNB Especialista Técnico — Analista de Sistemas · FGV 2027
            </div>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-[#111827] sm:text-4xl">
              Ambiente sério de estudos para quem disputa uma vaga no BNB.
            </h1>

            <p className="mt-4 text-[15px] leading-relaxed text-[#4B5563]">
              Organize seu cronograma semanal, importe suas questões em planilha, pratique no padrão
              FGV com eliminação de alternativas e acompanhe somente os seus dados reais de
              desempenho.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/app/dashboard">
                <Button size="lg">
                  Abrir Plataforma
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Entrar / Criar Conta
                </Button>
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6">
              <div>
                <p className="text-xs font-medium text-[#4B5563]">Foco da Banca</p>
                <p className="mt-0.5 text-base font-bold text-[#111827]">FGV 2027</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#4B5563]">Importação</p>
                <p className="mt-0.5 text-base font-bold text-[#111827]">.CSV e .XLSX</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#4B5563]">Diagnóstico</p>
                <p className="mt-0.5 text-base font-bold text-[#A6193C]">Por Assunto</p>
              </div>
            </div>
          </div>

          {/* Static Editorial Preview Card */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-subtle">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8F9FA] px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#4B5563]">
                  <span className="rounded bg-[#F9EBEE] px-1.5 py-0.5 font-semibold text-[#A6193C]">
                    FGV
                  </span>
                  <span>Arquitetura de Software · EDA &amp; MVC</span>
                </div>
                <span className="font-mono text-xs text-[#4B5563]">Modo Prova</span>
              </div>

              <div className="space-y-4 p-5">
                <p className="text-sm leading-relaxed text-[#111827]">
                  Durante a modernização de um sistema do BNB para arquitetura orientada a eventos
                  (EDA), assinale a afirmação tecnicamente correta:
                </p>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2.5 rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3 py-2 text-[#4B5563]/60 line-through">
                    <Scissors className="h-3.5 w-3.5 shrink-0 text-[#A6193C]" />
                    <span className="font-semibold">A)</span>
                    <span>No MVC, o Model gerencia diretamente as requisições HTTP.</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-md border border-[#15803D] bg-[#F0FDF4] px-3 py-2 text-[#111827]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                    <span className="font-semibold text-[#15803D]">B)</span>
                    <span>
                      Produtores emitem eventos de forma desacoplada e consumidores os processam
                      assincronamente.
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3 py-2 text-[#4B5563]/60 line-through">
                    <Scissors className="h-3.5 w-3.5 shrink-0 text-[#A6193C]" />
                    <span className="font-semibold">C)</span>
                    <span>Contêineres virtualizam hardware físico com kernel isolado por app.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="mt-16 border-t border-[#E2E8F0] pt-12">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-xl font-bold text-[#111827]">
              Construído para rotina real de aprovação
            </h2>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              Cada módulo foi desenhado para leitura confortável, controle de revisões e clareza
              sobre o que realmente precisa ser reforçado.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-lg border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F9EBEE] text-[#A6193C]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[#111827]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#4B5563] sm:flex-row sm:px-6">
          <p>SimulaBNB — Plataforma de Estudos para o Concurso do Banco do Nordeste.</p>
          <p>Identidade BNB · FGV 2027</p>
        </div>
      </footer>
    </div>
  );
}
