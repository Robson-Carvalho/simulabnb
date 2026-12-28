import { ArrowRight, BarChart3, BookOpen, CalendarClock, ClipboardCheck, FileSpreadsheet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Banco de Questões FGV e Cesgranrio',
    description:
      'Filtros precisos por banca, disciplina, assunto, origem (real ou inédita) e dificuldade, com leitura limpa para enunciados longos.'
  },
  {
    icon: ClipboardCheck,
    title: 'Simulados Cronometrados',
    description:
      'Ambiente sem distrações com cronômetro em tempo real, marcação de alternativas, correção imediata e nota por disciplina.'
  },
  {
    icon: BarChart3,
    title: 'Diagnóstico de Pontos Fracos',
    description:
      'Gráficos de taxa de acerto por matéria e evolução temporal com identificação automática dos tópicos abaixo de 70%.'
  },
  {
    icon: FileSpreadsheet,
    title: 'Importação em Lote (.csv / .xlsx)',
    description:
      'Valide planilhas com prévia estruturada, conferência de colunas obrigatórias e relatório detalhado de erros por linha.'
  },
  {
    icon: CalendarClock,
    title: 'Cronograma Orientado ao Edital',
    description:
      'Planejamento semanal de teoria, resolução de questões e revisões espaçadas (24h e 7d) alinhado ao peso de cada matéria.'
  }
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-[#A6193C] text-xs font-bold tracking-wider text-white">
              BNB
            </span>
            <div>
              <p className="text-sm font-semibold text-[#111827]">SimulaBNB</p>
              <p className="text-[11px] text-[#4B5563]">Preparação Banco do Nordeste — FGV 2027</p>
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

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <section className="max-w-3xl">
          <p className="inline-flex items-center rounded border border-[#A6193C]/20 bg-[#F9EBEE] px-2.5 py-1 text-xs font-medium text-[#A6193C]">
            Concurso Banco do Nordeste · Banca FGV 2027
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
            Estudo orientado por dados para conquistar sua aprovação no BNB.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4B5563]">
            O SimulaBNB reúne banco de questões filtrado, importação de planilhas, simulados
            cronometrados, cronograma semanal e análise de desempenho em uma interface editorial
            projetada para leitura prolongada sem distrações.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/app/dashboard">
              <Button size="lg">
                Abrir Painel de Estudos
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">
                Fazer Login com Conta
              </Button>
            </Link>
          </div>
        </section>

        <section className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-subtle"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F9EBEE] text-[#A6193C]">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-[#111827]">{item.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#4B5563] sm:flex-row sm:px-6">
          <p>SimulaBNB — Plataforma de Estudos para o Concurso do Banco do Nordeste.</p>
          <p>Foco editorial · FGV 2027</p>
        </div>
      </footer>
    </div>
  );
}
