import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Crown, Wand2, X } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { WeddingCardView } from '../components/WeddingCardView';
import { useWedding } from '../context/WeddingContext';
import { DEFAULT_WEDDING_CARD } from '../data/sampleData';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { WeddingCardData } from '../types/wedding';
import { isBirthdayCard } from '../utils/cardDesignSystem';
import { applyPageSeo } from '../utils/seo';

export const PublicInvitationPage: React.FC = () => {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const tierParam = searchParams.get('tier');
  const rawGuestParam =
    searchParams.get('khach') || searchParams.get('to') || searchParams.get('guest') || '';
  const guestNameParam = rawGuestParam.trim().slice(0, 64);

  const { getCardBySlug, loadPublicCard, applyTemplateToDraft, draft } = useWedding();
  const [remoteCard, setRemoteCard] = useState<WeddingCardData | undefined>(undefined);
  const [loading, setLoading] = useState(Boolean(slug));
  const [barCollapsed, setBarCollapsed] = useState(false);

  useEffect(() => {
    setBarCollapsed(false);
  }, [slug]);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    loadPublicCard(slug)
      .then((card) => {
        if (active && card) {
          setRemoteCard(card);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, loadPublicCard]);

  const baseCard =
    remoteCard ||
    (slug && getCardBySlug(slug)) ||
    (slug && draft.slug === slug ? draft : undefined) ||
    (!slug || slug === DEFAULT_WEDDING_CARD.slug ? DEFAULT_WEDDING_CARD : undefined);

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

  // Show the "Sử dụng mẫu thiệp này" action bar when previewing any catalog template sample
  // (never intrude on personalized guest links with ?khach=... or user-published custom cards)
  const showUseTemplateBar = useMemo(() => {
    if (!matchedTemplate || !resolvedCard || guestNameParam) return false;
    if (!remoteCard) return true;
    const expectedGroom = matchedTemplate.preset.groom?.shortName || DEFAULT_WEDDING_CARD.groom.shortName;
    const expectedBride = matchedTemplate.preset.bride?.shortName || DEFAULT_WEDDING_CARD.bride.shortName;
    return (
      remoteCard.groom.shortName === expectedGroom &&
      remoteCard.bride.shortName === expectedBride
    );
  }, [matchedTemplate, resolvedCard, guestNameParam, remoteCard]);

  const handleUseThisTemplate = () => {
    if (!matchedTemplate) return;
    applyTemplateToDraft(matchedTemplate);
    navigate('/create');
  };

  useEffect(() => {
    if (resolvedCard) {
      const isBday = isBirthdayCard(resolvedCard);
      const primaryVenue = resolvedCard.events[0]?.venueName || resolvedCard.events[0]?.address || '';
      const title = isBday
        ? `Thiệp Mời Sinh Nhật ${resolvedCard.groom.shortName} — Thiệp 2T`
        : `Thiệp Cưới ${resolvedCard.groom.shortName} & ${resolvedCard.bride.shortName} — Thiệp 2T`;
      const description = isBday
        ? `Trân trọng kính mời tham dự tiệc sinh nhật ${resolvedCard.groom.fullName} vào ${resolvedCard.weddingTimeDisplay} ${resolvedCard.weddingDateDisplay}${primaryVenue ? ` tại ${primaryVenue}` : ''}. Xem chi tiết thiệp, bản đồ và xác nhận tham dự tại Thiệp 2T.`
        : `Trân trọng kính mời tham dự lễ thành hôn của ${resolvedCard.groom.fullName} & ${resolvedCard.bride.fullName} vào ${resolvedCard.weddingTimeDisplay} ${resolvedCard.weddingDateDisplay}${primaryVenue ? ` tại ${primaryVenue}` : ''}. Xem thiệp cưới online, bản đồ chỉ đường và gửi lời chúc phúc.`;
      const hasPasscode = Boolean(resolvedCard.isVip && resolvedCard.customDesign?.vipPasscode?.trim());
      applyPageSeo({
        title,
        description,
        canonicalPath: `/cuoi/${resolvedCard.slug}`,
        ogImage: resolvedCard.heroPhotoUrl,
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
  }, [resolvedCard, loading, slug]);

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

  return (
    <>
      {showUseTemplateBar && matchedTemplate && (
        barCollapsed ? (
          <button
            type="button"
            onClick={handleUseThisTemplate}
            title={`Sử dụng mẫu "${matchedTemplate.name}"`}
            className="btn-bridal-gold fixed right-3 top-3 z-[60] inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold shadow-xl transition hover:-translate-y-0.5 active:scale-95 sm:right-5 sm:top-4"
          >
            <Wand2 className="h-3.5 w-3.5 shrink-0" />
            <span>Sử dụng thiệp này</span>
          </button>
        ) : (
          <div className="fixed inset-x-0 top-2.5 z-[60] flex justify-center px-3 pointer-events-none sm:top-3.5">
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
                {matchedTemplate.isVip ? (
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
