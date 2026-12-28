import { CheckCircle2, Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { api, ApiError } from '@/services/api';
import type { Discipline } from '@/types';

export function DisciplinesPage() {
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [syncingEdital, setSyncingEdital] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [examWeight, setExamWeight] = useState('1.5');
  const [description, setDescription] = useState('');
  const [topicInputs, setTopicInputs] = useState<Record<string, { name: string; weight: string }>>(
    {}
  );

  const loadDisciplines = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.listDisciplines();
      setDisciplines(response.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar disciplinas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDisciplines();
  }, [loadDisciplines]);

  async function handleApplyAnalistaEdital() {
    setSyncingEdital(true);
    setSyncMessage(null);
    setError(null);
    try {
      const res = await api.applyAnalistaEdital();
      setSyncMessage(
        `Edital BNB — Analista de Sistemas sincronizado: ${res.disciplinesSynced} disciplinas, ${res.topicsSynced} assuntos${res.removedUnusedDisciplines > 0 ? ` (${res.removedUnusedDisciplines} disciplina(s) antiga(s) sem questões removida(s))` : ''}.`
      );
      await loadDisciplines();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao aplicar edital.');
    } finally {
      setSyncingEdital(false);
    }
  }

  async function handleCreateDiscipline(event: FormEvent) {
    event.preventDefault();
    try {
      await api.createDiscipline({
        name,
        examWeight: Number(examWeight),
        description
      });
      setName('');
      setDescription('');
      setCreateOpen(false);
      await loadDisciplines();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao criar disciplina.');
    }
  }

  async function handleAddTopic(disciplineId: string) {
    const entry = topicInputs[disciplineId];
    if (!entry?.name.trim()) return;
    try {
      await api.addTopic(disciplineId, {
        name: entry.name.trim(),
        examWeight: Number(entry.weight || '1')
      });
      setTopicInputs((prev) => ({
        ...prev,
        [disciplineId]: { name: '', weight: '1.5' }
      }));
      await loadDisciplines();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao adicionar assunto.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Disciplinas & Assuntos
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Edital verticalizado BNB — Especialista Técnico: Analista de Sistemas (Desenvolvimento
            de Sistemas · FGV 2027).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleApplyAnalistaEdital()}
            disabled={syncingEdital}
          >
            <RefreshCw className={syncingEdital ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
            {syncingEdital ? 'Sincronizando...' : 'Aplicar Edital Analista de Sistemas'}
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Nova Disciplina
          </Button>
        </div>
      </div>

      {syncMessage && (
        <div className="flex items-center gap-2 rounded-md border border-[#15803D]/30 bg-[#F0FDF4] px-4 py-3 text-xs font-medium text-[#15803D]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {loading ? (
        <LoadingState label="Carregando estrutura curricular..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadDisciplines()} />
      ) : disciplines.length === 0 ? (
        <EmptyState
          title="Nenhuma disciplina cadastrada"
          description="Adicione as disciplinas do concurso para organizar questões, metas e cronograma."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Adicionar Disciplina
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {disciplines.map((discipline) => {
            const topicDraft = topicInputs[discipline.id] ?? { name: '', weight: '1.5' };
            return (
              <Card key={discipline.id} className="overflow-hidden">
                <CardHeader className="border-b border-[#E2E8F0] bg-[#F8F9FA]/70 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#F9EBEE] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#A6193C]">
                          {discipline.code}
                        </span>
                        <CardTitle>{discipline.name}</CardTitle>
                      </div>
                      {discipline.description && (
                        <CardDescription className="mt-1.5">
                          {discipline.description}
                        </CardDescription>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge variant="default" className="tabular-nums">
                        Peso {discipline.examWeight.toFixed(1)}
                      </Badge>
                      <Link to={`/app/questoes?disciplina=${encodeURIComponent(discipline.name)}`}>
                        <Badge variant="neutral" className="tabular-nums hover:border-[#A6193C]">
                          {discipline.questionCount} q.
                        </Badge>
                      </Link>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-4">
                  <ul className="divide-y divide-[#E2E8F0] text-sm">
                    {discipline.topics.map((topic) => (
                      <li
                        key={topic.id}
                        className="flex items-center justify-between gap-2 py-2 text-[#111827]"
                      >
                        <Link
                          to={`/app/questoes?disciplina=${encodeURIComponent(discipline.name)}&assunto=${encodeURIComponent(topic.name)}`}
                          className="hover:text-[#A6193C] hover:underline"
                        >
                          {topic.name}
                        </Link>
                        <span className="tabular-nums shrink-0 text-xs font-medium text-[#4B5563]">
                          Peso {topic.examWeight.toFixed(1)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex gap-2 border-t border-[#E2E8F0] pt-3">
                    <Input
                      placeholder="Adicionar novo assunto..."
                      value={topicDraft.name}
                      onChange={(e) =>
                        setTopicInputs((prev) => ({
                          ...prev,
                          [discipline.id]: { ...topicDraft, name: e.target.value }
                        }))
                      }
                    />
                    <Input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="10"
                      className="w-24"
                      title="Peso do assunto"
                      value={topicDraft.weight}
                      onChange={(e) =>
                        setTopicInputs((prev) => ({
                          ...prev,
                          [discipline.id]: { ...topicDraft, weight: e.target.value }
                        }))
                      }
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleAddTopic(discipline.id)}
                    >
                      Incluir
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nova Disciplina"
        description="Defina o nome e o peso estratégico conforme o edital FGV."
        size="md"
      >
        <form onSubmit={handleCreateDiscipline} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Nome da disciplina</label>
            <Input
              required
              placeholder="Ex: Atualidades do Mercado Financeiro"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Peso na prova</label>
            <Input
              type="number"
              step="0.5"
              min="0.5"
              max="10"
              required
              value={examWeight}
              onChange={(e) => setExamWeight(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Descrição (opcional)</label>
            <Input
              placeholder="Resumo do conteúdo cobrado"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Salvar Disciplina</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
