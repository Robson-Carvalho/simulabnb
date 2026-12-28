import {
  Check,
  Clock,
  Pencil,
  Plus,
  StickyNote,
  Target,
  Trash2
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/components/ui/utils';
import { api, ApiError } from '@/services/api';
import type { DayOfWeek, Discipline, ReviewType, ScheduleItem, ScheduleResponse } from '@/types';

const DAYS_ORDER: Array<{ key: DayOfWeek; short: string; full: string; jsDay: number }> = [
  { key: 'SEGUNDA', short: 'Seg', full: 'Segunda-feira', jsDay: 1 },
  { key: 'TERCA', short: 'Ter', full: 'Terça-feira', jsDay: 2 },
  { key: 'QUARTA', short: 'Qua', full: 'Quarta-feira', jsDay: 3 },
  { key: 'QUINTA', short: 'Qui', full: 'Quinta-feira', jsDay: 4 },
  { key: 'SEXTA', short: 'Sex', full: 'Sexta-feira', jsDay: 5 },
  { key: 'SABADO', short: 'Sáb', full: 'Sábado', jsDay: 6 },
  { key: 'DOMINGO', short: 'Dom', full: 'Domingo', jsDay: 0 }
];

const REVIEW_META: Record<ReviewType, { label: string; stripe: string; badge: 'default' | 'neutral' | 'accent' | 'success' | 'warning' }> = {
  TEORIA: { label: 'Teoria', stripe: 'bg-[#4B5563]', badge: 'neutral' },
  QUESTOES: { label: 'Questões', stripe: 'bg-[#A6193C]', badge: 'default' },
  REVISAO_24H: { label: 'Rev. 24h', stripe: 'bg-[#E87722]', badge: 'accent' },
  REVISAO_7D: { label: 'Rev. 7d', stripe: 'bg-[#B45309]', badge: 'warning' },
  SIMULADO: { label: 'Simulado', stripe: 'bg-[#15803D]', badge: 'success' }
};

function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function SchedulePage() {
  const [data, setData] = useState<ScheduleResponse | null>(null);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & view state
  const [selectedDayTab, setSelectedDayTab] = useState<DayOfWeek | 'ALL'>('ALL');
  const [filterDisciplineId, setFilterDisciplineId] = useState('');

  // Modal state (create or edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [disciplineId, setDisciplineId] = useState('');
  const [topicName, setTopicName] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('SEGUNDA');
  const [scheduledTime, setScheduledTime] = useState('08:00');
  const [plannedMinutes, setPlannedMinutes] = useState('60');
  const [targetQuestions, setTargetQuestions] = useState('25');
  const [reviewType, setReviewType] = useState<ReviewType>('QUESTOES');
  const [notes, setNotes] = useState('');

  const todayJsDay = new Date().getDay();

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

  const selectedDisciplineTopics = useMemo(() => {
    return disciplines.find((d) => d.id === disciplineId)?.topics ?? [];
  }, [disciplines, disciplineId]);

  function openCreateModal(defaultDay: DayOfWeek = 'SEGUNDA') {
    setEditingItem(null);
    setDisciplineId(disciplines[0]?.id ?? '');
    setTopicName('');
    setDayOfWeek(defaultDay);
    setScheduledTime('08:00');
    setPlannedMinutes('60');
    setTargetQuestions('25');
    setReviewType('QUESTOES');
    setNotes('');
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(item: ScheduleItem) {
    setEditingItem(item);
    setDisciplineId(item.disciplineId);
    setTopicName(item.topicName);
    setDayOfWeek(item.dayOfWeek);
    setScheduledTime(item.scheduledTime || '');
    setPlannedMinutes(String(item.plannedMinutes));
    setTargetQuestions(String(item.targetQuestions));
    setReviewType(item.reviewType);
    setNotes(item.notes || '');
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveBlock(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        disciplineId,
        topicName: topicName.trim(),
        dayOfWeek,
        plannedMinutes: Number(plannedMinutes),
        targetQuestions: Number(targetQuestions),
        reviewType,
        scheduledTime: scheduledTime.trim(),
        notes: notes.trim()
      };

      if (editingItem) {
        await api.updateScheduleItem(editingItem.id, payload);
      } else {
        await api.createScheduleItem(payload);
      }
      setModalOpen(false);
      await loadSchedule();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Erro ao salvar bloco.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(item: ScheduleItem) {
    try {
      await api.updateScheduleItem(item.id, { completed: !item.completed });
      await loadSchedule();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao atualizar bloco.');
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteScheduleItem(id);
      await loadSchedule();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao remover bloco.');
    }
  }

  const filteredItems = useMemo(() => {
    if (!data) return [];
    return data.items.filter((item) => {
      if (filterDisciplineId && item.disciplineId !== filterDisciplineId) return false;
      return true;
    });
  }, [data, filterDisciplineId]);

  const visibleDays = useMemo(() => {
    if (selectedDayTab === 'ALL') return DAYS_ORDER;
    return DAYS_ORDER.filter((d) => d.key === selectedDayTab);
  }, [selectedDayTab]);

  const completionPct =
    data && data.summary.totalCount > 0
      ? Math.round((data.summary.completedCount / data.summary.totalCount) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Cronograma Semanal</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Organize sua rotina de estudos por dia, horário, tipo de revisão e meta de questões.
          </p>
        </div>
        <Button size="sm" onClick={() => openCreateModal('SEGUNDA')}>
          <Plus className="h-4 w-4" />
          Novo Bloco de Estudo
        </Button>
      </div>

      {/* Weekly Progress & Discipline Balance */}
      {data && (
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription>Progresso da Semana</CardDescription>
                <span className="tabular-nums text-xs font-semibold text-[#15803D]">
                  {completionPct}% concluído
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="tabular-nums text-2xl font-bold text-[#111827]">
                  {formatMinutes(data.summary.completedMinutes)}
                </span>
                <span className="tabular-nums text-sm text-[#4B5563]">
                  de {formatMinutes(data.summary.totalPlannedMinutes)} planejadas
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#15803D] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[#4B5563]">
                <span className="tabular-nums">
                  <strong className="text-[#111827]">{data.summary.completedCount}</strong>/
                  {data.summary.totalCount} blocos concluídos
                </span>
                <span className="tabular-nums">
                  Meta semanal:{' '}
                  <strong className="text-[#A6193C]">
                    {data.summary.targetQuestionsWeek} questões
                  </strong>
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Distribuição de Carga por Disciplina</CardTitle>
              <CardDescription>
                Acompanhe se o tempo planejado acompanha o peso de cada matéria no edital.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.byDiscipline.length === 0 ? (
                <p className="py-3 text-xs text-[#4B5563]">
                  Adicione blocos no quadro abaixo para visualizar a distribuição por matéria.
                </p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {data.byDiscipline.map((alloc) => {
                    const share =
                      data.summary.totalPlannedMinutes > 0
                        ? Math.round((alloc.plannedMinutes / data.summary.totalPlannedMinutes) * 100)
                        : 0;
                    return (
                      <div
                        key={alloc.disciplineId}
                        className="rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-[#111827]">
                            {alloc.disciplineName}
                          </span>
                          <span className="tabular-nums shrink-0 font-semibold text-[#A6193C]">
                            {formatMinutes(alloc.plannedMinutes)} ({share}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                          <div
                            className="h-full rounded-full bg-[#A6193C]"
                            style={{ width: `${share}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Day Filter Tabs + Discipline Filter */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setSelectedDayTab('ALL')}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              selectedDayTab === 'ALL'
                ? 'bg-[#A6193C] text-white'
                : 'text-[#4B5563] hover:bg-[#F8F9FA] hover:text-[#111827]'
            )}
          >
            Semana Completa
          </button>
          {DAYS_ORDER.map((day) => {
            const isToday = day.jsDay === todayJsDay;
            return (
              <button
                key={day.key}
                type="button"
                onClick={() => setSelectedDayTab(day.key)}
                className={cn(
                  'rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                  selectedDayTab === day.key
                    ? 'bg-[#A6193C] text-white'
                    : isToday
                      ? 'bg-[#F9EBEE] text-[#A6193C]'
                      : 'text-[#4B5563] hover:bg-[#F8F9FA] hover:text-[#111827]'
                )}
              >
                {day.short}
              </button>
            );
          })}
        </div>

        <div className="w-full sm:w-56">
          <Select
            value={filterDisciplineId}
            onChange={(e) => setFilterDisciplineId(e.target.value)}
            className="h-8 text-xs"
          >
            <option value="">Todas as disciplinas</option>
            {disciplines.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Weekly Board */}
      {loading ? (
        <LoadingState label="Montando seu quadro semanal..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadSchedule()} />
      ) : data && data.items.length === 0 ? (
        <EmptyState
          title="Seu cronograma semanal está vazio"
          description="Crie blocos de estudo por dia da semana para organizar teoria, questões, revisões 24h/7d e simulados."
          action={
            <Button size="sm" onClick={() => openCreateModal('SEGUNDA')}>
              <Plus className="h-4 w-4" />
              Criar Primeiro Bloco
            </Button>
          }
        />
      ) : (
        <div
          className={cn(
            'grid gap-4',
            selectedDayTab === 'ALL' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4' : 'grid-cols-1'
          )}
        >
          {visibleDays.map((day) => {
            const dayItems = filteredItems.filter((item) => item.dayOfWeek === day.key);
            const dayMinutes = dayItems.reduce((acc, i) => acc + i.plannedMinutes, 0);
            const dayQuestions = dayItems.reduce((acc, i) => acc + i.targetQuestions, 0);
            const isToday = day.jsDay === todayJsDay;

            return (
              <section
                key={day.key}
                className={cn(
                  'flex flex-col rounded-lg border bg-white',
                  isToday ? 'border-[#A6193C]/50' : 'border-[#E2E8F0]'
                )}
              >
                {/* Day Column Header */}
                <div
                  className={cn(
                    'flex items-center justify-between border-b px-4 py-3',
                    isToday ? 'border-[#A6193C]/20 bg-[#F9EBEE]/60' : 'border-[#E2E8F0] bg-[#F8F9FA]'
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-[#111827]">{day.full}</h2>
                      {isToday && (
                        <span className="rounded bg-[#A6193C] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                          Hoje
                        </span>
                      )}
                    </div>
                    <p className="tabular-nums mt-0.5 text-[11px] text-[#4B5563]">
                      {dayItems.length} bloco(s) · {formatMinutes(dayMinutes)}
                      {dayQuestions > 0 ? ` · ${dayQuestions} q.` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateModal(day.key)}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#4B5563] transition-colors hover:border-[#A6193C] hover:text-[#A6193C]"
                    title={`Adicionar bloco em ${day.full}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Day Blocks List */}
                <div className="flex-1 space-y-2.5 p-3">
                  {dayItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#E2E8F0] py-7 text-center">
                      <p className="text-xs text-[#4B5563]">Dia livre / sem blocos</p>
                      <button
                        type="button"
                        onClick={() => openCreateModal(day.key)}
                        className="mt-1.5 text-xs font-medium text-[#A6193C] hover:underline"
                      >
                        + Planejar estudo
                      </button>
                    </div>
                  ) : (
                    dayItems.map((item) => {
                      const meta = REVIEW_META[item.reviewType];
                      return (
                        <article
                          key={item.id}
                          className={cn(
                            'group relative overflow-hidden rounded-md border p-3 transition-colors',
                            item.completed
                              ? 'border-[#E2E8F0] bg-[#F8F9FA]/80'
                              : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                          )}
                        >
                          <span
                            className={cn('absolute inset-y-0 left-0 w-1', meta.stripe)}
                            aria-hidden="true"
                          />

                          <div className="flex items-start justify-between gap-2 pl-2">
                            <div className="flex items-start gap-2.5">
                              <button
                                type="button"
                                onClick={() => void handleToggle(item)}
                                className={cn(
                                  'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                                  item.completed
                                    ? 'border-[#15803D] bg-[#15803D] text-white'
                                    : 'border-[#CBD5E1] bg-white hover:border-[#A6193C]'
                                )}
                                aria-label="Alternar conclusão"
                              >
                                {item.completed && <Check className="h-3 w-3" />}
                              </button>

                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A6193C]">
                                  {item.disciplineName}
                                </p>
                                <p
                                  className={cn(
                                    'mt-0.5 text-xs font-semibold leading-snug',
                                    item.completed
                                      ? 'text-[#4B5563] line-through'
                                      : 'text-[#111827]'
                                  )}
                                >
                                  {item.topicName}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="rounded p-1 text-[#4B5563] hover:bg-[#F8F9FA] hover:text-[#111827]"
                                title="Editar bloco"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDelete(item.id)}
                                className="rounded p-1 text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                                title="Excluir bloco"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pl-2">
                            <Badge variant={meta.badge} className="text-[10px]">
                              {meta.label}
                            </Badge>
                            {item.scheduledTime && (
                              <span className="inline-flex items-center gap-1 rounded bg-[#F8F9FA] px-1.5 py-0.5 font-mono text-[10px] text-[#4B5563]">
                                <Clock className="h-2.5 w-2.5" />
                                {item.scheduledTime}
                              </span>
                            )}
                            <span className="tabular-nums rounded bg-[#F8F9FA] px-1.5 py-0.5 text-[10px] font-medium text-[#4B5563]">
                              {formatMinutes(item.plannedMinutes)}
                            </span>
                            {item.targetQuestions > 0 && (
                              <span className="tabular-nums inline-flex items-center gap-1 rounded bg-[#FFF5ED] px-1.5 py-0.5 text-[10px] font-medium text-[#B45309]">
                                <Target className="h-2.5 w-2.5" />
                                {item.targetQuestions} q.
                              </span>
                            )}
                          </div>

                          {item.notes && (
                            <p className="mt-2 flex items-start gap-1.5 pl-2 text-[11px] leading-relaxed text-[#4B5563]">
                              <StickyNote className="mt-0.5 h-3 w-3 shrink-0" />
                              <span>{item.notes}</span>
                            </p>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Create / Edit Study Block Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Editar Bloco de Estudo' : 'Novo Bloco de Estudo'}
        description="Defina a matéria, assunto, dia, horário e metas para este bloco."
        size="md"
      >
        <form onSubmit={handleSaveBlock} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">Disciplina</label>
              <Select
                required
                value={disciplineId}
                onChange={(e) => setDisciplineId(e.target.value)}
              >
                {disciplines.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (Peso {d.examWeight.toFixed(1)})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">
                Dia da Semana
              </label>
              <Select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
              >
                {DAYS_ORDER.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.full}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#111827]">Assunto / Foco</label>
            <Input
              required
              list="schedule-topic-suggestions"
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              placeholder="Ex: Banco do Nordeste e FNE"
            />
            <datalist id="schedule-topic-suggestions">
              {selectedDisciplineTopics.map((topic) => (
                <option key={topic.id} value={topic.name} />
              ))}
            </datalist>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">
                Tipo de Sessão
              </label>
              <Select
                value={reviewType}
                onChange={(e) => setReviewType(e.target.value as ReviewType)}
              >
                {Object.entries(REVIEW_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">
                Horário / Turno (opcional)
              </label>
              <Input
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                placeholder="Ex: 08:00 ou Noite"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">
                Duração planejada (minutos)
              </label>
              <Input
                type="number"
                min={15}
                max={480}
                required
                value={plannedMinutes}
                onChange={(e) => setPlannedMinutes(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">
                Meta de questões
              </label>
              <Input
                type="number"
                min={0}
                max={200}
                required
                value={targetQuestions}
                onChange={(e) => setTargetQuestions(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#111827]">
              Observações / Material (opcional)
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: PDF Aula 03 + caderno de erros FGV"
            />
          </div>

          {formError && <p className="text-xs font-medium text-[#B91C1C]">{formError}</p>}

          <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : editingItem ? 'Salvar Alterações' : 'Adicionar ao Quadro'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
