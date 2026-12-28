import { t } from './i18n';
import { useLanguage } from './i18n';
import { lazy, Suspense } from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthPage } from './auth/AuthPage';
import { readPendingInvite } from './auth/pendingInvite';
import { InvitePage } from './businesses/InvitePage';
import { ForgotPasswordPage } from './auth/ForgotPasswordPage';
import { ResetPasswordPage } from './auth/ResetPasswordPage';
import { ConfirmEmailChangePage, VerifyEmailPage } from './auth/VerifyEmailPage';
import { SettingsPage } from './account/SettingsPage';
import { useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { BusinessProvider } from './businesses/BusinessContext';
import { runtimeConfig } from './config/runtime';
import { WeeklyDemo } from './exceptions/WeeklyDemo';
import { LandingPage } from './landing/LandingPage';
import { HelpPage } from './legal/HelpPage';
import { PrivacyPage } from './legal/PrivacyPage';
import { TermsPage } from './legal/TermsPage';
import { AppShell } from './layout/AppShell';
import { DemoBanner } from './layout/DemoBanner';
import { DEFAULT_APP_PATH } from './navigation/routes';
import { ChannelsPage } from './pages/ChannelsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ImportsPage } from './pages/ImportsPage';
import { InventoryPage } from './pages/InventoryPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReportsPage } from './pages/ReportsPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { StatePanel } from './ui/StatePanel';

const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then(({ AnalyticsPage: Page }) => ({ default: Page })),
);

export default function App() {
  useLanguage();
  const Router = runtimeConfig.routerMode === 'hash' ? HashRouter : BrowserRouter;

  return (
    <Router>
      <DemoBanner />
      <Routes>
        <Route path="/" element={runtimeConfig.isDemo ? <WeeklyDemo /> : <LandingPage />} />
        {runtimeConfig.isDemo && <Route path="/overview" element={<LandingPage />} />}
        {runtimeConfig.isDemo && <Route path="/exceptions" element={<WeeklyDemo />} />}
        <Route path="/auth" element={<AuthRoute />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/confirm-email-change" element={<ConfirmEmailChangePage />} />
        <Route path="/invite" element={<InvitePage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route
          element={
            <ProtectedRoute fallback={<Navigate to="/auth" replace />}>
              <BusinessProvider>
                <AppShell />
              </BusinessProvider>
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DashboardPage />} />
          <Route
            path="analytics"
            element={
              <Suspense
                fallback={
                  <StatePanel
                    tone="loading"
                    minHeight="lg"
                    message={t('Loading analytics workspace...')}
                  />
                }
              >
                <AnalyticsPage />
              </Suspense>
            }
          />
          <Route path="channels" element={<ChannelsPage />} />
          <Route path="imports" element={<ImportsPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="reports/weekly" element={<ReportsPage />} />
          <Route path="workspace" element={<WorkspacePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

function AuthRoute() {
  const { status } = useAuth();

  if (runtimeConfig.isStaticPreview) {
    return <Navigate to="/" replace />;
  }

  if (status === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <StatePanel
          tone="loading"
          minHeight="sm"
          className="w-full max-w-sm bg-white shadow-sm"
          message={t('Loading session...')}
        />
      </main>
    );
  }

  if (status === 'authenticated') {
    return <Navigate to={readPendingInvite() ? '/invite' : DEFAULT_APP_PATH} replace />;
  }

  return <AuthPage />;
}
