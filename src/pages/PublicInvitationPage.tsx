import React, { useEffect, useState } from 'react';
import { ArrowLeft, Wand2 } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { WeddingCardView } from '../components/WeddingCardView';
import { useWedding } from '../context/WeddingContext';
import { DEFAULT_WEDDING_CARD } from '../data/sampleData';
import { WeddingCardData } from '../types/wedding';
import { isBirthdayCard } from '../utils/cardDesignSystem';
import { applyPageSeo } from '../utils/seo';

export const PublicInvitationPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const tierParam = searchParams.get('tier');
  const rawGuestParam =
    searchParams.get('khach') || searchParams.get('to') || searchParams.get('guest') || '';
  const guestNameParam = rawGuestParam.trim().slice(0, 64);

  const { getCardBySlug, loadPublicCard, draft } = useWedding();
  const [remoteCard, setRemoteCard] = useState<WeddingCardData | undefined>(undefined);
  const [loading, setLoading] = useState(Boolean(slug));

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
    <WeddingCardView
      card={resolvedCard}
      isPreview={false}
      guestName={resolvedCard.isVip ? guestNameParam : undefined}
    />
  );
};
