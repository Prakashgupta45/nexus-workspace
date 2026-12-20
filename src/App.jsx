import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './components/layout/AppLayout';
import { AccessGuard } from './components/layout/AccessGuard';
import { HomePage } from './pages/HomePage';
import { CallPrepPage } from './pages/CallPrepPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ClientsPage } from './pages/ClientsPage';
import { FinancePage } from './pages/FinancePage';
import { HiringPage } from './pages/HiringPage';
import { SalesPage } from './pages/SalesPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="call-prep" element={<CallPrepPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route
              path="finance"
              element={
                <AccessGuard appKey="Finance" label="Finance">
                  <FinancePage />
                </AccessGuard>
              }
            />
            <Route
              path="hiring"
              element={
                <AccessGuard appKey="Hiring" label="Hiring">
                  <HiringPage />
                </AccessGuard>
              }
            />
            <Route
              path="sales"
              element={
                <AccessGuard appKey="Sales" label="Sales">
                  <SalesPage />
                </AccessGuard>
              }
            />
            <Route path="design-system" element={<DesignSystemPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
