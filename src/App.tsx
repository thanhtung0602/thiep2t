import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WeddingProvider } from './context/WeddingContext';
import { ErrorBoundary } from './components/ErrorBoundary';

// Route-level code splitting so each page downloads only what it needs
const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const CreateEditorPage = lazy(() =>
  import('./pages/CreateEditorPage').then((m) => ({ default: m.CreateEditorPage }))
);
const PublicInvitationPage = lazy(() =>
  import('./pages/PublicInvitationPage').then((m) => ({ default: m.PublicInvitationPage }))
);
const FacebookInvitePage = lazy(() =>
  import('./pages/FacebookInvitePage').then((m) => ({ default: m.FacebookInvitePage }))
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return null;
};

const PageLoadingFallback: React.FC = () => (
  <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-white px-4 text-center">
    <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C5A059] border-t-transparent" />
    <p className="mt-3 text-xs font-medium text-[#756A61]">Đang tải Thiệp 2T...</p>
  </div>
);

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WeddingProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Suspense fallback={<PageLoadingFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/create" element={<CreateEditorPage />} />
                <Route path="/thu-moi-facebook" element={<FacebookInvitePage />} />
                <Route path="/cuoi/:slug" element={<PublicInvitationPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </WeddingProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
