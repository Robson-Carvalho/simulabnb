import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from '@/components/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { DisciplinesPage } from '@/pages/DisciplinesPage';
import { ImportQuestionsPage } from '@/pages/ImportQuestionsPage';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { MockExamsPage } from '@/pages/MockExamsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { QuestionsPage } from '@/pages/QuestionsPage';
import { SchedulePage } from '@/pages/SchedulePage';
import { getStoredToken } from '@/services/api';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const token = getStoredToken();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="questoes" element={<QuestionsPage />} />
          <Route path="importar" element={<ImportQuestionsPage />} />
          <Route path="disciplinas" element={<DisciplinesPage />} />
          <Route path="cronograma" element={<SchedulePage />} />
          <Route path="simulados" element={<MockExamsPage />} />
          <Route path="perfil" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
