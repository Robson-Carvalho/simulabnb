import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Filter,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  XCircle
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/components/ui/utils';
import { api, ApiError } from '@/services/api';
import type {
  Banca,
  Dificuldade,
  Discipline,
  Gabarito,
  OrigemQuestao,
  Question,
  TipoQuestao
} from '@/types';

const OPTION_KEYS: Gabarito[] = ['A', 'B', 'C', 'D', 'E'];

function isCertoErrado(question: Question): boolean {
  return (
    question.tipo === 'CERTO_ERRADO' ||
    (!question.alternativa_c?.trim() &&
      !question.alternativa_d?.trim() &&
      !question.alternativa_e?.trim())
  );
}

function getQuestionChoices(question: Question): Array<{ code: Gabarito; text: string }> {
  if (isCertoErrado(question)) {
    return [
      { code: 'C', text: 'Certo' },
      { code: 'E', text: 'Errado' }
    ];
  }
  return OPTION_KEYS.map((letter) => ({
    code: letter,
    text: question[`alternativa_${letter.toLowerCase()}` as keyof Question] as string
  }));
}

function formatOptionLabel(question: Question, option: string): string {
  if (!isCertoErrado(question)) return option;
  if (option === 'C') return 'Certo (C)';
  if (option === 'E') return 'Errado (E)';
  return option;
}

interface AnswerFeedback {
  selectedOption: Gabarito;
  correctOption: Gabarito;
  isCorrect: boolean;
  comentario: string;
}

