import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WeddingProvider } from './context/WeddingContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { musicPlayer } from './utils/musicPlayer';
import { usePageSeo } from './utils/seo';

// Retry lazy-loaded route chunks cleanly AT MOST ONCE per 60s if a new deploy just replaced chunk hashes
function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch (err) {
      let shouldReload = false;
      try {
        const key = 'thiep2t_chunk_reload_ts';
        const last = Number(sessionStorage.getItem(key) || '0');
        if (Date.now() - last >= 60000) {
          sessionStorage.setItem(key, String(Date.now()));
          shouldReload = true;
        }
      } catch {
        shouldReload = false;
      }
      if (shouldReload) {
        const url = new URL(window.location.href);
        url.searchParams.set('_v', String(Date.now()));
        window.location.replace(url.toString());
        return await new Promise<{ default: T }>(() => {});
      }
      throw err;
    }
  });
}

// Route-level code splitting so each page downloads only what it needs
const LandingPage = lazyWithRetry(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const AuthPage = lazyWithRetry(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const DashboardPage = lazyWithRetry(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const CreateEditorPage = lazyWithRetry(() =>
  import('./pages/CreateEditorPage').then((m) => ({ default: m.CreateEditorPage }))
);
const PublicInvitationPage = lazyWithRetry(() =>
  import('./pages/PublicInvitationPage').then((m) => ({ default: m.PublicInvitationPage }))
);
const FacebookInvitePage = lazyWithRetry(() =>
  import('./pages/FacebookInvitePage').then((m) => ({ default: m.FacebookInvitePage }))
);
const AboutPage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.AboutPage }))
);
const PrivacyPolicyPage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const ComplaintPolicyPage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.ComplaintPolicyPage }))
);
const PricingPolicyPage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.PricingPolicyPage }))
);
const PaymentPolicyPage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.PaymentPolicyPage }))
);
const ServiceLimitationsPage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.ServiceLimitationsPage }))
);
const RefundPolicyPage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.RefundPolicyPage }))
);
const TermsOfServicePage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.TermsOfServicePage }))
);
const ContactPage = lazyWithRetry(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.ContactPage }))
);

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // Always stop any active wedding card / template preview music on route navigation
    musicPlayer.stop();
    let timerId: number | null = null;
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const tryScrollHash = (attempt = 0) => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (attempt < 8) {
          timerId = window.setTimeout(() => tryScrollHash(attempt + 1), 100);
        }
      };
      tryScrollHash();
      return () => {
        if (timerId !== null) window.clearTimeout(timerId);
      };
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    return undefined;
  }, [pathname, hash]);

  useEffect(() => {
    const stopOnExit = () => musicPlayer.stop();
    window.addEventListener('pagehide', stopOnExit);
    return () => window.removeEventListener('pagehide', stopOnExit);
  }, []);

  return null;
};

const PageLoadingFallback: React.FC = () => (
  <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-white px-4 text-center">
    <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C5A059] border-t-transparent" />
    <p className="mt-3 text-xs font-medium text-[#756A61]">Đang tải Thiệp 2T...</p>
  </div>
);

const NotFoundPage: React.FC = () => {
  usePageSeo({
    title: '404 — Không Tìm Thấy Trang — Thiệp 2T',
    description: 'Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi trên Thiệp 2T.',
    noindex: true,
  });
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#FAF8F5] px-4 py-12 text-center">
    <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#A8833D]">Lỗi 404 • Thiệp 2T</p>
    <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1F1F1F] sm:text-4xl">
      Không Tìm Thấy Trang Này
    </h1>
    <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#6B645C]">
      Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi. Bạn có thể quay về trang chủ hoặc mở Studio tạo thiệp cưới ngay nhé.
    </p>
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-full border border-[#E6DDD3] bg-white px-5 py-2.5 text-sm font-semibold text-[#1F1F1F] transition hover:border-[#C5A059]"
      >
        Về Trang Chủ
      </Link>
      <Link
        to="/create"
        className="inline-flex items-center justify-center rounded-full bg-[#1F1F1F] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#333333]"
      >
        Mở Studio Tạo Thiệp
      </Link>
    </div>
  </main>
  );
};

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
                <Route path="/gioi-thieu" element={<AboutPage />} />
                <Route path="/chinh-sach-bao-mat" element={<PrivacyPolicyPage />} />
                <Route path="/giai-quyet-khieu-nai" element={<ComplaintPolicyPage />} />
                <Route path="/chinh-sach-gia" element={<PricingPolicyPage />} />
                <Route path="/chinh-sach-thanh-toan" element={<PaymentPolicyPage />} />
                <Route path="/dieu-kien-han-che-dich-vu" element={<ServiceLimitationsPage />} />
                <Route path="/chinh-sach-hoan-tien" element={<RefundPolicyPage />} />
                <Route path="/dieu-khoan-su-dung" element={<TermsOfServicePage />} />
                <Route path="/lien-he" element={<ContactPage />} />
                <Route path="/about" element={<Navigate to="/gioi-thieu" replace />} />
                <Route path="/privacy-policy" element={<Navigate to="/chinh-sach-bao-mat" replace />} />
                <Route path="/privacy" element={<Navigate to="/chinh-sach-bao-mat" replace />} />
                <Route path="/bao-mat-thong-tin" element={<Navigate to="/chinh-sach-bao-mat" replace />} />
                <Route path="/khieu-nai" element={<Navigate to="/giai-quyet-khieu-nai" replace />} />
                <Route path="/phan-anh-khieu-nai" element={<Navigate to="/giai-quyet-khieu-nai" replace />} />
                <Route path="/chinh-sach-khieu-nai" element={<Navigate to="/giai-quyet-khieu-nai" replace />} />
                <Route path="/bang-gia-dich-vu" element={<Navigate to="/chinh-sach-gia" replace />} />
                <Route path="/pricing-policy" element={<Navigate to="/chinh-sach-gia" replace />} />
                <Route path="/quy-dinh-thanh-toan" element={<Navigate to="/chinh-sach-thanh-toan" replace />} />
                <Route path="/payment-policy" element={<Navigate to="/chinh-sach-thanh-toan" replace />} />
                <Route path="/thanh-toan" element={<Navigate to="/chinh-sach-thanh-toan" replace />} />
                <Route path="/han-che-dich-vu" element={<Navigate to="/dieu-kien-han-che-dich-vu" replace />} />
                <Route path="/dieu-kien-cung-cap-dich-vu" element={<Navigate to="/dieu-kien-han-che-dich-vu" replace />} />
                <Route path="/cung-cap-dich-vu-va-hoan-tien" element={<Navigate to="/chinh-sach-hoan-tien" replace />} />
                <Route path="/refund-policy" element={<Navigate to="/chinh-sach-hoan-tien" replace />} />
                <Route path="/hoan-tien" element={<Navigate to="/chinh-sach-hoan-tien" replace />} />
                <Route path="/huy-dich-vu" element={<Navigate to="/chinh-sach-hoan-tien" replace />} />
                <Route path="/terms" element={<Navigate to="/dieu-khoan-su-dung" replace />} />
                <Route path="/contact" element={<Navigate to="/lien-he" replace />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </WeddingProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
