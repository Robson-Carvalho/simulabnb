import { CheckCircle2, Clock, Play, Send, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { cn } from '@/components/ui/utils';
import { api, ApiError } from '@/services/api';
import type { Gabarito, MockExam, MockExamDetail, MockExamResult } from '@/types';

const OPTIONS: Gabarito[] = ['A', 'B', 'C', 'D', 'E'];

function formatTimer(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function MockExamsPage() {
  const [exams, setExams] = useState<MockExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create form
  const [title, setTitle] = useState('Simulado BNB — Padrão FGV');
  const [banca, setBanca] = useState('');
  const [questionCount, setQuestionCount] = useState('5');
  const [durationMinutes, setDurationMinutes] = useState('30');

  // Active exam runner
  const [activeExam, setActiveExam] = useState<MockExamDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, Gabarito>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [result, setResult] = useState<MockExamResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadExams = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.listMockExams();
      setExams(response.items);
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

  async function handleStartExam(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const response = await api.createMockExam({
        title,
        banca: banca || undefined,
        questionCount: Number(questionCount),
        durationMinutes: Number(durationMinutes)
      });
      setActiveExam(response.item);
      setAnswers({});
      setElapsedSeconds(0);
      setResult(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nao foi possivel iniciar o simulado.');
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
        <div className="flex items-center justify-between">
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
              <CardDescription>Nota Final</CardDescription>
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
              <CardDescription>Erros</CardDescription>
              <p className="tabular-nums text-2xl font-bold text-[#B91C1C]">
                {result.wrongCount}
              </p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Tempo Decorrido</CardDescription>
              <p className="tabular-nums font-mono text-2xl font-bold text-[#111827]">
                {formatTimer(result.exam.elapsedSeconds ?? elapsedSeconds)}
              </p>
            </CardHeader>
          </Card>
        </div>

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
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-5 py-3.5 shadow-subtle">
          <div>
            <h1 className="text-base font-semibold text-[#111827]">{activeExam.title}</h1>
            <p className="tabular-nums text-xs text-[#4B5563]">
              {answeredCount} de {activeExam.questions.length} respondidas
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

        <div className="space-y-4">
          {activeExam.questions.map((question, idx) => (
            <Card key={question.id}>
              <CardHeader className="border-b border-[#E2E8F0] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#A6193C]">
                    Questão {idx + 1}
                  </span>
                  <Badge variant="default">{question.banca}</Badge>
                  <Badge variant="neutral">{question.disciplina}</Badge>
                  <span className="text-xs text-[#4B5563]">{question.assunto}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-4">
                <p className="max-w-3xl text-[15px] leading-relaxed text-[#111827]">
                  {question.enunciado}
                </p>
                <div className="max-w-3xl space-y-2">
                  {OPTIONS.map((letter) => {
                    const text =
                      question[
                        `alternativa_${letter.toLowerCase()}` as keyof typeof question
                      ] as string;
                    const selected = answers[question.id] === letter;
                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [question.id]: letter }))
                        }
                        className={cn(
                          'flex w-full items-start gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors',
                          selected
                            ? 'border-[#A6193C] bg-[#F9EBEE] text-[#111827]'
                            : 'border-[#E2E8F0] bg-white hover:bg-[#F8F9FA]'
                        )}
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-semibold',
                            selected
                              ? 'border-[#A6193C] bg-[#A6193C] text-white'
                              : 'border-[#E2E8F0] bg-[#F8F9FA] text-[#4B5563]'
                          )}
                        >
                          {letter}
                        </span>
                        <span className="leading-relaxed">{text}</span>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Simulados FGV</h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Treine gestão de tempo, resolução sob pressão e acompanhe sua evolução de notas.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gerar Novo Simulado</CardTitle>
          <CardDescription>
            Configure a quantidade de questões e o cronômetro da prova.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleStartExam} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título do simulado"
              className="lg:col-span-2"
            />
            <Select value={banca} onChange={(e) => setBanca(e.target.value)}>
              <option value="">Todas as bancas</option>
              <option value="FGV">Somente FGV</option>
              <option value="Cesgranrio">Somente Cesgranrio</option>
            </Select>
            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                max={120}
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                title="Número de questões"
              />
              <Input
                type="number"
                min={5}
                max={300}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                title="Duração (min)"
              />
            </div>
            <Button type="submit">
              <Play className="h-4 w-4" />
              Iniciar Simulado
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingState label="Carregando histórico de simulados..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadExams()} />
      ) : exams.length === 0 ? (
        <EmptyState
          title="Nenhum simulado realizado ainda"
          description="Gere seu primeiro simulado diagnóstico acima para medir seu nível atual."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Histórico de Simulados</CardTitle>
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
                  </p>
                </div>
                <div className="flex items-center gap-2">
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
    </div>
  );
}
