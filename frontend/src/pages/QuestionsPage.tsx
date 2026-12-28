import { CheckCircle2, Plus, Search, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { cn } from '@/components/ui/utils';
import { api, ApiError } from '@/services/api';
import type {
  Banca,
  Dificuldade,
  Discipline,
  Gabarito,
  OrigemQuestao,
  Question
} from '@/types';

const OPTION_KEYS: Gabarito[] = ['A', 'B', 'C', 'D', 'E'];

interface AnswerFeedback {
  selectedOption: Gabarito;
  correctOption: Gabarito;
  isCorrect: boolean;
  comentario: string;
}

export function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [banca, setBanca] = useState('');
  const [disciplina, setDisciplina] = useState('');
  const [origem, setOrigem] = useState<OrigemQuestao | ''>('');
  const [dificuldade, setDificuldade] = useState<Dificuldade | ''>('');
  const [search, setSearch] = useState('');

  // Answering state
  const [selectedMap, setSelectedMap] = useState<Record<string, Gabarito>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, AnswerFeedback>>({});

  // Manual creation toggle
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    disciplina: 'Conhecimentos Bancários',
    assunto: '',
    banca: 'FGV' as Banca,
    ano: 2026,
    enunciado: '',
    alternativa_a: '',
    alternativa_b: '',
    alternativa_c: '',
    alternativa_d: '',
    alternativa_e: '',
    gabarito: 'A' as Gabarito,
    comentario: '',
    dificuldade: 'MEDIA' as Dificuldade,
    origem: 'INEDITA' as OrigemQuestao
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [qRes, dRes] = await Promise.all([
        api.listQuestions({ banca, disciplina, origem, dificuldade, search, limit: 30 }),
        api.listDisciplines()
      ]);
      setQuestions(qRes.items);
      setDisciplines(dRes.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar banco de questoes.');
    } finally {
      setLoading(false);
    }
  }, [banca, disciplina, origem, dificuldade, search]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleAnswer(questionId: string) {
    const selectedOption = selectedMap[questionId];
    if (!selectedOption) return;
    try {
      const result = await api.answerQuestion(questionId, selectedOption);
      setFeedbackMap((prev) => ({
        ...prev,
        [questionId]: result
      }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao registrar resposta.');
    }
  }

  async function handleCreateQuestion(event: FormEvent) {
    event.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      await api.createQuestion(formState);
      setShowCreate(false);
      setFormState((prev) => ({
        ...prev,
        assunto: '',
        enunciado: '',
        alternativa_a: '',
        alternativa_b: '',
        alternativa_c: '',
        alternativa_d: '',
        alternativa_e: '',
        comentario: ''
      }));
      await loadData();
    } catch (err) {
      setCreateError(err instanceof ApiError ? err.message : 'Erro ao cadastrar questao.');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Banco de Questões</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Resolva questões comentadas com foco no perfil da banca FGV e Cesgranrio.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowCreate((prev) => !prev)}>
          <Plus className="h-4 w-4" />
          {showCreate ? 'Fechar Cadastro' : 'Nova Questão Manual'}
        </Button>
      </div>

      {/* Manual Create Form */}
      {showCreate && (
        <Card>
          <CardHeader>
            <CardTitle>Cadastro Manual de Questão</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateQuestion} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">Disciplina</label>
                  <Input
                    required
                    value={formState.disciplina}
                    onChange={(e) => setFormState({ ...formState, disciplina: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Assunto</label>
                  <Input
                    required
                    value={formState.assunto}
                    onChange={(e) => setFormState({ ...formState, assunto: e.target.value })}
                    placeholder="Ex: FNE e Semiárido"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Banca</label>
                  <Select
                    value={formState.banca}
                    onChange={(e) => setFormState({ ...formState, banca: e.target.value as Banca })}
                  >
                    <option value="FGV">FGV</option>
                    <option value="Cesgranrio">Cesgranrio</option>
                    <option value="Cebraspe">Cebraspe</option>
                    <option value="FCC">FCC</option>
                    <option value="Outra">Outra</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Ano</label>
                  <Input
                    type="number"
                    required
                    min={2000}
                    max={2035}
                    value={formState.ano}
                    onChange={(e) => setFormState({ ...formState, ano: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Enunciado</label>
                <Textarea
                  required
                  minLength={10}
                  value={formState.enunciado}
                  onChange={(e) => setFormState({ ...formState, enunciado: e.target.value })}
                  placeholder="Digite o enunciado completo da questão..."
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {OPTION_KEYS.map((letter) => {
                  const key = `alternativa_${letter.toLowerCase()}` as
                    | 'alternativa_a'
                    | 'alternativa_b'
                    | 'alternativa_c'
                    | 'alternativa_d'
                    | 'alternativa_e';
                  return (
                    <div key={letter}>
                      <label className="mb-1 block text-xs font-medium">
                        Alternativa {letter}
                      </label>
                      <Input
                        required
                        value={formState[key]}
                        onChange={(e) => setFormState({ ...formState, [key]: e.target.value })}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Gabarito</label>
                  <Select
                    value={formState.gabarito}
                    onChange={(e) =>
                      setFormState({ ...formState, gabarito: e.target.value as Gabarito })
                    }
                  >
                    {OPTION_KEYS.map((opt) => (
                      <option key={opt} value={opt}>
                        Alternativa {opt}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Dificuldade</label>
                  <Select
                    value={formState.dificuldade}
                    onChange={(e) =>
                      setFormState({ ...formState, dificuldade: e.target.value as Dificuldade })
                    }
                  >
                    <option value="FACIL">Fácil</option>
                    <option value="MEDIA">Média</option>
                    <option value="DIFICIL">Difícil</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Origem</label>
                  <Select
                    value={formState.origem}
                    onChange={(e) =>
                      setFormState({ ...formState, origem: e.target.value as OrigemQuestao })
                    }
                  >
                    <option value="REAL">Real (Prova anterior)</option>
                    <option value="INEDITA">Inédita (Autoral)</option>
                  </Select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Comentário do Gabarito</label>
                <Textarea
                  value={formState.comentario}
                  onChange={(e) => setFormState({ ...formState, comentario: e.target.value })}
                  placeholder="Explique a base legal ou lógica da resposta correta..."
                />
              </div>

              {createError && (
                <p className="text-xs font-medium text-[#B91C1C]">{createError}</p>
              )}

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? 'Salvando...' : 'Salvar Questão'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filter Bar */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#4B5563]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar no enunciado..."
                className="pl-8"
              />
            </div>

            <Select value={banca} onChange={(e) => setBanca(e.target.value)}>
              <option value="">Todas as bancas</option>
              <option value="FGV">FGV</option>
              <option value="Cesgranrio">Cesgranrio</option>
              <option value="Cebraspe">Cebraspe</option>
              <option value="FCC">FCC</option>
            </Select>

            <Select value={disciplina} onChange={(e) => setDisciplina(e.target.value)}>
              <option value="">Todas as disciplinas</option>
              {disciplines.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </Select>

            <Select
              value={origem}
              onChange={(e) => setOrigem(e.target.value as OrigemQuestao | '')}
            >
              <option value="">Todas as origens</option>
              <option value="REAL">Real</option>
              <option value="INEDITA">Inédita</option>
            </Select>

            <Select
              value={dificuldade}
              onChange={(e) => setDificuldade(e.target.value as Dificuldade | '')}
            >
              <option value="">Todas as dificuldades</option>
              <option value="FACIL">Fácil</option>
              <option value="MEDIA">Média</option>
              <option value="DIFICIL">Difícil</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      {loading ? (
        <LoadingState label="Filtrando questões..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadData()} />
      ) : questions.length === 0 ? (
        <EmptyState
          title="Nenhuma questão encontrada"
          description="Ajuste os filtros aplicados ou importe novas questões via planilha CSV/XLSX."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setBanca('');
                setDisciplina('');
                setOrigem('');
                setDificuldade('');
                setSearch('');
              }}
            >
              Limpar filtros
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {questions.map((question, index) => {
            const feedback = feedbackMap[question.id];
            const selected = selectedMap[question.id];

            return (
              <Card key={question.id}>
                <CardHeader className="border-b border-[#E2E8F0] pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#A6193C]">
                        #{String(index + 1).padStart(2, '0')}
                      </span>
                      <Badge variant="default">{question.banca}</Badge>
                      <Badge variant="neutral">{question.ano}</Badge>
                      <Badge variant="neutral">{question.disciplina}</Badge>
                      <Badge variant={question.origem === 'REAL' ? 'neutral' : 'accent'}>
                        {question.origem === 'REAL' ? 'Real' : 'Inédita'}
                      </Badge>
                      <Badge variant="neutral">{question.dificuldade}</Badge>
                    </div>
                    <span className="text-xs text-[#4B5563]">{question.assunto}</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                  <p className="max-w-3xl text-[15px] leading-relaxed text-[#111827]">
                    {question.enunciado}
                  </p>

                  <div className="max-w-3xl space-y-2">
                    {OPTION_KEYS.map((letter) => {
                      const text =
                        question[
                          `alternativa_${letter.toLowerCase()}` as keyof Question
                        ] as string;
                      const isSelected = selected === letter;
                      const isCorrectOption = feedback?.correctOption === letter;
                      const isWrongSelected =
                        feedback && feedback.selectedOption === letter && !feedback.isCorrect;

                      return (
                        <button
                          key={letter}
                          type="button"
                          disabled={Boolean(feedback)}
                          onClick={() =>
                            setSelectedMap((prev) => ({ ...prev, [question.id]: letter }))
                          }
                          className={cn(
                            'flex w-full items-start gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors duration-150',
                            !feedback && isSelected && 'border-[#A6193C] bg-[#F9EBEE] text-[#111827]',
                            !feedback &&
                              !isSelected &&
                              'border-[#E2E8F0] bg-white text-[#111827] hover:bg-[#F8F9FA]',
                            isCorrectOption &&
                              'border-[#15803D] bg-[#F0FDF4] text-[#111827]',
                            isWrongSelected &&
                              'border-[#B91C1C] bg-[#FEF2F2] text-[#111827]'
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-semibold',
                              isSelected && !feedback
                                ? 'border-[#A6193C] bg-[#A6193C] text-white'
                                : 'border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]',
                              isCorrectOption && 'border-[#15803D] bg-[#15803D] text-white',
                              isWrongSelected && 'border-[#B91C1C] bg-[#B91C1C] text-white'
                            )}
                          >
                            {letter}
                          </span>
                          <span className="leading-relaxed">{text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {!feedback ? (
                    <div className="pt-1">
                      <Button
                        size="sm"
                        disabled={!selected}
                        onClick={() => void handleAnswer(question.id)}
                      >
                        Responder Questão
                      </Button>
                    </div>
                  ) : (
                    <div
                      className={cn(
                        'max-w-3xl rounded-md border p-4 text-sm',
                        feedback.isCorrect
                          ? 'border-[#15803D]/30 bg-[#F0FDF4]'
                          : 'border-[#B91C1C]/30 bg-[#FEF2F2]'
                      )}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {feedback.isCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                            <span className="text-[#15803D]">
                              Resposta correta (Gabarito {feedback.correctOption})
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-[#B91C1C]" />
                            <span className="text-[#B91C1C]">
                              Resposta incorreta — Gabarito oficial: {feedback.correctOption}
                            </span>
                          </>
                        )}
                      </div>
                      {feedback.comentario && (
                        <p className="mt-2 leading-relaxed text-[#111827]">
                          {feedback.comentario}
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
