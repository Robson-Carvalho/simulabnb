import { Plus } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api, ApiError } from '@/services/api';
import type { Discipline } from '@/types';

export function DisciplinesPage() {
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        [disciplineId]: { name: '', weight: '1' }
      }));
      await loadDisciplines();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao adicionar assunto.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Disciplinas & Assuntos
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Gerencie as matérias do edital BNB e o peso de prova de cada tópico.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nova Disciplina</CardTitle>
          <CardDescription>Defina o peso estratégico conforme o edital FGV.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateDiscipline} className="grid gap-3 sm:grid-cols-4">
            <Input
              required
              placeholder="Nome da disciplina"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              type="number"
              step="0.5"
              min="0.5"
              max="10"
              required
              placeholder="Peso (ex: 2.0)"
              value={examWeight}
              onChange={(e) => setExamWeight(e.target.value)}
            />
            <Input
              placeholder="Descrição resumida"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Adicionar Disciplina
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingState label="Carregando estrutura curricular..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadDisciplines()} />
      ) : disciplines.length === 0 ? (
        <EmptyState
          title="Nenhuma disciplina cadastrada"
          description="Adicione as disciplinas do concurso para organizar questões e metas."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {disciplines.map((discipline) => {
            const topicDraft = topicInputs[discipline.id] ?? { name: '', weight: '1.5' };
            return (
              <Card key={discipline.id}>
                <CardHeader className="border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle>{discipline.name}</CardTitle>
                      {discipline.description && (
                        <CardDescription className="mt-1">
                          {discipline.description}
                        </CardDescription>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge variant="default">Peso {discipline.examWeight.toFixed(1)}</Badge>
                      <Badge variant="neutral">{discipline.questionCount} q.</Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-4">
                  <ul className="divide-y divide-[#E2E8F0] text-sm">
                    {discipline.topics.map((topic) => (
                      <li
                        key={topic.id}
                        className="flex items-center justify-between py-2 text-[#111827]"
                      >
                        <span>{topic.name}</span>
                        <span className="tabular-nums text-xs font-medium text-[#4B5563]">
                          Peso {topic.examWeight.toFixed(1)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex gap-2 pt-2">
                    <Input
                      placeholder="Novo assunto..."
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
    </div>
  );
}
