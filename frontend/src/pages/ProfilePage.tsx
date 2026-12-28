import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  KeyRound,
  RotateCcw,
  Save,
  Target,
  Trash2,
  User
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ErrorState, LoadingState } from '@/components/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { api, ApiError, updateStoredUser } from '@/services/api';
import type { UserProfile } from '@/types';

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function getDaysUntil(isoDate: string | null): number | null {
  if (!isoDate) return null;
  const target = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.max(0, Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
}

export function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Profile form state
  const [name, setName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [examDate, setExamDate] = useState('');
  const [dailyHoursGoal, setDailyHoursGoal] = useState('3');
  const [weeklyQuestionsGoal, setWeeklyQuestionsGoal] = useState('150');
  const [targetAccuracy, setTargetAccuracy] = useState('80');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Danger zone state
  const [confirmAction, setConfirmAction] = useState<'history' | 'all' | null>(null);
  const [cleaning, setCleaning] = useState(false);
  const [cleanFeedback, setCleanFeedback] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { profile: data } = await api.getProfile();
      setProfile(data);
      setName(data.name);
      setTargetRole(data.targetRole);
      setExamDate(data.examDate ?? '');
      setDailyHoursGoal(String(data.dailyHoursGoal));
      setWeeklyQuestionsGoal(String(data.weeklyQuestionsGoal));
      setTargetAccuracy(String(data.targetAccuracy));
      setBio(data.bio);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nao foi possivel carregar seu perfil.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const { profile: updated } = await api.updateProfile({
        name,
        targetRole,
        examDate: examDate.trim() || null,
        dailyHoursGoal: Number(dailyHoursGoal),
        weeklyQuestionsGoal: Number(weeklyQuestionsGoal),
        targetAccuracy: Number(targetAccuracy),
        bio
      });
      setProfile(updated);
      updateStoredUser({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role
      });
      setSaveMessage('Perfil e metas salvos com sucesso.');
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'Erro ao atualizar perfil.');
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(event: FormEvent) {
    event.preventDefault();
    setPwdFeedback(null);

    if (newPassword !== confirmPassword) {
      setPwdFeedback({ type: 'err', text: 'A confirmação da nova senha não confere.' });
      return;
    }

    setChangingPwd(true);
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwdFeedback({ type: 'ok', text: res.message });
    } catch (err) {
      setPwdFeedback({
        type: 'err',
        text: err instanceof ApiError ? err.message : 'Erro ao alterar senha.'
      });
    } finally {
      setChangingPwd(false);
    }
  }

  async function handleConfirmCleanup() {
    if (!confirmAction) return;
    setCleaning(true);
    setCleanFeedback(null);
    try {
      if (confirmAction === 'history') {
        const res = await api.clearStudyHistory();
        setCleanFeedback(
          `Histórico zerado: ${res.deletedAnswers} resposta(s) e ${res.deletedMockExams} simulado(s) removidos.`
        );
      } else {
        const res = await api.resetAllStudyData();
        setCleanFeedback(
          `Histórico e cronograma zerados: ${res.deletedAnswers} resposta(s), ${res.deletedMockExams} simulado(s) e ${res.deletedSchedules} bloco(s) removidos. O Banco de Questões foi preservado.`
        );
      }
      setConfirmAction(null);
      await loadProfile();
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'Erro ao limpar dados.');
    } finally {
      setCleaning(false);
    }
  }

  if (loading) return <LoadingState label="Carregando seu perfil..." />;
  if (error || !profile) {
    return (
      <ErrorState
        message={error ?? 'Perfil indisponível.'}
        onRetry={() => void loadProfile()}
      />
    );
  }

  const daysLeft = getDaysUntil(examDate || null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Meu Perfil & Metas</h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Configure seus dados de candidato, metas de estudo e controle o seu histórico real.
        </p>
      </div>

      {/* Identity Overview Banner */}
      <Card className="overflow-hidden">
        <div className="h-1.5 w-full bg-[#A6193C]" />
        <CardContent className="flex flex-col justify-between gap-6 pt-5 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#A6193C] text-lg font-bold text-white">
              {getInitials(profile.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#111827]">{profile.name}</h2>
                <Badge variant="default">Candidato BNB</Badge>
              </div>
              <p className="text-sm text-[#4B5563]">{profile.email}</p>
              <p className="mt-0.5 text-xs font-medium text-[#111827]">{profile.targetRole}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3.5 py-2.5">
              <p className="text-[11px] text-[#4B5563]">Respondidas</p>
              <p className="tabular-nums text-lg font-bold text-[#111827]">
                {profile.stats.totalAnswered}
              </p>
            </div>
            <div className="rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3.5 py-2.5">
              <p className="text-[11px] text-[#4B5563]">Simulados</p>
              <p className="tabular-nums text-lg font-bold text-[#111827]">
                {profile.stats.completedMockExams}
              </p>
            </div>
            <div className="rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3.5 py-2.5">
              <p className="text-[11px] text-[#4B5563]">No Banco</p>
              <p className="tabular-nums text-lg font-bold text-[#111827]">
                {profile.stats.totalQuestionsBank}
              </p>
            </div>
            <div className="rounded-md border border-[#E2E8F0] bg-[#F8F9FA] px-3.5 py-2.5">
              <p className="text-[11px] text-[#4B5563]">Contagem Prova</p>
              <p className="tabular-nums text-lg font-bold text-[#E87722]">
                {daysLeft !== null ? `${daysLeft}d` : '—'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Forms Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Candidate Info + Study Goals */}
        <form onSubmit={handleSaveProfile} className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#A6193C]" />
                Dados do Candidato
              </CardTitle>
              <CardDescription>Informações exibidas no seu painel e cronograma.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#111827]">
                    Nome completo
                  </label>
                  <Input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#111827]">
                    Cargo / Concurso Alvo
                  </label>
                  <Input
                    required
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="Ex: Analista Bancário — BNB FGV 2027"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#111827]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#4B5563]" />
                    Data prevista da prova
                  </label>
                  <Input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#111827]">E-mail</label>
                  <Input value={profile.email} disabled className="bg-[#F8F9FA]" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#111827]">
                  Foco atual / Anotação pessoal
                </label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Ex: Priorizar Conhecimentos Bancários (FNE/SFN) e Interpretação FGV nas manhãs."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#E87722]" />
                Metas de Estudo e Desempenho
              </CardTitle>
              <CardDescription>
                A meta de acerto define a linha de referência e os pontos fracos no Dashboard
                Analítico.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#111827]">
                    Meta diária (horas)
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="16"
                    required
                    value={dailyHoursGoal}
                    onChange={(e) => setDailyHoursGoal(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#111827]">
                    Questões por semana
                  </label>
                  <Input
                    type="number"
                    min="10"
                    max="2000"
                    required
                    value={weeklyQuestionsGoal}
                    onChange={(e) => setWeeklyQuestionsGoal(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#111827]">
                    Meta de acerto (%)
                  </label>
                  <Input
                    type="number"
                    min="50"
                    max="100"
                    required
                    value={targetAccuracy}
                    onChange={(e) => setTargetAccuracy(e.target.value)}
                  />
                </div>
              </div>

              {saveMessage && (
                <div className="flex items-center gap-2 rounded-md border border-[#15803D]/30 bg-[#F0FDF4] px-3.5 py-2.5 text-xs font-medium text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {saveMessage}
                </div>
              )}

              {saveError && (
                <div className="rounded-md border border-[#B91C1C]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]">
                  {saveError}
                </div>
              )}

              <div className="flex justify-end">
                <Button type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? 'Salvando...' : 'Salvar Perfil e Metas'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>

        {/* Right Column: Security + Data Reset */}
        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#4B5563]" />
                Alterar Senha
              </CardTitle>
              <CardDescription>Mantenha sua conta protegida com senha forte.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Senha atual</label>
                  <Input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Nova senha</label>
                  <Input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Confirmar nova senha</label>
                  <Input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                {pwdFeedback && (
                  <p
                    className={
                      pwdFeedback.type === 'ok'
                        ? 'text-xs font-medium text-[#15803D]'
                        : 'text-xs font-medium text-[#B91C1C]'
                    }
                  >
                    {pwdFeedback.text}
                  </p>
                )}

                <Button type="submit" variant="outline" className="w-full" disabled={changingPwd}>
                  {changingPwd ? 'Atualizando...' : 'Atualizar Senha'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-[#B91C1C]/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#B91C1C]">
                <AlertTriangle className="h-4 w-4" />
                Limpeza de Dados e Histórico
              </CardTitle>
              <CardDescription>
                Remova dados de teste ou reinicie suas estatísticas para começar 100% do zero.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {cleanFeedback && (
                <div className="rounded-md border border-[#15803D]/30 bg-[#F0FDF4] p-3 text-xs text-[#15803D]">
                  {cleanFeedback}
                </div>
              )}

              {confirmAction ? (
                <div className="space-y-3 rounded-md border border-[#B91C1C]/30 bg-[#FEF2F2] p-3.5">
                  <p className="text-xs font-semibold text-[#B91C1C]">
                    {confirmAction === 'history'
                      ? 'Confirmar exclusão de todo o histórico de respostas e simulados?'
                      : 'Confirmar exclusão do histórico (respostas e simulados) e dos blocos do cronograma?'}
                  </p>
                  <p className="text-xs text-[#4B5563]">
                    Esta ação não pode ser desfeita. O Banco de Questões, as disciplinas e o seu
                    perfil permanecem intactos.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirmAction(null)}
                      disabled={cleaning}
                    >
                      Cancelar
                    </Button>
                    <Button
                      size="sm"
                      className="bg-[#B91C1C] hover:bg-[#991B1B]"
                      onClick={() => void handleConfirmCleanup()}
                      disabled={cleaning}
                    >
                      {cleaning ? 'Limpando...' : 'Confirmar Exclusão'}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start border-[#E2E8F0] text-xs"
                    onClick={() => setConfirmAction('history')}
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#B45309]" />
                    Zerar histórico de respostas e simulados
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start border-[#B91C1C]/30 text-xs text-[#B91C1C] hover:bg-[#FEF2F2]"
                    onClick={() => setConfirmAction('all')}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Zerar histórico e cronograma (mantém questões)
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
