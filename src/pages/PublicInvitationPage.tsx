import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Crown, Lock, Wand2, X } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { WeddingCardView } from '../components/WeddingCardView';
import { useWedding } from '../context/WeddingContext';
import { DEFAULT_WEDDING_CARD } from '../data/sampleData';
import { ALL_SEED_CARDS, FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { apiClient, ApiError } from '../services/apiClient';
import { WeddingCardData } from '../types/wedding';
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
    searchParams.get('khach') || searchParams.get('to') || searchParams.get('guest') || '';
  const guestNameParam = rawGuestParam.trim().slice(0, 64);

  const { getCardBySlug, loadPublicCard, applyTemplateToDraft, draft } = useWedding();
  const [remoteCard, setRemoteCard] = useState<WeddingCardData | undefined>(undefined);
  const [loading, setLoading] = useState(Boolean(slug));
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

  useEffect(() => {
    // Always reset stale remoteCard when navigating between slugs
    setRemoteCard(undefined);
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
    loadPublicCard(slug)
      .then((card) => {
        if (active) {
          setRemoteCard(card);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, isCatalogPreviewMode, builtInCatalogCard, loadPublicCard]);

  const baseCard =
    (isCatalogPreviewMode && builtInCatalogCard) ||
    remoteCard ||
    (slug && getCardBySlug(slug)) ||
    (slug && draft.slug === slug ? draft : undefined) ||
    (!slug || slug === DEFAULT_WEDDING_CARD.slug ? DEFAULT_WEDDING_CARD : undefined);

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
        setRemoteCard({ ...res.card, locked: false, hasPasscode: false });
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
  const resolvedCard: WeddingCardData | undefined = baseCard
    ? isDemoSampleSlug && tierParam === 'vip'
      ? { ...baseCard, isVip: true, hideBranding: true }
      : isDemoSampleSlug && tierParam === 'free'
        ? { ...baseCard, isVip: false, hideBranding: false }
        : baseCard
    : undefined;

  const matchedTemplate = useMemo(() => {
    if (!resolvedCard) return undefined;
    return FULL_TEMPLATE_CATALOG.find((tpl) => tpl.slug === resolvedCard.slug);
  }, [resolvedCard]);

  // ONLY show the "Sử dụng mẫu thiệp này" bar when explicitly previewing a template from the catalog (?mau=1).
  // Published invitations (opened via QR code, Zalo/Messenger link, or direct /cuoi/:slug) NEVER show it.
  const showUseTemplateBar = useMemo(() => {
    if (!isCatalogPreviewMode || !matchedTemplate || !resolvedCard || guestNameParam) {
      return false;
    }
    return true;
  }, [isCatalogPreviewMode, matchedTemplate, resolvedCard, guestNameParam]);

  const handleUseThisTemplate = () => {
    if (!matchedTemplate) return;
    applyTemplateToDraft(matchedTemplate);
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

  if (!resolvedCard && loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-4 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C5A059] border-t-transparent" />
        <p className="mt-4 text-xs font-medium text-[#6B645C]">Đang tải thiệp cưới...</p>
      </div>
    );
  }

  if (!resolvedCard) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-4 text-center">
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-4 py-10 text-center">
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
      {showUseTemplateBar && matchedTemplate && (
        barCollapsed ? (
          <button
            type="button"
            onClick={handleUseThisTemplate}
            title={`Sử dụng mẫu "${matchedTemplate.name}"`}
            className="btn-bridal-gold fixed right-3 top-3 z-[45] inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold shadow-xl transition hover:-translate-y-0.5 active:scale-95 sm:right-5 sm:top-4"
          >
            <Wand2 className="h-3.5 w-3.5 shrink-0" />
            <span>Sử dụng thiệp này</span>
          </button>
        ) : (
          <div className="fixed inset-x-0 top-2.5 z-[45] flex justify-center px-3 pointer-events-none sm:top-3.5">
            <div className="pointer-events-auto flex w-full max-w-2xl items-center justify-between gap-2 rounded-full border border-[#E5D3B3] bg-white/95 px-2 py-1.5 shadow-[0_12px_32px_rgba(44,36,32,0.16)] sm:px-3 sm:py-2">
              <Link
                to="/#mau-thiep"
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-[#EFE6DA] bg-[#FAF8F5] px-3 text-[11px] font-semibold text-[#5C544D] transition hover:border-[#C5A059] hover:text-[#1F1F1F] sm:text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span>Kho mẫu</span>
              </Link>

              <div className="hidden min-w-0 flex-1 items-center justify-center gap-2 px-1 sm:flex">
                <span className="truncate text-xs font-semibold text-[#2C2420]">
                  {matchedTemplate.name}
                </span>
                {matchedTemplate.retailPriceVnd && matchedTemplate.retailPriceVnd > 0 ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#24211E] px-2.5 py-0.5 text-[9.5px] font-bold text-[#F4D993]">
                    Bán lẻ {Math.round(matchedTemplate.retailPriceVnd / 1000)}K
                  </span>
                ) : matchedTemplate.isVip ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-gradient-to-r from-[#B89042] to-[#D4B063] px-2 py-0.5 text-[9.5px] font-bold text-white">
                    <Crown className="h-2.5 w-2.5" />
                    VIP
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700">
                    Miễn phí
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUseThisTemplate}
                  className="btn-bridal-gold inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold transition hover:-translate-y-0.5 active:scale-95 sm:px-4 sm:text-xs"
                >
                  <Wand2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">Sử dụng thiệp này</span>
                  <span className="hidden sm:inline">Sử dụng mẫu thiệp này</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBarCollapsed(true)}
                  aria-label="Thu gọn thanh xem mẫu"
                  title="Thu gọn"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#8E8176] transition hover:bg-[#FAF5EC] hover:text-[#2C2420]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )
      )}

      <WeddingCardView
        card={resolvedCard}
        isPreview={false}
        guestName={resolvedCard.isVip ? guestNameParam : undefined}
      />
    </>
  );
};
