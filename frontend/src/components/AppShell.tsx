import {
  BarChart3,
  BookOpen,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  FileSpreadsheet,
  Layers,
  LogOut,
  Menu,
  UserCircle2,
  X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api, clearAuthSession, getStoredUser } from '@/services/api';
import type { UserProfile } from '@/types';
import { cn } from './ui/utils';

const NAV_GROUPS = [
  {
    label: 'Estudo & Prática',
    items: [
      { to: '/app/dashboard', label: 'Dashboard Analítico', icon: BarChart3 },
      { to: '/app/questoes', label: 'Banco de Questões', icon: BookOpen },
      { to: '/app/simulados', label: 'Simulados FGV', icon: ClipboardCheck }
    ]
  },
  {
    label: 'Planejamento',
    items: [
      { to: '/app/cronograma', label: 'Cronograma Semanal', icon: CalendarClock },
      { to: '/app/disciplinas', label: 'Disciplinas & Pesos', icon: Layers },
      { to: '/app/importar', label: 'Importar Planilha', icon: FileSpreadsheet }
    ]
  },
  {
    label: 'Conta',
    items: [{ to: '/app/perfil', label: 'Meu Perfil & Metas', icon: UserCircle2 }]
  }
];

const ROUTE_TITLES: Record<string, string> = {
  '/app/dashboard': 'Dashboard Analítico',
  '/app/questoes': 'Banco de Questões',
  '/app/simulados': 'Simulados FGV',
  '/app/cronograma': 'Cronograma Semanal',
  '/app/disciplinas': 'Disciplinas & Pesos',
  '/app/importar': 'Importação de Planilha',
  '/app/perfil': 'Meu Perfil & Metas'
};

function computeDaysUntil(isoDate: string | null): number | null {
  if (!isoDate) return null;
  const target = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const diffMs = target.getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const storedUser = getStoredUser();

  useEffect(() => {
    let active = true;
    api
      .getProfile()
      .then((res) => {
        if (active) setProfile(res.profile);
      })
      .catch(() => {
        // Silencioso no shell caso offline
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  function handleLogout() {
    clearAuthSession();
    setProfile(null);
    setMobileOpen(false);
    navigate('/login', { replace: true });
  }

  const displayName = profile?.name ?? storedUser?.name ?? 'Candidato BNB TI';
  const displayRole = profile?.targetRole ?? 'Especialista Técnico — Analista de Sistemas';
  const daysLeft = computeDaysUntil(profile?.examDate ?? null);
  const currentPageTitle = ROUTE_TITLES[location.pathname] ?? 'SimulaBNB';

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 lg:hidden">
        <Link to="/app/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-[#A6193C] text-[11px] font-bold tracking-wider text-white">
            BNB
          </span>
          <span className="text-sm font-semibold tracking-tight">{currentPageTitle}</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-md p-1.5 text-[#4B5563] hover:bg-[#F8F9FA]"
          aria-label="Abrir menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      <div className="flex min-h-screen">
        {/* Institutional Left Sidebar */}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 flex w-[256px] shrink-0 flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-150 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {/* Brand Header */}
          <div className="relative flex h-16 items-center gap-3 border-b border-[#E2E8F0] px-5">
            <span className="absolute inset-x-0 top-0 h-[3px] bg-[#A6193C]" />
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#A6193C] text-xs font-bold tracking-wider text-white">
              BNB
            </div>
            <div className="min-w-0 leading-tight">
              <p className="text-[15px] font-bold tracking-tight text-[#111827]">SimulaBNB</p>
              <p className="truncate text-[11px] font-medium text-[#4B5563]">
                Analista de Sistemas · FGV
              </p>
            </div>
          </div>

          {/* Grouped Navigation */}
          <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Navegação principal">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-[#4B5563]/80">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'group relative flex items-center gap-2.5 rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors duration-150',
                            isActive
                              ? 'bg-[#F9EBEE] text-[#A6193C]'
                              : 'text-[#4B5563] hover:bg-[#F8F9FA] hover:text-[#111827]'
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#A6193C]" />
                            )}
                            <Icon
                              className={cn(
                                'h-4 w-4 shrink-0',
                                isActive ? 'text-[#A6193C]' : 'text-[#4B5563] group-hover:text-[#111827]'
                              )}
                            />
                            <span className="truncate">{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Profile Card Footer */}
          <div className="border-t border-[#E2E8F0] p-3">
            <Link
              to="/app/perfil"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-md border border-[#E2E8F0] bg-[#F8F9FA] p-2.5 transition-colors hover:border-[#A6193C]/40 hover:bg-[#F9EBEE]/40"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#A6193C] text-xs font-semibold text-white">
                {getInitials(displayName)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#111827]">{displayName}</p>
                <p className="truncate text-[11px] text-[#4B5563]">{displayRole}</p>
              </div>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#4B5563]" />
            </Link>

            <div className="mt-2.5 flex items-center justify-between px-1 text-xs text-[#4B5563]">
              <Link to="/" className="hover:text-[#A6193C]">
                Início
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 font-medium text-[#4B5563] hover:text-[#B91C1C]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sair
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Backdrop */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-30 bg-[#111827]/30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Right Workspace Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Desktop Top Utility Bar */}
          <header className="sticky top-0 z-20 hidden h-14 items-center justify-between border-b border-[#E2E8F0] bg-white px-8 lg:flex">
            <div className="flex items-center gap-2 text-xs text-[#4B5563]">
              <span className="font-medium text-[#111827]">SimulaBNB</span>
              <span>/</span>
              <span className="font-medium text-[#A6193C]">{currentPageTitle}</span>
            </div>

            <div className="flex items-center gap-4">
              {daysLeft !== null ? (
                <Link
                  to="/app/perfil"
                  className="inline-flex items-center gap-1.5 rounded border border-[#E87722]/30 bg-[#FFF5ED] px-2.5 py-1 text-xs font-medium text-[#B45309] transition-colors hover:border-[#E87722]"
                >
                  <CalendarDays className="h-3.5 w-3.5 text-[#E87722]" />
                  <span className="tabular-nums font-semibold">{daysLeft} dias</span> até a prova
                </Link>
              ) : (
                <Link
                  to="/app/perfil"
                  className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#F8F9FA] px-2.5 py-1 text-xs text-[#4B5563] hover:border-[#A6193C]/40 hover:text-[#A6193C]"
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  Definir data da prova
                </Link>
              )}

              {profile && (
                <span className="tabular-nums text-xs text-[#4B5563]">
                  Meta de acerto:{' '}
                  <strong className="font-semibold text-[#111827]">
                    {profile.targetAccuracy}%
                  </strong>
                </span>
              )}
            </div>
          </header>

          {/* Page Container */}
          <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
