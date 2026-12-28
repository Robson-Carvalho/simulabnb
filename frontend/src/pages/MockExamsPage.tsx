import { CheckCircle2, Clock, Play, RotateCcw, Scissors, Send, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/components/ui/utils';
import { api, ApiError } from '@/services/api';
import type {
  Discipline,
  Gabarito,
  MockExam,
  MockExamDetail,
  MockExamQuestion,
  MockExamResult
} from '@/types';

const OPTIONS: Gabarito[] = ['A', 'B', 'C', 'D', 'E'];

function isExamQuestionCertoErrado(question: MockExamQuestion): boolean {
  return (
    question.tipo === 'CERTO_ERRADO' ||
    (!question.alternativa_c?.trim() &&
      !question.alternativa_d?.trim() &&
      !question.alternativa_e?.trim())
  );
}

function getExamQuestionChoices(question: MockExamQuestion): Array<{ code: Gabarito; text: string }> {
  if (isExamQuestionCertoErrado(question)) {
    return [
      { code: 'C', text: 'Certo' },
      { code: 'E', text: 'Errado' }
    ];
  }
  return OPTIONS.map((letter) => ({
    code: letter,
    text: question[`alternativa_${letter.toLowerCase()}` as keyof MockExamQuestion] as string
  }));
}

function formatTimer(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function MockExamsPage() {
  const [exams, setExams] = useState<MockExam[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('Simulado BNB Analista de Sistemas — FGV');
  const [banca, setBanca] = useState('');
  const [disciplineName, setDisciplineName] = useState('');
  const [questionCount, setQuestionCount] = useState('10');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [createError, setCreateError] = useState<string | null>(null);

  // Active exam runner
  const [activeExam, setActiveExam] = useState<MockExamDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, Gabarito>>({});
  const [eliminatedMap, setEliminatedMap] = useState<Record<string, Gabarito[]>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [result, setResult] = useState<MockExamResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadExams = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [examRes, discRes] = await Promise.all([api.listMockExams(), api.listDisciplines()]);
      setExams(examRes.items);
      setDisciplines(discRes.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar simulados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadExams();
  }, [loadExams]);

  useEffect(() => {
    if (!activeExam || result) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeExam, result]);

  function toggleEliminate(questionId: string, letter: Gabarito) {
    setEliminatedMap((prev) => {
      const current = prev[questionId] ?? [];
      const exists = current.includes(letter);
      return {
        ...prev,
        [questionId]: exists ? current.filter((l) => l !== letter) : [...current, letter]
      };
    });

    setAnswers((prev) => {
      if (prev[questionId] === letter) {
        const copy = { ...prev };
        delete copy[questionId];
        return copy;
      }
      return prev;
    });
  }

  async function handleStartExam(event: FormEvent) {
    event.preventDefault();
    setCreateError(null);
    try {
      const response = await api.createMockExam({
        title,
        banca: banca || undefined,
        disciplineName: disciplineName || undefined,
        questionCount: Number(questionCount),
        durationMinutes: Number(durationMinutes)
      });
      setCreateOpen(false);
      setActiveExam(response.item);
      setAnswers({});
      setEliminatedMap({});
      setElapsedSeconds(0);
      setResult(null);
    } catch (err) {
      setCreateError(
        err instanceof ApiError ? err.message : 'Nao foi possivel iniciar o simulado.'
      );
    }
  }

  async function handleSubmitExam() {
    if (!activeExam) return;
    setSubmitting(true);
    try {
      const submitted = await api.submitMockExam(activeExam.id, {
        elapsedSeconds,
        answers: activeExam.questions.map((q) => ({
          questionId: q.id,
          selectedOption: answers[q.id] ?? null
        }))
      });
      setResult(submitted);
      await loadExams();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao corrigir simulado.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
              Resultado do Simulado
            </h1>
            <p className="mt-1 text-sm text-[#4B5563]">{result.exam.title}</p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setActiveExam(null);
              setResult(null);
            }}
          >
            Voltar aos Simulados
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Aproveitamento</CardDescription>
              <p className="tabular-nums text-2xl font-bold text-[#A6193C]">{result.score}%</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Acertos</CardDescription>
              <p className="tabular-nums text-2xl font-bold text-[#15803D]">
                {result.correctCount}
              </p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Erros / Em Branco</CardDescription>
              <p className="tabular-nums text-2xl font-bold text-[#B91C1C]">
                {result.wrongCount}{' '}
                <span className="text-sm font-normal text-[#4B5563]">
                  ({result.unansweredCount} branco)
                </span>
              </p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Tempo Total</CardDescription>
              <p className="tabular-nums font-mono text-2xl font-bold text-[#111827]">
                {formatTimer(result.exam.elapsedSeconds ?? elapsedSeconds)}
              </p>
            </CardHeader>
          </Card>
        </div>

        {result.byDiscipline.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Desempenho por Disciplina neste Simulado</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.byDiscipline.map((item) => (
                <div
                  key={item.disciplina}
                  className="rounded-md border border-[#E2E8F0] bg-[#F8F9FA] p-3.5"
                >
                  <p className="text-xs font-semibold text-[#111827]">{item.disciplina}</p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="tabular-nums text-lg font-bold text-[#A6193C]">
                      {item.accuracy}%
                    </span>
                    <span className="tabular-nums text-xs text-[#4B5563]">
                      {item.correct}/{item.total} acertos
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Gabarito Comentado</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-[#E2E8F0]">
            {result.review.map((item, idx) => (
              <div key={item.questionId} className="space-y-1.5 py-3.5">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-mono text-xs font-semibold text-[#A6193C]">
                    Q{idx + 1}
                  </span>
                  {item.isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[#B91C1C]" />
                  )}
                  <span className="font-medium text-[#111827]">{item.disciplina}</span>
                  <span className="text-xs text-[#4B5563]">· {item.assunto}</span>
                  <Badge variant={item.isCorrect ? 'success' : 'error'}>
                    Marcada: {item.selectedOption ?? '—'} | Gabarito: {item.correctOption}
                  </Badge>
                </div>
                {item.comentario && (
                  <p className="max-w-3xl text-sm leading-relaxed text-[#4B5563]">
                    {item.comentario}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (activeExam) {
    const remainingSeconds = Math.max(0, activeExam.durationMinutes * 60 - elapsedSeconds);
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="space-y-6">
        <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-5 py-3.5 shadow-subtle">
          <div>
            <h1 className="text-base font-semibold text-[#111827]">{activeExam.title}</h1>
            <p className="tabular-nums text-xs text-[#4B5563]">
              {answeredCount} de {activeExam.questions.length} respondidas · Use a tesoura para
              eliminar alternativas
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3 py-1.5 font-mono text-sm font-semibold tabular-nums text-[#A6193C]">
              <Clock className="h-4 w-4" />
              {formatTimer(remainingSeconds)}
            </div>
            <Button size="sm" onClick={() => void handleSubmitExam()} disabled={submitting}>
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Corrigindo...' : 'Finalizar Simulado'}
            </Button>
          </div>
        </div>

        <div className="space-y-5">
          {activeExam.questions.map((question, idx) => {
            const eliminated = eliminatedMap[question.id] ?? [];

            return (
              <Card key={question.id} className="overflow-hidden">
                <CardHeader className="border-b border-[#E2E8F0] bg-[#F8F9FA]/70 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#A6193C] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        Q{String(idx + 1).padStart(2, '0')}
                      </span>
                      <Badge variant="default">{question.banca}</Badge>
                      <span className="text-xs font-semibold text-[#111827]">
                        {question.disciplina}
                      </span>
                      <span className="text-xs text-[#4B5563]">· {question.assunto}</span>
                    </div>
                    {eliminated.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setEliminatedMap((prev) => {
                            const copy = { ...prev };
                            delete copy[question.id];
                            return copy;
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-[#4B5563] hover:text-[#A6193C]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restaurar cortes
                      </button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-5">
                  <p className="max-w-3xl whitespace-pre-line text-[15.5px] leading-[1.7] text-[#111827]">
                    {question.enunciado}
                  </p>

                  <div className="max-w-3xl space-y-2">
                    {getExamQuestionChoices(question).map(({ code: letter, text }) => {
                      const selected = answers[question.id] === letter;
                      const isEliminated = eliminated.includes(letter);

                      return (
                        <div key={letter} className="flex items-stretch gap-2">
                          <button
                            type="button"
                            onClick={() => toggleEliminate(question.id, letter)}
                            title={
                              isEliminated
                                ? `Restaurar alternativa ${letter}`
                                : `Cortar / eliminar alternativa ${letter}`
                            }
                            className={cn(
                              'flex w-9 shrink-0 items-center justify-center rounded-md border transition-colors',
                              isEliminated
                                ? 'border-[#A6193C]/40 bg-[#F9EBEE] text-[#A6193C]'
                                : 'border-[#E2E8F0] bg-white text-[#4B5563]/60 hover:border-[#A6193C]/40 hover:bg-[#F9EBEE]/60 hover:text-[#A6193C]'
                            )}
                          >
                            <Scissors className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={isEliminated}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [question.id]: letter }))
                            }
                            className={cn(
                              'flex flex-1 items-start gap-3 rounded-md border px-3.5 py-2.5 text-left text-[14.5px] transition-colors',
                              !isEliminated &&
                                selected &&
                                'border-[#A6193C] bg-[#F9EBEE] text-[#111827]',
                              !isEliminated &&
                                !selected &&
                                'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8F9FA]',
                              isEliminated &&
                                'cursor-not-allowed border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]/55 line-through'
                            )}
                          >
                            <span
                              className={cn(
                                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-semibold no-underline',
                                selected
                                  ? 'border-[#A6193C] bg-[#A6193C] text-white'
                                  : 'border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]'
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
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Simulados FGV</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Treine gestão de tempo e resolução completa com questões do seu banco.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Play className="h-4 w-4" />
          Gerar Novo Simulado
        </Button>
      </div>

      {loading ? (
        <LoadingState label="Carregando histórico de simulados..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadExams()} />
      ) : exams.length === 0 ? (
        <EmptyState
          title="Nenhum simulado realizado ainda"
          description="Somente simulados que você gerar e finalizar aparecerão aqui. Cadastre ou importe questões e inicie seu primeiro simulado."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Play className="h-4 w-4" />
                Gerar Primeiro Simulado
              </Button>
              <Link to="/app/importar">
                <Button variant="outline" size="sm">
                  Importar Questões
                </Button>
              </Link>
            </div>
          }
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Histórico Real de Simulados</CardTitle>
            <CardDescription>
              Apenas simulados iniciados e corrigidos por você na plataforma.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-[#E2E8F0]">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-[#111827]">{exam.title}</p>
                  <p className="text-xs text-[#4B5563]">
                    {exam.banca} · {exam.totalQuestions} questões · {exam.durationMinutes} min
                    {exam.elapsedSeconds !== undefined
                      ? ` · Feito em ${formatTimer(exam.elapsedSeconds)}`
                      : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Badge variant={exam.status === 'COMPLETED' ? 'success' : 'warning'}>
                    {exam.status === 'COMPLETED' ? 'Concluído' : 'Em andamento'}
                  </Badge>
                  {exam.score !== undefined && (
                    <span className="tabular-nums text-sm font-bold text-[#A6193C]">
                      {exam.score}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Modal Novo Simulado */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Configurar Novo Simulado"
        description="Escolha banca, disciplina (opcional), quantidade de questões e cronômetro."
        size="md"
      >
        <form onSubmit={handleStartExam} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Título do simulado</label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Simulado Conhecimentos Bancários #01"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Banca</label>
              <Select value={banca} onChange={(e) => setBanca(e.target.value)}>
                <option value="">Todas as bancas</option>
                <option value="Cebraspe">Cebraspe (Prova BNB 2022 — 120 itens)</option>
                <option value="FGV">Somente FGV (Múltipla Escolha)</option>
                <option value="Cesgranrio">Somente Cesgranrio</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Disciplina</label>
              <Select value={disciplineName} onChange={(e) => setDisciplineName(e.target.value)}>
                <option value="">Todas as disciplinas</option>
                {disciplines.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Quantidade de questões</label>
              <Input
                type="number"
                min={1}
                max={120}
                required
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Tempo de prova (minutos)</label>
              <Input
                type="number"
                min={5}
                max={300}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
              />
            </div>
          </div>

          {createError && (
            <div className="rounded-md border border-[#B91C1C]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
              {createError}
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              <Play className="h-4 w-4" />
              Iniciar Simulado
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
