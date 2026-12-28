import { Check, Plus } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { cn } from '@/components/ui/utils';
import { api, ApiError } from '@/services/api';
import type { DayOfWeek, Discipline, ReviewType, ScheduleResponse } from '@/types';

const DAY_LABELS: Record<DayOfWeek, string> = {
  SEGUNDA: 'Segunda-feira',
  TERCA: 'Terça-feira',
  QUARTA: 'Quarta-feira',
  QUINTA: 'Quinta-feira',
  SEXTA: 'Sexta-feira',
  SABADO: 'Sábado',
  DOMINGO: 'Domingo'
};

const REVIEW_LABELS: Record<ReviewType, string> = {
  TEORIA: 'Teoria',
  QUESTOES: 'Bateria de Questões',
  REVISAO_24H: 'Revisão 24h',
  REVISAO_7D: 'Revisão 7d',
  SIMULADO: 'Simulado'
};

export function SchedulePage() {
  const [data, setData] = useState<ScheduleResponse | null>(null);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [disciplineId, setDisciplineId] = useState('');
  const [topicName, setTopicName] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('SEGUNDA');
  const [plannedMinutes, setPlannedMinutes] = useState('60');
  const [targetQuestions, setTargetQuestions] = useState('25');
  const [reviewType, setReviewType] = useState<ReviewType>('QUESTOES');

  const loadSchedule = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [schRes, discRes] = await Promise.all([api.listSchedule(), api.listDisciplines()]);
      setData(schRes);
      setDisciplines(discRes.items);
      setDisciplineId((current) => current || discRes.items[0]?.id || '');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar cronograma.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  async function handleAddBlock(event: FormEvent) {
    event.preventDefault();
    try {
      await api.createScheduleItem({
        disciplineId,
        topicName,
        dayOfWeek,
        plannedMinutes: Number(plannedMinutes),
        targetQuestions: Number(targetQuestions),
        reviewType
      });
      setTopicName('');
      await loadSchedule();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao adicionar bloco.');
    }
  }

  async function handleToggle(id: string, completed: boolean) {
    try {
      await api.toggleScheduleItem(id, !completed);
      await loadSchedule();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao atualizar bloco.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Cronograma de Estudos
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Planejamento semanal de metas de tempo, revisões e baterias por disciplina.
        </p>
      </div>

      {data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Carga Horária Semanal</CardDescription>
              <p className="tabular-nums text-2xl font-bold text-[#111827]">
                {(data.summary.totalPlannedMinutes / 60).toFixed(1)}h
              </p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Blocos Concluídos</CardDescription>
              <p className="tabular-nums text-2xl font-bold text-[#15803D]">
                {data.summary.completedCount}/{data.summary.totalCount}
              </p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Meta de Questões na Semana</CardDescription>
              <p className="tabular-nums text-2xl font-bold text-[#A6193C]">
                {data.summary.targetQuestionsWeek}
              </p>
            </CardHeader>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Agendar Novo Bloco de Estudo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddBlock} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <Select value={disciplineId} onChange={(e) => setDisciplineId(e.target.value)}>
              {disciplines.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
            <Input
              required
              placeholder="Assunto / Meta"
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
            />
            <Select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}>
              {Object.entries(DAY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
            <Select
              value={reviewType}
              onChange={(e) => setReviewType(e.target.value as ReviewType)}
            >
              {Object.entries(REVIEW_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Input
                type="number"
                min={15}
                max={480}
                value={plannedMinutes}
                onChange={(e) => setPlannedMinutes(e.target.value)}
                title="Minutos"
              />
              <Input
                type="number"
                min={0}
                max={200}
                value={targetQuestions}
                onChange={(e) => setTargetQuestions(e.target.value)}
                title="Questões"
              />
            </div>
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Agendar
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingState label="Carregando agenda semanal..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadSchedule()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="Nenhum bloco agendado"
          description="Adicione sessões de estudo e revisão acima para estruturar sua semana."
        />
      ) : (
        <Card>
          <CardContent className="divide-y divide-[#E2E8F0] pt-2">
            {data.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => void handleToggle(item.id, item.completed)}
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors',
                      item.completed
                        ? 'border-[#15803D] bg-[#15803D] text-white'
                        : 'border-[#E2E8F0] bg-white hover:border-[#A6193C]'
                    )}
                    aria-label="Marcar bloco como concluído"
                  >
                    {item.completed && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <div>
                    <p
                      className={cn(
                        'text-sm font-semibold',
                        item.completed ? 'text-[#4B5563] line-through' : 'text-[#111827]'
                      )}
                    >
                      {item.topicName}
                    </p>
                    <p className="text-xs text-[#4B5563]">
                      {DAY_LABELS[item.dayOfWeek]} · {item.disciplineName}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pl-8 sm:pl-0">
                  <Badge variant={item.reviewType === 'SIMULADO' ? 'default' : 'neutral'}>
                    {REVIEW_LABELS[item.reviewType]}
                  </Badge>
                  <Badge variant="neutral" className="tabular-nums">
                    {item.plannedMinutes} min
                  </Badge>
                  <Badge variant="accent" className="tabular-nums">
                    {item.targetQuestions} questões
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
