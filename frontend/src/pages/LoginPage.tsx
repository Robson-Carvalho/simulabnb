import { ArrowLeft, Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api, ApiError, setAuthSession } from '@/services/api';

export function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('estudante@simulabnb.com.br');
  const [password, setPassword] = useState('SimulaBNB@2027');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(name, email, password);
      setAuthSession(response.token, response.user);
      navigate('/app/dashboard');
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Nao foi possivel autenticar. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#A6193C]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para a página inicial
        </Link>

        <Card>
          <CardHeader>
            <div className="mb-2 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded bg-[#A6193C] text-xs font-bold text-white">
                BNB
              </span>
              <span className="text-sm font-semibold text-[#111827]">SimulaBNB</span>
            </div>
            <CardTitle>
              {mode === 'login' ? 'Acessar sua conta' : 'Criar conta de estudos'}
            </CardTitle>
            <CardDescription>
              {mode === 'login'
                ? 'Entre para sincronizar questões, simulados e histórico analítico.'
                : 'Cadastre-se para acompanhar seu desempenho no concurso BNB (FGV 2027).'}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#111827]">
                    Nome completo
                  </label>
                  <Input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#111827]">E-mail</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@exemplo.com"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#111827]">Senha</label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                />
              </div>

              {error && (
                <div className="rounded-md border border-[#B91C1C]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'login' ? 'Entrar na Plataforma' : 'Criar Conta'}
              </Button>
            </form>

            <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#4B5563]">
              <button
                type="button"
                className="font-medium text-[#A6193C] hover:underline"
                onClick={() => {
                  setMode((prev) => (prev === 'login' ? 'register' : 'login'));
                  setError(null);
                }}
              >
                {mode === 'login' ? 'Ainda não tem conta? Cadastre-se' : 'Já tem conta? Fazer login'}
              </button>
              <Link to="/app/dashboard" className="hover:text-[#111827]">
                Ir direto ao painel
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
