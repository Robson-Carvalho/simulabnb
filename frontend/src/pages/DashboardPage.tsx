import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api, ApiError } from '@/services/api';
import type { DashboardAnalytics } from '@/types';

export function DashboardPage() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getDashboardAnalytics();
      setData(response);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Nao foi possivel carregar o dashboard analitico.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  if (loading) return <LoadingState label="Carregando métricas de desempenho..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? 'Dados analíticos indisponíveis.'}
        onRetry={() => void loadAnalytics()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Dashboard Analítico
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Desempenho consolidado para o concurso Banco do Nordeste (FGV 2027).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/app/questoes">
            <Button variant="outline" size="sm">
              Resolver Questões
            </Button>
          </Link>
          <Link to="/app/simulados">
            <Button size="sm">
              Novo Simulado
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Taxa de Acerto Geral</CardDescription>
            <p className="tabular-nums text-2xl font-bold text-[#A6193C]">
              {data.overview.overallAccuracy}%
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-[#4B5563]">
              Meta competitiva FGV: <span className="font-medium text-[#111827]">80%+</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Questões Resolvidas</CardDescription>
            <p className="tabular-nums text-2xl font-bold text-[#111827]">
              {data.overview.totalAnswered}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-[#4B5563]">
              {data.overview.totalQuestionsBank} disponíveis no banco
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Simulados Concluídos</CardDescription>
            <p className="tabular-nums text-2xl font-bold text-[#111827]">
              {data.overview.completedMockExams}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-[#4B5563]">Correção ponderada por disciplina</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pontos Fracos Detectados</CardDescription>
            <p className="tabular-nums text-2xl font-bold text-[#E87722]">
              {data.overview.weakSpotsCount}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-[#4B5563]">Assuntos abaixo de 70% de acerto</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Taxa de Acerto por Disciplina (%)</CardTitle>
            <CardDescription>
              Comparativo de rendimento considerando as matérias do edital BNB.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byDiscipline} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="code" tick={{ fill: '#4B5563', fontSize: 12 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#4B5563', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: 6,
                    fontSize: 12
                  }}
                  formatter={(value: number) => [`${value}%`, 'Acerto']}
                />
                <Bar dataKey="accuracy" fill="#A6193C" radius={[4, 4, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Evolução Temporal de Acertos (%)</CardTitle>
            <CardDescription>
              Tendência semanal da sua precisão nas baterias e simulados.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.evolution} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="period" tick={{ fill: '#4B5563', fontSize: 12 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#4B5563', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: 6,
                    fontSize: 12
                  }}
                  formatter={(value: number) => [`${value}%`, 'Precisão']}
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#E87722"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#E87722', strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#A6193C' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Weak Spots Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#B45309]" />
              Pontos Fracos Prioritários (Abaixo de 70%)
            </CardTitle>
            <CardDescription>
              Ordenados automaticamente por menor taxa de acerto e maior peso na prova.
            </CardDescription>
          </div>
          <Link to="/app/cronograma">
            <Button variant="soft" size="sm">
              Ajustar Cronograma
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {data.weakSpots.length === 0 ? (
            <EmptyState
              title="Nenhum ponto fraco crítico no momento"
              description="Todos os assuntos respondidos estão acima de 70%. Continue resolvendo questões FGV para manter a constância."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                    <th className="py-2.5 pr-4">Disciplina / Assunto</th>
                    <th className="px-4 py-2.5">Peso</th>
                    <th className="px-4 py-2.5">Acerto</th>
                    <th className="px-4 py-2.5">Prioridade</th>
                    <th className="py-2.5 pl-4">Ação Recomendada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {data.weakSpots.map((spot) => (
                    <tr key={`${spot.disciplina}-${spot.assunto}`}>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#111827]">{spot.assunto}</p>
                        <p className="text-xs text-[#4B5563]">{spot.disciplina}</p>
                      </td>
                      <td className="tabular-nums px-4 py-3 text-[#4B5563]">
                        {spot.examWeight.toFixed(1)}
                      </td>
                      <td className="tabular-nums px-4 py-3 font-semibold text-[#B91C1C]">
                        {spot.accuracy}%{' '}
                        <span className="text-xs font-normal text-[#4B5563]">
                          ({spot.answered} q.)
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={spot.priority === 'ALTA' ? 'error' : 'warning'}>
                          {spot.priority}
                        </Badge>
                      </td>
                      <td className="py-3 pl-4 text-xs text-[#4B5563]">{spot.recommendation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
