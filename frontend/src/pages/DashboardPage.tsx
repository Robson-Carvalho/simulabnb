import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Target,
  TrendingUp
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/components/ui/utils';
import { api, ApiError } from '@/services/api';
import type { DashboardAnalytics } from '@/types';

type PeriodOption = '7' | '30' | 'all';

const PERIOD_OPTIONS: Array<{ value: PeriodOption; label: string }> = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: 'all', label: 'Todo o período' }
];

function accuracyBarColor(accuracy: number, target: number): string {
  if (accuracy >= target) return '#15803D';
  if (accuracy >= 60) return '#E87722';
  return '#A6193C';
}

export function DashboardPage() {
  const [period, setPeriod] = useState<PeriodOption>('all');
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const daysParam = period === 'all' ? 'all' : Number(period);
      const response = await api.getDashboardAnalytics(daysParam);
      setData(response);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Nao foi possivel carregar o dashboard analitico.'
      );
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  if (loading) return <LoadingState label="Calculando indicadores reais de desempenho..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? 'Dados analíticos indisponíveis.'}
        onRetry={() => void loadAnalytics()}
      />
    );
  }

  const { overview } = data;
  const hasHistory = overview.totalAnswered > 0;
  const disciplinesWithAnswers = data.byDiscipline.filter((d) => d.answered > 0);

  return (
    <div className="space-y-6">
      {/* Header + Period Switcher */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Dashboard Analítico
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Métricas 100% reais calculadas a partir das questões e simulados que você resolveu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-[#E2E8F0] bg-white p-0.5">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPeriod(opt.value)}
                className={cn(
                  'rounded px-3 py-1.5 text-xs font-medium transition-colors',
                  period === opt.value
                    ? 'bg-[#A6193C] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Link to="/app/questoes">
            <Button size="sm">
              Praticar Agora
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Precisão Geral</CardDescription>
              <Target className="h-4 w-4 text-[#A6193C]" />
            </div>
            <p className="tabular-nums text-2xl font-bold text-[#111827]">
              {hasHistory ? `${overview.overallAccuracy}%` : '—'}
            </p>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${hasHistory ? overview.overallAccuracy : 0}%`,
                  backgroundColor: accuracyBarColor(
                    overview.overallAccuracy,
                    overview.targetAccuracy
                  )
                }}
              />
            </div>
            <p className="tabular-nums text-xs text-[#4B5563]">
              Sua meta no perfil:{' '}
              <Link to="/app/perfil" className="font-semibold text-[#A6193C] hover:underline">
                {overview.targetAccuracy}%
              </Link>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Questões Resolvidas</CardDescription>
              <BookOpen className="h-4 w-4 text-[#4B5563]" />
            </div>
            <p className="tabular-nums text-2xl font-bold text-[#111827]">
              {overview.totalAnswered}
            </p>
          </CardHeader>
          <CardContent>
            {hasHistory ? (
              <p className="tabular-nums text-xs text-[#4B5563]">
                <span className="font-semibold text-[#15803D]">
                  {overview.totalCorrect} acertos
                </span>{' '}
                ·{' '}
                <span className="font-semibold text-[#B91C1C]">{overview.totalWrong} erros</span>
              </p>
            ) : (
              <p className="tabular-nums text-xs text-[#4B5563]">
                {overview.totalQuestionsBank} cadastradas no banco
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Simulados Finalizados</CardDescription>
              <ClipboardCheck className="h-4 w-4 text-[#4B5563]" />
            </div>
            <p className="tabular-nums text-2xl font-bold text-[#111827]">
              {overview.completedMockExams}
            </p>
          </CardHeader>
          <CardContent>
            <p className="tabular-nums text-xs text-[#4B5563]">
              {overview.averageMockExamScore !== null ? (
                <>
                  Média nos simulados:{' '}
                  <strong className="text-[#111827]">{overview.averageMockExamScore}%</strong>
                </>
              ) : (
                'Nenhum simulado corrigido no período'
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Pontos Abaixo da Meta</CardDescription>
              <AlertTriangle className="h-4 w-4 text-[#E87722]" />
            </div>
            <p className="tabular-nums text-2xl font-bold text-[#E87722]">
              {overview.weakSpotsCount}
            </p>
          </CardHeader>
          <CardContent>
            <p className="tabular-nums text-xs text-[#4B5563]">
              {overview.activeStudyDays} dia(s) com prática registrada
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Empty State Banner when user truly has 0 answered questions */}
      {!hasHistory ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              title="Nenhuma questão respondida ainda"
              description="Seu painel analítico começa 100% limpo e exibe apenas resultados reais. Importe suas questões ou resolva sua primeira bateria para destravar os gráficos por matéria, evolução diária e mapa de pontos fracos."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link to="/app/questoes">
                    <Button size="sm">
                      <BookOpen className="h-4 w-4" />
                      Ir para Banco de Questões
                    </Button>
                  </Link>
                  <Link to="/app/importar">
                    <Button variant="outline" size="sm">
                      <FileSpreadsheet className="h-4 w-4" />
                      Importar Planilha (.csv / .xlsx)
                    </Button>
                  </Link>
                </div>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Charts Grid */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Horizontal Bar Chart by Discipline with Target ReferenceLine */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle>Aproveitamento por Disciplina (%)</CardTitle>
                    <CardDescription>
                      Linha tracejada indica sua meta de {overview.targetAccuracy}%.
                    </CardDescription>
                  </div>
                  <div className="hidden items-center gap-3 text-[11px] text-[#4B5563] sm:flex">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#15803D]" /> Na meta
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#E87722]" /> Atenção
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#A6193C]" /> Crítico
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-72">
                {disciplinesWithAnswers.length === 0 ? (
                  <EmptyState
                    title="Sem dados por disciplina"
                    description="Responda questões para comparar seu rendimento entre as matérias."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={disciplinesWithAnswers}
                      layout="vertical"
                      margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{ fill: '#4B5563', fontSize: 11 }}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <YAxis
                        type="category"
                        dataKey="disciplina"
                        width={165}
                        tick={{ fill: '#111827', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E2E8F0',
                          borderRadius: 6,
                          fontSize: 12
                        }}
                        formatter={(value: number, _name, item) => {
                          const row = item.payload as { correct: number; answered: number };
                          return [`${value}% (${row.correct}/${row.answered})`, 'Aproveitamento'];
                        }}
                      />
                      <ReferenceLine
                        x={overview.targetAccuracy}
                        stroke="#111827"
                        strokeDasharray="4 4"
                      />
                      <Bar dataKey="accuracy" radius={[0, 4, 4, 0]} maxBarSize={24}>
                        {disciplinesWithAnswers.map((entry) => (
                          <Cell
                            key={entry.disciplina}
                            fill={accuracyBarColor(entry.accuracy, overview.targetAccuracy)}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Real Daily Evolution Chart */}
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-[#A6193C]" />
                  Evolução Diária Real (%)
                </CardTitle>
                <CardDescription>
                  Taxa de acerto consolidada por dia em que houve prática.
                </CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {data.evolution.length === 0 ? (
                  <EmptyState
                    title="Sem histórico diário"
                    description="Responda questões ao longo dos dias para acompanhar sua curva de evolução."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={data.evolution}
                      margin={{ top: 8, right: 12, left: -18, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="period"
                        tick={{ fill: '#4B5563', fontSize: 11 }}
                        axisLine={{ stroke: '#E2E8F0' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: '#4B5563', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E2E8F0',
                          borderRadius: 6,
                          fontSize: 12
                        }}
                        formatter={(value: number, _name, item) => {
                          const row = item.payload as { correct: number; answered: number };
                          return [`${value}% (${row.correct}/${row.answered} q.)`, 'Acerto no dia'];
                        }}
                      />
                      <ReferenceLine
                        y={overview.targetAccuracy}
                        stroke="#15803D"
                        strokeDasharray="4 4"
                      />
                      <Area
                        type="monotone"
                        dataKey="accuracy"
                        stroke="#A6193C"
                        strokeWidth={2}
                        fill="#F9EBEE"
                        dot={{ r: 3.5, fill: '#A6193C', strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: '#8A1431' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Complete Topic Performance Matrix (Weak + Mastered) */}
          <Card>
            <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <CardTitle>Raio-X por Assunto</CardTitle>
                <CardDescription>
                  Assuntos ordenados do menor para o maior aproveitamento — clique em &quot;Treinar&quot;
                  para abrir diretamente as questões filtradas daquele tema.
                </CardDescription>
              </div>
              <Link to="/app/cronograma">
                <Button variant="outline" size="sm">
                  Agendar Revisões no Cronograma
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                      <th className="py-2.5 pr-4">Assunto / Disciplina</th>
                      <th className="px-4 py-2.5">Peso</th>
                      <th className="px-4 py-2.5">Desempenho</th>
                      <th className="px-4 py-2.5">Situação</th>
                      <th className="px-4 py-2.5">Recomendação</th>
                      <th className="py-2.5 pl-4 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {data.byTopic.map((topic) => (
                      <tr key={`${topic.disciplina}-${topic.assunto}`} className="hover:bg-[#F8F9FA]/60">
                        <td className="py-3 pr-4">
                          <p className="font-medium text-[#111827]">{topic.assunto}</p>
                          <p className="text-xs text-[#4B5563]">{topic.disciplina}</p>
                        </td>
                        <td className="tabular-nums px-4 py-3 text-xs text-[#4B5563]">
                          {topic.examWeight.toFixed(1)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#E2E8F0]">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${topic.accuracy}%`,
                                  backgroundColor: accuracyBarColor(
                                    topic.accuracy,
                                    overview.targetAccuracy
                                  )
                                }}
                              />
                            </div>
                            <span className="tabular-nums text-xs font-semibold text-[#111827]">
                              {topic.accuracy}%
                            </span>
                            <span className="tabular-nums text-[11px] text-[#4B5563]">
                              ({topic.correct}/{topic.answered})
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {topic.status === 'DOMINADO' ? (
                            <Badge variant="success" className="gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Na meta
                            </Badge>
                          ) : topic.status === 'ATENCAO' ? (
                            <Badge variant="warning">Atenção</Badge>
                          ) : (
                            <Badge variant="error">Crítico</Badge>
                          )}
                        </td>
                        <td className="max-w-xs px-4 py-3 text-xs text-[#4B5563]">
                          {topic.recommendation}
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <Link
                            to={`/app/questoes?disciplina=${encodeURIComponent(topic.disciplina)}&assunto=${encodeURIComponent(topic.assunto)}`}
                          >
                            <Button variant="soft" size="sm">
                              Treinar
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
