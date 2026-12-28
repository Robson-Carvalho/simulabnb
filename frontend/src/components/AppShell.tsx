import {
  BarChart3,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  FileSpreadsheet,
  Layers,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { clearAuthSession, getStoredUser } from '@/services/api';
import { cn } from './ui/utils';

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard Analítico', icon: BarChart3 },
  { to: '/app/questoes', label: 'Banco de Questões', icon: BookOpen },
  { to: '/app/simulados', label: 'Simulados FGV', icon: ClipboardCheck },
  { to: '/app/cronograma', label: 'Cronograma', icon: CalendarClock },
  { to: '/app/disciplinas', label: 'Disciplinas & Pesos', icon: Layers },
  { to: '/app/importar', label: 'Importar Planilha', icon: FileSpreadsheet }
];

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const user = getStoredUser();

  function handleLogout() {
    clearAuthSession();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 lg:hidden">
        <Link to="/app/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-[#A6193C] text-xs font-bold text-white">
            SB
          </span>
          <span className="text-sm font-semibold tracking-tight">SimulaBNB</span>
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

      <div className="mx-auto flex max-w-[1440px]">
        {/* Sidebar */}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-150 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="flex h-16 items-center gap-3 border-b border-[#E2E8F0] px-5">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[#A6193C] text-xs font-bold tracking-wider text-white">
              BNB
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-[#111827]">SimulaBNB</p>
              <p className="text-[11px] font-medium text-[#4B5563]">Concurso FGV 2027</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 p-3" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150',
                      isActive
                        ? 'bg-[#F9EBEE] text-[#A6193C]'
                        : 'text-[#4B5563] hover:bg-[#F8F9FA] hover:text-[#111827]'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-[#E2E8F0] p-4">
            <div className="mb-3 rounded-md border border-[#E2E8F0] bg-[#F8F9FA] p-3">
              <p className="text-xs font-medium text-[#111827]">
                {user?.name ?? 'Candidato BNB'}
              </p>
              <p className="truncate text-[11px] text-[#4B5563]">
                {user?.email ?? 'Modo de estudo local'}
              </p>
            </div>
            <div className="flex items-center justify-between text-xs text-[#4B5563]">
              <Link to="/" className="hover:text-[#A6193C]">
                Página inicial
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

        {/* Backdrop mobile */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-30 bg-[#111827]/25 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