export function QuestionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters initialized from URL params (supports deep-link from Dashboard weak spots)
  const [banca, setBanca] = useState(searchParams.get('banca') ?? '');
  const [disciplina, setDisciplina] = useState(searchParams.get('disciplina') ?? '');
  const [assunto, setAssunto] = useState(searchParams.get('assunto') ?? '');
  const [origem, setOrigem] = useState<OrigemQuestao | ''>(
    (searchParams.get('origem') as OrigemQuestao | '') ?? ''
  );
  const [dificuldade, setDificuldade] = useState<Dificuldade | ''>(
    (searchParams.get('dificuldade') as Dificuldade | '') ?? ''
  );
  const [tipo, setTipo] = useState<TipoQuestao | ''>(
    (searchParams.get('tipo') as TipoQuestao | '') ?? ''
  );
  const [search, setSearch] = useState(searchParams.get('search') ?? '');

  // Answering + Scissors elimination state
  const [selectedMap, setSelectedMap] = useState<Record<string, Gabarito>>({});
  const [eliminatedMap, setEliminatedMap] = useState<Record<string, Gabarito[]>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, AnswerFeedback>>({});

  // Manual creation modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    disciplina: 'Arquitetura de Software e DevOps',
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
        api.listQuestions({
          banca,
          disciplina,
          assunto,
          origem,
          dificuldade,
          tipo,
          search,
          page,
          limit: 20
        }),
        api.listDisciplines()
      ]);
      setQuestions(qRes.items);
      setTotalQuestions(qRes.total);
      setTotalPages(qRes.totalPages);
      setDisciplines(dRes.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar banco de questoes.');
    } finally {
      setLoading(false);
    }
  }, [banca, disciplina, assunto, origem, dificuldade, tipo, search, page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function toggleEliminateOption(questionId: string, letter: Gabarito) {
    setEliminatedMap((prev) => {
      const current = prev[questionId] ?? [];
      const exists = current.includes(letter);
      const next = exists ? current.filter((item) => item !== letter) : [...current, letter];
      return { ...prev, [questionId]: next };
    });

    // Se a alternativa eliminada estava selecionada, desmarca automaticamente
    setSelectedMap((prev) => {
      if (prev[questionId] === letter) {
        const copy = { ...prev };
        delete copy[questionId];
        return copy;
      }
      return prev;
    });
  }

  function clearEliminations(questionId: string) {
    setEliminatedMap((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  }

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
      setCreateModalOpen(false);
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

  function clearAllFilters() {
    setBanca('');
    setDisciplina('');
    setAssunto('');
    setOrigem('');
    setDificuldade('');
    setTipo('');
    setSearch('');
    setPage(1);
    setSearchParams({});
  }

  const hasActiveFilters = Boolean(
    banca || disciplina || assunto || origem || dificuldade || tipo || search
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Banco de Questões</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Use o botão de tesoura (<Scissors className="inline h-3.5 w-3.5 text-[#A6193C]" />) em
            cada item para riscar e eliminar alternativas durante a resolução.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/app/importar">
            <Button variant="outline" size="sm">
              <FileSpreadsheet className="h-4 w-4" />
              Importar Planilha
            </Button>
          </Link>
          <Button size="sm" onClick={() => setCreateModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Nova Questão
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="space-y-3 pt-4">
          <div className="flex items-center justify-between text-xs text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
              <Filter className="h-3.5 w-3.5 text-[#A6193C]" />
              Filtros de Busca
            </span>
            <div className="flex items-center gap-3">
              <span className="tabular-nums">
                <strong className="text-[#111827]">{totalQuestions}</strong> questão(ões)
                encontrada(s)
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="font-medium text-[#A6193C] hover:underline"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#4B5563]" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por palavra-chave no enunciado..."
                className="pl-8"
              />
            </div>

            <Select
              value={banca}
              onChange={(e) => {
                setBanca(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todas as bancas</option>
              <option value="FGV">FGV</option>
              <option value="Cebraspe">Cebraspe (BNB 2022)</option>
              <option value="Cesgranrio">Cesgranrio</option>
              <option value="FCC">FCC</option>
            </Select>

            <Select
              value={disciplina}
              onChange={(e) => {
                setDisciplina(e.target.value);
                setAssunto('');
                setPage(1);
              }}
            >
              <option value="">Todas as disciplinas</option>
              {disciplines.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </Select>

            <Select
              value={tipo}
              onChange={(e) => {
                setTipo(e.target.value as TipoQuestao | '');
                setPage(1);
              }}
            >
              <option value="">Todos os tipos</option>
              <option value="MULTIPLA_ESCOLHA">Múltipla Escolha (A–E)</option>
              <option value="CERTO_ERRADO">Certo / Errado (C/E)</option>
            </Select>

            <Select
              value={origem}
              onChange={(e) => {
                setOrigem(e.target.value as OrigemQuestao | '');
                setPage(1);
              }}
            >
              <option value="">Todas as origens</option>
              <option value="REAL">Real (Prova)</option>
              <option value="INEDITA">Inédita</option>
            </Select>

            <Select
              value={dificuldade}
              onChange={(e) => {
                setDificuldade(e.target.value as Dificuldade | '');
                setPage(1);
              }}
            >
              <option value="">Todas as dificuldades</option>
              <option value="FACIL">Fácil</option>
              <option value="MEDIA">Média</option>
              <option value="DIFICIL">Difícil</option>
            </Select>
          </div>

          {assunto && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#4B5563]">Filtrando pelo assunto:</span>
              <Badge variant="default">{assunto}</Badge>
              <button
                type="button"
                onClick={() => setAssunto('')}
                className="text-[#4B5563] hover:text-[#111827]"
              >
                (remover)
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Questions List */}
      {loading ? (
        <LoadingState label="Carregando questões..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadData()} />
      ) : questions.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'Nenhuma questão encontrada para este filtro' : 'Seu banco de questões está vazio'}
          description={
            hasActiveFilters
              ? 'Tente remover algum filtro para visualizar outras questões disponíveis.'
              : 'Importe sua planilha .csv/.xlsx ou cadastre sua primeira questão manualmente para começar a praticar.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={clearAllFilters}>
                Limpar filtros
              </Button>
            ) : (
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/app/importar">
                  <Button size="sm">
                    <FileSpreadsheet className="h-4 w-4" />
                    Importar Planilha
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={() => setCreateModalOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Cadastrar Manualmente
                </Button>
              </div>
            )
          }
        />
      ) : (
        <div className="space-y-5">
          {questions.map((question, index) => {
            const feedback = feedbackMap[question.id];
            const selected = selectedMap[question.id];
            const eliminated = eliminatedMap[question.id] ?? [];

            return (
              <Card key={question.id} className="overflow-hidden">
                <CardHeader className="border-b border-[#E2E8F0] bg-[#F8F9FA]/70 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#A6193C] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        Q{String(index + 1).padStart(2, '0')}
                      </span>
                      <Badge variant="default">{question.banca}</Badge>
                      <Badge variant="neutral" className="tabular-nums">
                        {question.ano}
                      </Badge>
                      <span className="text-xs font-semibold text-[#111827]">
                        {question.disciplina}
                      </span>
                      <span className="text-xs text-[#4B5563]">· {question.assunto}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Badge variant="neutral">
                        {isCertoErrado(question) ? 'Certo / Errado' : 'Múltipla Escolha'}
                      </Badge>
                      <Badge variant={question.origem === 'REAL' ? 'neutral' : 'accent'}>
                        {question.origem === 'REAL' ? 'Real' : 'Inédita'}
                      </Badge>
                      <Badge variant="neutral">{question.dificuldade}</Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5 pt-5">
                  <p className="max-w-3xl whitespace-pre-line text-[15.5px] leading-[1.7] text-[#111827]">
                    {question.enunciado}
                  </p>

                  <div className="max-w-3xl space-y-2">
                    {getQuestionChoices(question).map(({ code: letter, text }) => {
                      const isSelected = selected === letter;
                      const isEliminated = eliminated.includes(letter);
                      const isCorrectOption = feedback?.correctOption === letter;
                      const isWrongSelected =
                        feedback && feedback.selectedOption === letter && !feedback.isCorrect;

                      return (
                        <div key={letter} className="group flex items-stretch gap-2">
                          {/* Botão Tesoura para eliminar/riscar alternativa */}
                          <button
                            type="button"
                            disabled={Boolean(feedback)}
                            onClick={() => toggleEliminateOption(question.id, letter)}
                            title={
                              isEliminated
                                ? `Restaurar alternativa ${letter}`
                                : `Cortar / eliminar alternativa ${letter}`
                            }
                            aria-label={
                              isEliminated
                                ? `Restaurar alternativa ${letter}`
                                : `Eliminar alternativa ${letter}`
                            }
                            className={cn(
                              'flex w-9 shrink-0 items-center justify-center rounded-md border transition-colors duration-150',
                              isEliminated
                                ? 'border-[#A6193C]/40 bg-[#F9EBEE] text-[#A6193C]'
                                : 'border-[#E2E8F0] bg-white text-[#4B5563]/60 hover:border-[#A6193C]/40 hover:bg-[#F9EBEE]/60 hover:text-[#A6193C]',
                              feedback && 'pointer-events-none opacity-40'
                            )}
                          >
                            <Scissors className="h-3.5 w-3.5" />
                          </button>

                          {/* Botão da Alternativa */}
                          <button
                            type="button"
                            disabled={Boolean(feedback) || isEliminated}
                            onClick={() =>
                              setSelectedMap((prev) => ({ ...prev, [question.id]: letter }))
                            }
                            className={cn(
                              'flex flex-1 items-start gap-3 rounded-md border px-3.5 py-2.5 text-left text-[14.5px] transition-colors duration-150',
                              !feedback &&
                                !isEliminated &&
                                isSelected &&
                                'border-[#A6193C] bg-[#F9EBEE] text-[#111827]',
                              !feedback &&
                                !isEliminated &&
                                !isSelected &&
                                'border-[#E2E8F0] bg-white text-[#111827] hover:border-[#CBD5E1] hover:bg-[#F8F9FA]',
                              !feedback &&
                                isEliminated &&
                                'cursor-not-allowed border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]/55 line-through',
                              isCorrectOption &&
                                'border-[#15803D] bg-[#F0FDF4] text-[#111827] no-underline',
                              isWrongSelected &&
                                'border-[#B91C1C] bg-[#FEF2F2] text-[#111827] no-underline'
                            )}
                          >
                            <span
                              className={cn(
                                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-semibold no-underline',
                                isSelected && !feedback
                                  ? 'border-[#A6193C] bg-[#A6193C] text-white'
                                  : 'border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]',
                                isEliminated && !feedback && 'opacity-50',
                                isCorrectOption && 'border-[#15803D] bg-[#15803D] text-white',
                                isWrongSelected && 'border-[#B91C1C] bg-[#B91C1C] text-white'
                              )}
                            >
                              {letter}
                            </span>
                            <span className="leading-relaxed">{text}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Action Footer */}
                  {!feedback ? (
                    <div className="flex max-w-3xl items-center justify-between pt-1">
                      <Button
                        size="sm"
                        disabled={!selected}
                        onClick={() => void handleAnswer(question.id)}
                      >
                        Confirmar Resposta
                      </Button>

                      {eliminated.length > 0 && (
                        <button
                          type="button"
                          onClick={() => clearEliminations(question.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#A6193C]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restaurar {eliminated.length} corte(s)
                        </button>
                      )}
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
                              Acertou! Gabarito oficial:{' '}
                              {formatOptionLabel(question, feedback.correctOption)}
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-[#B91C1C]" />
                            <span className="text-[#B91C1C]">
                              Você marcou {formatOptionLabel(question, feedback.selectedOption)} —
                              Gabarito oficial:{' '}
                              {formatOptionLabel(question, feedback.correctOption)}
                            </span>
                          </>
                        )}
                      </div>
                      {feedback.comentario && (
                        <div className="mt-2.5 border-t border-black/10 pt-2.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                            Comentário da Questão
                          </p>
                          <p className="mt-1 leading-relaxed text-[#111827]">
                            {feedback.comentario}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-4 py-3">
              <p className="tabular-nums text-xs text-[#4B5563]">
                Página <strong className="text-[#111827]">{page}</strong> de{' '}
                <strong className="text-[#111827]">{totalPages}</strong> ({totalQuestions} questões)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Próxima
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manual Question Modal */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Cadastrar Nova Questão"
        description="Adicione uma questão comentada manualmente ao seu banco BNB."
        size="xl"
      >
        <form onSubmit={handleCreateQuestion} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Disciplina</label>
              <Input
                required
                list="question-discipline-list"
                value={formState.disciplina}
                onChange={(e) => setFormState({ ...formState, disciplina: e.target.value })}
              />
              <datalist id="question-discipline-list">
                {disciplines.map((d) => (
                  <option key={d.id} value={d.name} />
                ))}
              </datalist>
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
                  <label className="mb-1 block text-xs font-medium">Alternativa {letter}</label>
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

          {createError && <p className="text-xs font-medium text-[#B91C1C]">{createError}</p>}

          <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <Button type="button" variant="outline" onClick={() => setCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={creating}>
              {creating ? 'Salvando...' : 'Salvar Questão'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
