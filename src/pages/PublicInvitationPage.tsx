import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Crown, Lock, RefreshCw, Wand2, X } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { WeddingCardView } from '../components/WeddingCardView';
import { normalizeCardData, useWedding } from '../context/WeddingContext';
import { DEFAULT_WEDDING_CARD } from '../data/sampleData';
import { ALL_SEED_CARDS, FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { apiClient, ApiError } from '../services/apiClient';
import { WeddingCardData } from '../types/wedding';
import { resolveBespokeTemplateId } from '../utils/bespokeTemplates';
import { reconcileCardData } from '../utils/cardDataIntegrity';
import { applyPageSeo } from '../utils/seo';
import { buildInvitationPreviewMeta } from '../utils/sharePreview';
import { musicPlayer } from '../utils/musicPlayer';

export const PublicInvitationPage: React.FC = () => {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const tierParam = searchParams.get('tier');
  const isCatalogPreviewMode =
    searchParams.get('mau') === '1' || searchParams.get('preview') === 'template';
  const rawGuestParam =
    searchParams.get('khach') ||
    searchParams.get('nhom') ||
    searchParams.get('group') ||
    searchParams.get('to') ||
    searchParams.get('guest') ||
    '';
  const guestNameParam = rawGuestParam.trim().slice(0, 64);

  const { loadPublicCard, applyTemplateToDraft, syncCardFeedback } = useWedding();
  const [remoteCard, setRemoteCard] = useState<WeddingCardData | undefined>(undefined);
  const [loading, setLoading] = useState(Boolean(slug));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [barCollapsed, setBarCollapsed] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [unlockingPin, setUnlockingPin] = useState(false);

  useEffect(() => {
    setBarCollapsed(false);
    setPinInput('');
    setPinError(null);
  }, [slug]);

  // Always stop music cleanly when exiting public card or template sample preview
  useEffect(() => {
    return () => {
      musicPlayer.stop();
    };
  }, []);

  const builtInCatalogCard = useMemo(() => {
    if (!slug) return undefined;
    return ALL_SEED_CARDS[slug];
  }, [slug]);

  const [legacyCatalogCard, setLegacyCatalogCard] = useState<WeddingCardData | undefined>(undefined);

  useEffect(() => {
    setLegacyCatalogCard(undefined);
    if (!slug || !isCatalogPreviewMode || builtInCatalogCard) return;
    let active = true;
    void import('../data/legacySeedCards')
      .then((mod) => {
        if (active) {
          setLegacyCatalogCard(mod.getLegacySeedCard(slug));
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [slug, isCatalogPreviewMode, builtInCatalogCard]);

  const effectiveCatalogCard = builtInCatalogCard || legacyCatalogCard;

  useEffect(() => {
    // Always reset stale remoteCard & error when navigating between slugs
    setRemoteCard(undefined);
    setLoadError(null);
    if (!slug) {
      setLoading(false);
      return;
    }
    // In official catalog preview mode (?mau=1), render built-in preset directly so DB can never spoof demo templates
    if (isCatalogPreviewMode && builtInCatalogCard) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    loadPublicCard(slug, { throwOnError: true })
      .then((card) => {
        if (active) {
          setRemoteCard(card);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error && err.message
              ? err.message
              : 'Không thể kết nối máy chủ để tải thiệp cưới. Vui lòng kiểm tra mạng và thử lại.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, isCatalogPreviewMode, builtInCatalogCard, loadPublicCard, reloadNonce]);

  // Wait for loading === false before evaluating fallback; NEVER fall back to unpublished local draft!
  const baseCard = loading
    ? undefined
    : (isCatalogPreviewMode && effectiveCatalogCard) ||
      remoteCard ||
      (!loadError && (!slug || slug === DEFAULT_WEDDING_CARD.slug)
        ? DEFAULT_WEDDING_CARD
        : undefined);

  const handleUnlockPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || unlockingPin) return;
    const cleanPin = pinInput.trim();
    if (!cleanPin) {
      setPinError('Vui lòng nhập mã PIN để mở thiệp.');
      return;
    }
    setUnlockingPin(true);
    setPinError(null);
    try {
      const res = await apiClient.unlockPublicCard(slug, cleanPin);
      if (res.card) {
        const normalizedUnlocked = normalizeCardData({
          ...res.card,
          locked: false,
          hasPasscode: false,
        });
        setRemoteCard(normalizedUnlocked);
        void syncCardFeedback(slug);
      }
    } catch (err) {
      setPinError(
        err instanceof ApiError
          ? err.message
          : 'Không thể xác thực mã PIN lúc này. Vui lòng thử lại.'
      );
    } finally {
      setUnlockingPin(false);
    }
  };

  const isDemoSampleSlug = !slug || slug === DEFAULT_WEDDING_CARD.slug;
  const resolvedCard: WeddingCardData | undefined = useMemo(() => {
    if (!baseCard) return undefined;
    const tiered =
      isDemoSampleSlug && tierParam === 'vip'
        ? { ...baseCard, isVip: true, hideBranding: true }
        : isDemoSampleSlug && tierParam === 'free'
          ? { ...baseCard, isVip: false, hideBranding: false }
          : baseCard;
    return reconcileCardData(tiered);
  }, [baseCard, isDemoSampleSlug, tierParam]);

  const matchedTemplate = useMemo(() => {
    if (!resolvedCard) return undefined;
    return FULL_TEMPLATE_CATALOG.find((tpl) => tpl.slug === resolvedCard.slug);
  }, [resolvedCard]);

  // ONLY show the "Sử dụng mẫu thiệp này" bar when explicitly previewing a template from the catalog (?mau=1).
  // Published invitations (opened via QR code, Zalo/Messenger link, or direct /cuoi/:slug) NEVER show it.
  const showUseTemplateBar = useMemo(() => {
    if (!isCatalogPreviewMode || (!matchedTemplate && !effectiveCatalogCard) || !resolvedCard || guestNameParam) {
      return false;
    }
    return true;
  }, [isCatalogPreviewMode, matchedTemplate, effectiveCatalogCard, resolvedCard, guestNameParam]);

  const handleUseThisTemplate = () => {
    if (matchedTemplate) {
      applyTemplateToDraft(matchedTemplate);
    }
    navigate('/create');
  };

  useEffect(() => {
    if (resolvedCard) {
      const previewMeta = buildInvitationPreviewMeta(
        resolvedCard,
        resolvedCard.isVip ? guestNameParam : undefined
      );
      const hasPasscode = Boolean(
        resolvedCard.locked ||
          resolvedCard.hasPasscode ||
          resolvedCard.customDesign?.requiresPasscode ||
          (resolvedCard.isVip && resolvedCard.customDesign?.vipPasscode?.trim())
      );
      applyPageSeo({
        title: previewMeta.title,
        description: previewMeta.description,
        canonicalPath: previewMeta.canonicalPath,
        ogImage: previewMeta.image,
        siteName: previewMeta.siteName,
        noindex: hasPasscode,
      });
    } else if (!loading) {
      applyPageSeo({
        title: 'Không tìm thấy thiệp — Thiệp 2T',
        description: 'Đường dẫn thiệp cưới này chưa được xuất bản hoặc không tồn tại trên Thiệp 2T.',
        canonicalPath: slug ? `/cuoi/${slug}` : '/',
        noindex: true,
      });
    }
  }, [resolvedCard, loading, slug, guestNameParam]);

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#FAF8F5] px-4 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C5A059] border-t-transparent" />
        <p className="mt-4 text-xs font-medium text-[#6B645C]">Đang tải thiệp cưới...</p>
      </div>
    );
  }

  if (!resolvedCard && loadError) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#FAF8F5] px-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A059]">
          Thiệp 2T
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1F1F1F]">
          Tạm Thời Không Tải Được Thiệp
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#6B645C]">{loadError}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1F1F1F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#333333]"
          >
            <RefreshCw className="h-4 w-4 text-[#C5A059]" />
            <span>Tải lại</span>
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD3] bg-white px-5 py-2.5 text-sm font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Về trang chủ</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!resolvedCard) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#FAF8F5] px-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A059]">
          Thiệp 2T
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1F1F1F]">
          Không Tìm Thấy Thiệp Cưới Này
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#6B645C]">
          Đường dẫn <code className="rounded bg-[#F3ECE7] px-2 py-0.5">/cuoi/{slug}</code> chưa được xuất bản hoặc không tồn tại.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/cuoi/hoang-nam-minh-anh"
            className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD3] bg-white px-5 py-2.5 text-sm font-semibold text-[#1F1F1F] hover:border-[#C5A059]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Xem thiệp mẫu Hoàng Nam &amp; Minh Anh</span>
          </Link>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-full bg-[#1F1F1F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#333333]"
          >
            <Wand2 className="h-4 w-4 text-[#C5A059]" />
            <span>Tạo thiệp cưới mới</span>
          </Link>
        </div>
      </div>
    );
  }

  if (resolvedCard.locked || resolvedCard.customDesign?.requiresPasscode) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#FAF8F5] px-4 py-10 text-center">
        <div className="w-full max-w-sm rounded-3xl border border-[#E5D3B3] bg-white p-7 shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF2E1] text-[#A67C2E]">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.22em] text-[#A67C2E]">
            Thiệp Mời Riêng Tư
          </p>
          <h1 className="mt-1.5 font-serif text-2xl font-semibold text-[#1F1F1F]">
            {resolvedCard.groom.shortName} &amp; {resolvedCard.bride.shortName}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#6B645C]">
            Tấm thiệp này được bảo vệ bằng mã PIN riêng tư. Vui lòng nhập mã PIN do cô dâu &amp; chú rể gửi kèm để mở thiệp.
          </p>
          <form onSubmit={handleUnlockPinSubmit} className="mt-5 space-y-3">
            <input
              type="password"
              inputMode="text"
              maxLength={16}
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Nhập mã PIN mở thiệp..."
              className="w-full rounded-xl border border-[#E2D6C5] bg-[#FAF8F5] px-4 py-3 text-center text-sm font-semibold tracking-[0.2em] text-[#1F1F1F] outline-none focus:border-[#C5A059]"
            />
            {pinError && <p className="text-xs font-medium text-rose-600">{pinError}</p>}
            <button
              type="submit"
              disabled={unlockingPin}
              className="w-full cursor-pointer rounded-full bg-[#1F1F1F] py-3 text-xs font-semibold text-white transition hover:bg-[#333] disabled:opacity-60"
            >
              {unlockingPin ? 'Đang xác thực...' : 'Mở Khóa Thiệp Mời'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      {showUseTemplateBar && resolvedCard && (
        <>
          {/* Compact Top-Left Back Pill (sits cleanly in empty margin on desktop, never covers center card!) */}
          <Link
            to="/#mau-thiep"
            aria-label="Quay lại kho mẫu thiệp"
            title="Quay lại kho mẫu"
            style={{ top: 'max(0.75rem, env(safe-area-inset-top))' }}
            className="fixed left-3 z-[75] inline-flex h-9 items-center gap-1.5 rounded-full border border-white/25 bg-[#1B1715]/78 px-3 text-[11px] font-semibold text-[#F7F1E8] shadow-[0_8px_24px_rgba(0,0,0,0.32)] backdrop-blur-md transition hover:border-[#D4AF6A]/80 hover:bg-[#1B1715]/92 active:scale-95 sm:left-5 sm:h-10 sm:px-3.5 sm:text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#E6C783]" />
            <span className="hidden xs:inline sm:inline">Kho mẫu</span>
          </Link>

          {/* Compact Top-Right Action Pill (never overlaps center card or envelope title!) */}
          {barCollapsed ? (
            <button
              type="button"
              onClick={handleUseThisTemplate}
              title={`Sử dụng mẫu "${matchedTemplate?.name || resolvedCard.templateName}"`}
              style={{ top: 'max(0.75rem, env(safe-area-inset-top))' }}
              className="btn-bridal-gold fixed right-3 z-[75] inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold shadow-[0_10px_26px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 active:scale-95 sm:right-5 sm:h-10 sm:px-4 sm:text-xs"
            >
              <Wand2 className="h-3.5 w-3.5 shrink-0" />
              <span>Dùng mẫu này</span>
            </button>
          ) : (
            <div
              style={{ top: 'max(0.75rem, env(safe-area-inset-top))' }}
              className="fixed right-3 z-[75] flex items-center gap-1 rounded-full border border-[#E5C98B]/45 bg-[#1B1715]/82 p-1 shadow-[0_12px_30px_rgba(0,0,0,0.38)] backdrop-blur-md sm:right-5 sm:gap-1.5 sm:p-1.5"
            >
              {matchedTemplate?.retailPriceVnd && matchedTemplate.retailPriceVnd > 0 ? (
                <span className="hidden shrink-0 items-center rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#F4D993] sm:inline-flex">
                  {Math.round(matchedTemplate.retailPriceVnd / 1000)}K
                </span>
              ) : (matchedTemplate?.isVip ?? resolvedCard.isVip) ? (
                <span className="hidden shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#F4D993] sm:inline-flex">
                  <Crown className="h-2.5 w-2.5" />
                  VIP
                </span>
              ) : (
                <span className="hidden shrink-0 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-semibold text-emerald-200 sm:inline-flex">
                  Miễn phí
                </span>
              )}

              <button
                type="button"
                onClick={handleUseThisTemplate}
                title={`Sử dụng mẫu "${matchedTemplate?.name || resolvedCard.templateName}"`}
                className="btn-bridal-gold inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition hover:brightness-105 active:scale-95 sm:h-8 sm:px-3.5 sm:text-xs"
              >
                <Wand2 className="h-3.5 w-3.5 shrink-0" />
                <span>Dùng mẫu này</span>
              </button>

              <button
                type="button"
                onClick={() => setBarCollapsed(true)}
                aria-label="Thu gọn nút xem mẫu"
                title="Thu gọn"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/70 transition hover:bg-white/12 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </>
      )}

      <WeddingCardView
        card={resolvedCard}
        isPreview={false}
        guestName={
          resolvedCard.isVip ||
          Boolean(resolveBespokeTemplateId(resolvedCard)) ||
          Boolean(matchedTemplate?.retailPriceVnd) ||
          Boolean(resolvedCard.customDesign?.coverLayout)
            ? guestNameParam
            : undefined
        }
      />
    </>
  );
};
