import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  Calendar,
  Camera,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Disc3,
  ExternalLink,
  Gem,
  Gift,
  Heart,
  Home,
  MapPin,
  MessageCircleHeart,
  Music,
  Send,
  Sparkles,
  Users,
  Utensils,
  VolumeX,
  Wine,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEFAULT_WEDDING_TIMELINE } from '../data/sampleData';
import { CardSectionKey, GuestbookWish, TimelineIconType, WeddingCardData } from '../types/wedding';
import { useWedding } from '../context/WeddingContext';
import { musicPlayer } from '../utils/musicPlayer';
import {
  DEFAULT_SECTION_ORDER,
  getStyleTokens,
  isBirthdayCard,
  resolveCardVisualStyle,
  SECTION_LABELS,
} from '../utils/cardDesignSystem';
import { resolveCardFontCss } from '../utils/fontCatalog';
import { formatRelativeDateVi, sanitizeExternalUrl } from '../utils/slugify';
import {
  AmbientCelebrationLayer,
  FloatingHeartItem,
} from './AmbientCelebrationLayer';
import { CardHeroSection, HeroCanvasOverlayProps } from './CardHeroSection';
import {
  getStyleSurfaceClass,
  StyleCardDecor,
  StyleSectionHeader,
} from './CardStyleOrnaments';
import { CountdownTimer } from './CountdownTimer';
import { DigitalGiftModal } from './DigitalGiftModal';
import { EnvelopeOverlay } from './EnvelopeOverlay';
import { EventCalendarCard } from './EventCalendarCard';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { THEME_TOKENS } from './ThemeTokens';

interface WeddingCardViewProps {
  card: WeddingCardData;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  envelopeOpenExternal?: boolean;
  onEnvelopeOpenChange?: (open: boolean) => void;
  canvasOverlay?: HeroCanvasOverlayProps;
  blockControls?: InteractiveBlockControls;
}

export const WeddingCardView: React.FC<WeddingCardViewProps> = ({
  card,
  isPreview = false,
  isMobileFrame = false,
  envelopeOpenExternal,
  onEnvelopeOpenChange,
  canvasOverlay,
  blockControls,
}) => {
  const { submitRsvp, submitWish, getWishesBySlug } = useWedding();
  const tokens = THEME_TOKENS[card.themeId];
  const visualStyle = resolveCardVisualStyle(card.templateName, card.themeId);
  const baseStyleTokens = getStyleTokens(visualStyle);
  const customDesign = card.customDesign;
  const resolvedCardRadiusClass =
    customDesign?.cardRadius === 'sharp'
      ? 'rounded-none'
      : customDesign?.cardRadius === 'soft'
        ? 'rounded-2xl'
        : customDesign?.cardRadius === 'playful'
          ? 'rounded-[34px]'
          : baseStyleTokens.cardRadiusClass;
  const styleTokens = {
    ...baseStyleTokens,
    cardRadiusClass: resolvedCardRadiusClass,
    familyCardClass:
      customDesign?.cardRadius && customDesign.cardRadius !== 'default'
        ? resolvedCardRadiusClass
        : baseStyleTokens.familyCardClass,
  };

  const [internalEnvelopeOpen, setInternalEnvelopeOpen] = useState(isPreview);
  const isEnvelopeOpen =
    envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalEnvelopeOpen;

  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeartItem[]>([]);
  const [heartCount, setHeartCount] = useState(0);
  const heartIdRef = useRef(1);

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const handleSendHeartBurst = () => {
    const colors =
      visualStyle === 'genz-y2k'
        ? ['#FF3D9A', '#22D3EE', '#FDE047']
        : visualStyle === 'imperial-royal'
          ? ['#E11D48', '#F2D68A', '#FB7185']
          : ['#F43F5E', '#EC4899', '#F59E0B', '#FB7185'];
    const batch: FloatingHeartItem[] = Array.from({ length: 5 }, (_, idx) => ({
      id: heartIdRef.current++,
      x: 18 + Math.round(Math.random() * 64),
      size: 20 + (idx % 3) * 7,
      color: colors[idx % colors.length],
    }));
    setHeartCount((prev) => prev + 1);
    setFloatingHearts((prev) => [...prev.slice(-18), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setFloatingHearts((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 2300);
  };

  // RSVP state
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  // Guestbook state
  const [wishAuthor, setWishAuthor] = useState('');
  const [wishRelation, setWishRelation] = useState('');
  const [wishMessage, setWishMessage] = useState('');
  const [wishToast, setWishToast] = useState<string | null>(null);

  const wishes: GuestbookWish[] = getWishesBySlug(card.slug);
  const isVipCard = Boolean(card.isVip);
  const isBirthday = isBirthdayCard(card);
  const birthdayAge = card.customDesign?.birthdayAge || card.groom.roleTitle || 'Happy Birthday';
  const styleSurfaceClass = getStyleSurfaceClass(visualStyle, tokens);

  const resolvedTrackId =
    !isVipCard && card.music.trackId === 'custom' ? 'canon-ivory' : card.music.trackId;
  const resolvedCustomAudioUrl = isVipCard ? card.music.customAudioUrl : undefined;

  const handleOpenEnvelope = () => {
    if (onEnvelopeOpenChange) {
      onEnvelopeOpenChange(true);
    } else {
      setInternalEnvelopeOpen(true);
    }
    if (card.music.enabled && !isPreview) {
      musicPlayer.start(resolvedTrackId, resolvedCustomAudioUrl);
      setIsPlayingMusic(true);
    }
  };

  const toggleMusic = () => {
    if (isPlayingMusic) {
      musicPlayer.stop();
      setIsPlayingMusic(false);
    } else {
      musicPlayer.start(resolvedTrackId, resolvedCustomAudioUrl);
      setIsPlayingMusic(true);
    }
  };

  useEffect(() => {
    const unsubscribe = musicPlayer.subscribe((playing) => {
      if (!isPreview) {
        setIsPlayingMusic(playing);
      }
    });
    return () => {
      unsubscribe();
      if (!isPreview) {
        musicPlayer.stop();
      }
    };
  }, [isPreview]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % card.gallery.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + card.gallery.length) % card.gallery.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, card.gallery.length]);

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpError(null);

    try {
      await submitRsvp({
        slug: card.slug,
        guestName: rsvpName.trim(),
        phone: rsvpPhone.trim() || 'Chưa cung cấp',
        status: rsvpStatus,
        guestCount: rsvpStatus === 'attending' ? rsvpGuests : 0,
        side: rsvpSide,
        note: rsvpNote.trim(),
      });

      setRsvpToast(
        rsvpStatus === 'attending'
          ? `Cảm ơn ${rsvpName.trim()}! Sự hiện diện của bạn là niềm vinh hạnh lớn của gia đình.`
          : `Cảm ơn ${rsvpName.trim()} đã phản hồi. Rất tiếc khi không thể đón tiếp bạn trong ngày vui!`
      );
      setRsvpName('');
      setRsvpPhone('');
      setRsvpNote('');
      window.setTimeout(() => setRsvpToast(null), 5000);
    } catch (err) {
      setRsvpError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể gửi xác nhận RSVP lúc này. Vui lòng thử lại.'
      );
    }
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishAuthor.trim() || !wishMessage.trim()) return;

    await submitWish({
      slug: card.slug,
      authorName: wishAuthor.trim(),
      relationship: wishRelation.trim() || 'Khách mời thân thiết',
      message: wishMessage.trim(),
    });

    setWishToast('Lời chúc phúc của bạn đã được lưu vào sổ lưu bút!');
    setWishAuthor('');
    setWishRelation('');
    setWishMessage('');
    window.setTimeout(() => setWishToast(null), 4000);
  };

  // Layout helpers that strictly respect BOTH actual mobile viewports AND Mobile Preview Frame (390px)
  const twoColClass = isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2';
  const threeColClass = isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3';
  const formTwoColClass = isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2';
  const galleryGridClass = isMobileFrame
    ? 'grid-cols-2 gap-2.5'
    : 'grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3';
  const cardPadClass = isMobileFrame ? 'p-4' : 'p-4 sm:p-8';
  const sectionPadClass = isMobileFrame ? 'px-3 py-10' : 'px-4 py-12 sm:py-14';
  const fieldClass = `w-full min-w-0 rounded-xl border ${tokens.inputBorder} ${tokens.inputBg} px-3.5 py-2.5 text-sm ${tokens.inputText} outline-none transition focus:border-[#C5A059]`;

  const timelineItems =
    card.timeline && card.timeline.length > 0 ? card.timeline : DEFAULT_WEDDING_TIMELINE;

  const renderTimelineIcon = (icon?: TimelineIconType) => {
    const cls = 'h-3 w-3 shrink-0 text-[#E8CFA0]';
    switch (icon) {
      case 'home':
        return <Home className={cls} />;
      case 'car':
        return <Car className={cls} />;
      case 'rings':
        return <Gem className={cls} />;
      case 'camera':
        return <Camera className={cls} />;
      case 'wine':
        return <Wine className={cls} />;
      case 'cake':
        return <Sparkles className={cls} />;
      case 'utensils':
        return <Utensils className={cls} />;
      case 'music':
        return <Music className={cls} />;
      case 'heart':
        return <Heart className={cls} />;
      default:
        return null;
    }
  };

  const customHeadingFontCss = resolveCardFontCss(
    customDesign?.fontFamily,
    customDesign?.fontStyle
  );
  const customFontScope = customHeadingFontCss ? (customDesign?.fontScope || 'headings') : undefined;
  const fontScalePercent =
    customDesign?.fontSizeScale && customDesign.fontSizeScale !== 1
      ? `${Math.round(customDesign.fontSizeScale * 100)}%`
      : undefined;

  const orderedSections: CardSectionKey[] = (() => {
    const customOrder = customDesign?.sectionOrder || [];
    const hiddenSet = new Set(customDesign?.hiddenSections || []);
    const merged = [
      ...customOrder.filter((k) => DEFAULT_SECTION_ORDER.includes(k)),
      ...DEFAULT_SECTION_ORDER.filter((k) => !customOrder.includes(k)),
    ];
    return merged.filter((k) => !hiddenSet.has(k));
  })();

  return (
    <div
      data-diy-font={customFontScope}
      style={
        {
          ...(customDesign?.customBgColor ? { backgroundColor: customDesign.customBgColor } : {}),
          ...(customHeadingFontCss ? { '--diy-font-family': customHeadingFontCss } : {}),
          ...(fontScalePercent ? { fontSize: fontScalePercent } : {}),
        } as React.CSSProperties
      }
      className={`relative min-h-full w-full overflow-x-hidden ${
        customDesign?.customBgColor ? '' : tokens.pageBg
      } ${tokens.bodyColor}`}
    >
      {/* Smooth Golden Reading Progress Bar (Live Card) */}
      {isEnvelopeOpen && !isPreview && (
        <motion.div
          style={{ scaleX: smoothScrollProgress, transformOrigin: '0% 50%' }}
          className={`fixed inset-x-0 top-0 z-50 h-1 ${
            visualStyle === 'genz-y2k'
              ? 'bg-gradient-to-r from-[#FF3D9A] via-[#A855F7] to-[#22D3EE]'
              : 'bg-gradient-to-r from-[#C5A059] via-[#F2D68A] to-[#C5A059]'
          }`}
        />
      )}

      {/* Celebratory Reveal Burst + Gentle Theme Ambient Drift + Tap-to-Rise Hearts */}
      <AmbientCelebrationLayer
        isOpen={isEnvelopeOpen}
        themeId={card.themeId}
        visualStyle={visualStyle}
        isBirthday={isBirthday}
        contained={isPreview}
        floatingHearts={floatingHearts}
      />

      {/* Envelope Intro Overlay */}
      <EnvelopeOverlay
        isOpen={isEnvelopeOpen}
        onOpen={handleOpenEnvelope}
        groomName={card.groom.shortName}
        brideName={card.bride.shortName}
        groomAvatarUrl={card.groom.avatarUrl}
        brideAvatarUrl={card.bride.avatarUrl}
        weddingDateDisplay={card.weddingDateDisplay}
        themeId={card.themeId}
        isVip={isVipCard}
        isBirthday={isBirthday}
        birthdayAge={birthdayAge}
        contained={isPreview}
      />

      {/* Floating Controls: VIP gets Glassmorphic Music Equalizer + Gift Dock; Free gets simple Gift pill */}
      {isEnvelopeOpen && (
        <div
          className={`${
            isPreview
              ? 'sticky top-3 z-30 ml-auto mr-3 flex justify-end pt-3'
              : 'fixed bottom-4 left-1/2 z-40 -translate-x-1/2 sm:bottom-5 sm:left-auto sm:right-5 sm:translate-x-0'
          }`}
        >
          {isVipCard ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/45 bg-[#141414]/88 p-1.5 text-white shadow-2xl backdrop-blur-xl">
              {card.music.enabled && (
                <button
                  type="button"
                  onClick={toggleMusic}
                  title={isPlayingMusic ? 'Tắt nhạc nền' : 'Phát nhạc nền'}
                  className="group flex h-8 cursor-pointer items-center gap-2 rounded-full bg-white/10 px-3 text-[11px] font-medium text-white transition hover:bg-white/20"
                >
                  <Disc3
                    className={`h-4 w-4 text-[#E8CFA0] ${
                      isPlayingMusic ? 'animate-spin-slow' : ''
                    }`}
                  />
                  {isPlayingMusic ? (
                    <span className="flex h-3 items-end gap-0.5">
                      <span className="h-2.5 w-0.5 rounded-full bg-[#E8CFA0] animate-eq-1" />
                      <span className="h-3 w-0.5 rounded-full bg-[#E8CFA0] animate-eq-2" />
                      <span className="h-2 w-0.5 rounded-full bg-[#E8CFA0] animate-eq-3" />
                    </span>
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-white/70" />
                  )}
                  {!isMobileFrame && (
                    <span className="hidden max-w-[110px] truncate text-[11px] text-white/90 sm:inline">
                      {isPlayingMusic ? card.music.trackTitle : 'Bật nhạc'}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleSendHeartBurst}
                title="Thả tim chúc phúc"
                className="flex h-8 cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2.5 text-[11px] font-semibold text-rose-300 transition hover:bg-white/20 active:scale-95"
              >
                <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
                {heartCount > 0 && <span className="text-[10px] text-white">{heartCount}</span>}
              </button>

              <button
                type="button"
                onClick={() => setIsGiftModalOpen(true)}
                className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C5A059] to-[#E2C275] px-3.5 text-[11px] font-semibold text-[#141414] shadow transition hover:opacity-95"
              >
                <Gift className="h-3.5 w-3.5" />
                <span>{isBirthday ? 'Gửi quà' : 'Mừng cưới'}</span>
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD3] bg-white/95 p-1 shadow-md backdrop-blur-md">
              {card.music.enabled && (
                <button
                  type="button"
                  onClick={toggleMusic}
                  title={isPlayingMusic ? 'Tắt nhạc nền' : 'Phát nhạc nền'}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#FAF8F5] px-3 text-xs font-semibold text-[#1F1F1F] transition hover:bg-[#F3ECE7]"
                >
                  <Disc3
                    className={`h-3.5 w-3.5 text-[#C5A059] ${
                      isPlayingMusic ? 'animate-spin-slow' : ''
                    }`}
                  />
                  <span>{isPlayingMusic ? 'Đang phát' : 'Bật nhạc'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSendHeartBurst}
                title="Thả tim chúc phúc"
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-rose-50 px-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 active:scale-95"
              >
                <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                {heartCount > 0 && <span className="text-[11px]">{heartCount}</span>}
              </button>

              <button
                type="button"
                onClick={() => setIsGiftModalOpen(true)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#1F1F1F] px-3.5 text-xs font-semibold text-white transition hover:bg-[#333333]"
              >
                <Gift className="h-3.5 w-3.5 text-[#E8CFA0]" />
                <span>{isBirthday ? 'Gửi quà' : 'Mừng cưới'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 1. HERO COVER — Distinct layout per template visual style + DIY Canvas Elements */}
      <CardHeroSection
        card={card}
        tokens={tokens}
        visualStyle={visualStyle}
        isVipCard={isVipCard}
        isPreview={isPreview}
        isMobileFrame={isMobileFrame}
        canvasOverlay={canvasOverlay}
        blockControls={blockControls}
      />

      {/* DYNAMIC REORDERABLE & RESIZABLE BODY SECTIONS */}
      {orderedSections.map((sectionKey) => {
        const wrapInteractive = (content: React.ReactNode) => (
          <InteractiveSectionBlock
            key={sectionKey}
            blockId={sectionKey}
            label={SECTION_LABELS[sectionKey].title}
            transform={customDesign?.sectionTransforms?.[sectionKey]}
            controls={blockControls}
            allowReorder
          >
            {content}
          </InteractiveSectionBlock>
        );

        if (sectionKey === 'countdown') {
          return wrapInteractive(
            <section
              className={`relative z-20 -mt-6 px-3 ${isMobileFrame ? 'pb-8' : 'px-4 pb-12 sm:pb-14'}`}
            >
              <div
                className={`mx-auto max-w-2xl ${styleTokens.cardRadiusClass} border ${
                  visualStyle === 'editorial-newspaper'
                    ? 'border-2 border-[#1F1F1F] bg-[#FAF8F4] text-[#1F1F1F] shadow-md'
                    : visualStyle === 'genz-y2k'
                      ? 'border-[#FF3D9A]/55 bg-[#1B1233]/95 shadow-[0_18px_45px_rgba(255,61,154,0.22)] backdrop-blur-xl'
                      : visualStyle === 'chibi-kawaii'
                        ? 'border-2 border-[#3B2F2F] bg-white shadow-[6px_6px_0_#3B2F2F]'
                        : visualStyle === 'anime-manga'
                          ? 'border-2 border-[#4C1D42] bg-white shadow-[5px_5px_0_#EC4899]'
                          : isVipCard
                            ? tokens.isDark
                              ? 'border-[#E2C275]/55 bg-[#111827]/92 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl'
                              : 'border-[#C5A059]/55 bg-white/95 shadow-[0_20px_50px_rgba(197,160,89,0.18)] backdrop-blur-xl'
                            : `${tokens.cardBorder} ${tokens.cardBg} shadow-sm`
                } ${isMobileFrame ? 'p-4' : 'p-5 sm:p-7'} text-center`}
              >
                <p
                  style={
                    customDesign?.customAccentColor
                      ? { color: customDesign.customAccentColor }
                      : undefined
                  }
                  className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${
                    visualStyle === 'genz-y2k'
                      ? 'text-[#22D3EE]'
                      : visualStyle === 'editorial-newspaper'
                        ? 'text-[#8F6E2C]'
                        : tokens.accentText
                  } sm:text-[11px]`}
                >
                  {styleTokens.heroVariantLabel} • Đếm Ngược Tới Giờ G
                </p>
                <h2
                  className={`mt-1 font-serif font-semibold ${
                    visualStyle === 'genz-y2k'
                      ? 'text-white'
                      : visualStyle === 'editorial-newspaper' ||
                          visualStyle === 'chibi-kawaii' ||
                          visualStyle === 'anime-manga'
                        ? 'text-[#1F1F1F]'
                        : tokens.headingColor
                  } ${isMobileFrame ? 'text-lg' : 'text-xl sm:text-2xl'}`}
                >
                  {isBirthday
                    ? 'Cùng Chờ Đón Khoảnh Khắc Thổi Nến'
                    : 'Cùng Chúng Mình Chờ Đón Ngày Chung Đôi'}
                </h2>
                <div className="mt-4 sm:mt-5">
                  <CountdownTimer
                    targetIsoDate={card.targetIsoDate}
                    themeId={card.themeId}
                    compact={isMobileFrame}
                  />
                </div>
              </div>

              {/* Visual Monthly Save-The-Date Calendar with Pulsing Heart + Google Calendar Export */}
              <EventCalendarCard
                targetIsoDate={card.targetIsoDate}
                eventTitle={
                  isBirthday
                    ? `Sinh nhật ${card.groom.shortName} (${birthdayAge})`
                    : `Lễ cưới ${card.groom.shortName} & ${card.bride.shortName}`
                }
                venueName={card.events[0]?.venueName || ''}
                address={card.events[0]?.address || ''}
                visualStyle={visualStyle}
                tokens={tokens}
                isBirthday={isBirthday}
                isMobileFrame={isMobileFrame}
              />
            </section>
          );
        }

        if (sectionKey === 'couple') {
          if (isBirthday) {
            return wrapInteractive(
              <section
                className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
              >
                <div className="mx-auto max-w-2xl text-center">
                  <StyleSectionHeader
                    visualStyle={visualStyle}
                    tokens={tokens}
                    eyebrow="Nhân Vật Chính Của Bữa Tiệc"
                    title={`Happy Birthday ${card.groom.shortName}`}
                    isMobileFrame={isMobileFrame}
                    customAccentColor={customDesign?.customAccentColor}
                    sectionIndex="01"
                  />

                  <div
                    className={`relative mx-auto mt-7 max-w-md overflow-hidden ${styleSurfaceClass} p-6 text-center`}
                  >
                    <StyleCardDecor visualStyle={visualStyle} variant="family" />
                    <div className="mx-auto inline-block rounded-full border-2 border-[#C5A059] p-1 shadow-md">
                      <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-white">
                        <img
                          src={card.groom.avatarUrl}
                          alt={card.groom.fullName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                    <p
                      className={`mt-3 inline-block rounded-full ${tokens.badgeBg} ${tokens.badgeText} px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest`}
                    >
                      {birthdayAge}
                    </p>
                    <h3
                      className={`mt-2 font-serif text-2xl font-semibold ${tokens.headingColor}`}
                    >
                      {card.groom.fullName}
                    </h3>
                    {card.groom.fatherName && (
                      <p className={`mt-2 text-xs font-medium ${tokens.bodyColor}`}>
                        {card.groom.fatherName}
                      </p>
                    )}
                    {card.lunarDateDisplay && (
                      <p className={`mt-1.5 text-xs italic ${tokens.mutedColor}`}>
                        {card.lunarDateDisplay}
                      </p>
                    )}
                    {card.groom.familyAddress && (
                      <p className={`mt-2 text-[11px] leading-relaxed ${tokens.mutedColor}`}>
                        {card.groom.familyAddress}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            );
          }

          return wrapInteractive(
            <section
              className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
            >
              <div className="mx-auto max-w-4xl">
                <div className="text-center">
                  <StyleSectionHeader
                    visualStyle={visualStyle}
                    tokens={tokens}
                    eyebrow="Trân Trọng Báo Tin"
                    title="Lễ Thành Hôn & Lễ Vu Quy"
                    isMobileFrame={isMobileFrame}
                    customAccentColor={customDesign?.customAccentColor}
                    sectionIndex="01"
                  />

                  {isVipCard && (
                    <div className="mt-7 flex items-center justify-center gap-3 sm:gap-5">
                      <div className="flex flex-col items-center">
                        <div className="relative rounded-full border-2 border-[#C5A059] p-1 shadow-lg">
                          <div
                            className={`overflow-hidden rounded-full border-2 border-white ${
                              isMobileFrame ? 'h-20 w-20' : 'h-22 w-22 sm:h-28 sm:w-28'
                            }`}
                          >
                            <img
                              src={card.groom.avatarUrl}
                              alt={card.groom.fullName}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span
                            className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full ${tokens.accentBg} px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${tokens.buttonTextOnAccent} shadow`}
                          >
                            Chú Rể
                          </span>
                        </div>
                        <p className={`mt-3 font-serif text-sm font-semibold ${tokens.headingColor} sm:text-base`}>
                          {card.groom.shortName}
                        </p>
                      </div>

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C5A059]/60 bg-white text-[#8B1E24] shadow sm:h-10 sm:w-10">
                        <Heart className="h-4 w-4 fill-current" />
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="relative rounded-full border-2 border-[#C5A059] p-1 shadow-lg">
                          <div
                            className={`overflow-hidden rounded-full border-2 border-white ${
                              isMobileFrame ? 'h-20 w-20' : 'h-22 w-22 sm:h-28 sm:w-28'
                            }`}
                          >
                            <img
                              src={card.bride.avatarUrl}
                              alt={card.bride.fullName}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span
                            className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full ${tokens.accentBg} px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${tokens.buttonTextOnAccent} shadow`}
                          >
                            Cô Dâu
                          </span>
                        </div>
                        <p className={`mt-3 font-serif text-sm font-semibold ${tokens.headingColor} sm:text-base`}>
                          {card.bride.shortName}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className={`mt-8 grid ${twoColClass} gap-5 sm:mt-10 sm:gap-6`}>
                  <div
                    className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-center`}
                  >
                    <StyleCardDecor visualStyle={visualStyle} variant="family" />
                    <span
                      className={`inline-block ${styleTokens.badgePillClass} ${tokens.badgeBg} ${tokens.badgeText} px-3.5 py-1 text-[11px] font-semibold`}
                    >
                      {visualStyle === 'chibi-kawaii'
                        ? 'Team Chú Rể 💙'
                        : visualStyle === 'anime-manga'
                          ? 'Nam Chính • Nhà Trai'
                          : visualStyle === 'editorial-newspaper'
                            ? 'GROOM PROFILE'
                            : 'Nhà Trai'}
                    </span>
                    {isVipCard ? (
                      <div className="mx-auto mt-4 inline-block rounded-full border border-dashed border-[#C5A059]/60 p-1">
                        <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-[#C5A059]/60 shadow-sm">
                          <img
                            src={card.groom.avatarUrl}
                            alt={card.groom.fullName}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="mx-auto mt-4 h-16 w-16 overflow-hidden rounded-full border border-[#E6DDD3]">
                        <img
                          src={card.groom.avatarUrl}
                          alt={card.groom.fullName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="mt-4 space-y-1 text-sm">
                      <p className={`font-medium ${tokens.headingColor}`}>{card.groom.fatherName}</p>
                      <p className={`font-medium ${tokens.headingColor}`}>{card.groom.motherName}</p>
                      <p className={`pt-1 text-xs leading-relaxed ${tokens.mutedColor}`}>
                        {card.groom.familyAddress}
                      </p>
                    </div>
                    <div className={`my-4 h-px ${tokens.dividerColor}`} />
                    <p className={`text-xs uppercase tracking-widest ${tokens.mutedColor}`}>
                      {card.groom.roleTitle}
                    </p>
                    <h3 className={`mt-1 font-serif text-xl font-semibold sm:text-2xl ${tokens.headingColor}`}>
                      {card.groom.fullName}
                    </h3>
                  </div>

                  <div
                    className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-center`}
                  >
                    <StyleCardDecor visualStyle={visualStyle} variant="family" />
                    <span
                      className={`inline-block ${styleTokens.badgePillClass} ${tokens.badgeBg} ${tokens.badgeText} px-3.5 py-1 text-[11px] font-semibold`}
                    >
                      {visualStyle === 'chibi-kawaii'
                        ? 'Team Cô Dâu 💖'
                        : visualStyle === 'anime-manga'
                          ? 'Nữ Chính • Nhà Gái'
                          : visualStyle === 'editorial-newspaper'
                            ? 'BRIDE PROFILE'
                            : 'Nhà Gái'}
                    </span>
                    {isVipCard ? (
                      <div className="mx-auto mt-4 inline-block rounded-full border border-dashed border-[#C5A059]/60 p-1">
                        <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-[#C5A059]/60 shadow-sm">
                          <img
                            src={card.bride.avatarUrl}
                            alt={card.bride.fullName}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="mx-auto mt-4 h-16 w-16 overflow-hidden rounded-full border border-[#E6DDD3]">
                        <img
                          src={card.bride.avatarUrl}
                          alt={card.bride.fullName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="mt-4 space-y-1 text-sm">
                      <p className={`font-medium ${tokens.headingColor}`}>{card.bride.fatherName}</p>
                      <p className={`font-medium ${tokens.headingColor}`}>{card.bride.motherName}</p>
                      <p className={`pt-1 text-xs leading-relaxed ${tokens.mutedColor}`}>
                        {card.bride.familyAddress}
                      </p>
                    </div>
                    <div className={`my-4 h-px ${tokens.dividerColor}`} />
                    <p className={`text-xs uppercase tracking-widest ${tokens.mutedColor}`}>
                      {card.bride.roleTitle}
                    </p>
                    <h3 className={`mt-1 font-serif text-xl font-semibold sm:text-2xl ${tokens.headingColor}`}>
                      {card.bride.fullName}
                    </h3>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (sectionKey === 'story') {
          return wrapInteractive(
            <section className={isMobileFrame ? 'px-3 pb-8 pt-2' : 'px-4 pb-10 pt-2'}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55 }}
                className="mx-auto max-w-4xl"
              >
                <div
                  className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} ${
                    visualStyle === 'editorial-newspaper' ? 'text-left' : 'text-center'
                  }`}
                >
                  <StyleCardDecor visualStyle={visualStyle} variant="story" />
                  {visualStyle === 'editorial-newspaper' ? (
                    <>
                      <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2 text-[9px] font-bold uppercase tracking-[0.22em] text-[#404040]">
                        <span>FEATURE STORY</span>
                        <span>BY {card.groom.shortName.toUpperCase()} &amp; {card.bride.shortName.toUpperCase()}</span>
                      </div>
                      <h3
                        className={`mt-4 font-serif font-black tracking-tight text-[#111111] ${
                          isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
                        }`}
                      >
                        {card.loveStoryTitle}
                      </h3>
                      <p className="mt-3 text-xs leading-relaxed text-[#333333] first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-4xl first-letter:font-bold first-letter:leading-none sm:columns-2 sm:gap-6 sm:text-sm">
                        {card.loveStoryText}
                      </p>
                    </>
                  ) : visualStyle === 'genz-y2k' ? (
                    <>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#22D3EE]">
                        &gt; LOVE_STORY.TXT // UNLOCKED
                      </p>
                      <h3
                        className={`mt-2 font-sans font-black text-[#FDF4FF] ${
                          isMobileFrame ? 'text-xl' : 'text-xl sm:text-2xl'
                        }`}
                      >
                        {card.loveStoryTitle}
                      </h3>
                      <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-[#E2D9F3] sm:text-sm">
                        {card.loveStoryText}
                      </p>
                    </>
                  ) : (
                    <>
                      {isVipCard && (
                        <span className="pointer-events-none select-none font-serif text-6xl leading-none text-[#C5A059]/30">
                          “
                        </span>
                      )}
                      <h3
                        className={`${isVipCard ? '-mt-4' : ''} font-serif font-semibold ${tokens.headingColor} ${
                          isMobileFrame ? 'text-xl' : 'text-xl sm:text-2xl'
                        }`}
                      >
                        {card.loveStoryTitle}
                      </h3>
                      <p className={`mx-auto mt-3 max-w-2xl text-xs leading-relaxed sm:text-sm ${tokens.mutedColor}`}>
                        {card.loveStoryText}
                      </p>
                    </>
                  )}
                </div>
              </motion.div>
            </section>
          );
        }

        if (sectionKey === 'events') {
          return wrapInteractive(
            <section className={sectionPadClass}>
              <div className="mx-auto max-w-5xl">
                <StyleSectionHeader
                  visualStyle={visualStyle}
                  tokens={tokens}
                  eyebrow={isBirthday ? 'Lịch Trình Tiệc Sinh Nhật' : 'Lịch Trình Hôn Lễ'}
                  title="Thời Gian & Địa Điểm"
                  isMobileFrame={isMobileFrame}
                  customAccentColor={customDesign?.customAccentColor}
                  sectionIndex="02"
                />

                <div className={`mt-8 grid ${threeColClass} gap-4 sm:mt-10 sm:gap-5`}>
                  {card.events.map((ev, idx) => (
                    <motion.div
                      key={ev.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, delay: idx * 0.08 }}
                      className={`relative flex flex-col justify-between overflow-hidden ${styleSurfaceClass} ${cardPadClass} transition hover:-translate-y-0.5`}
                    >
                      <StyleCardDecor visualStyle={visualStyle} variant="family" />
                      <div>
                        <div className="flex items-center justify-between">
                          <span
                            className={`rounded-full ${tokens.badgeBg} ${tokens.badgeText} px-3 py-1 text-[11px] font-semibold`}
                          >
                            Nghi lễ 0{idx + 1}
                          </span>
                          <Clock className={`h-4 w-4 ${tokens.accentText}`} />
                        </div>

                        <h3 className={`mt-4 font-serif text-xl font-semibold ${tokens.headingColor}`}>
                          {ev.title}
                        </h3>

                        <div className="mt-4 space-y-2.5 text-sm">
                          <div className="flex items-start gap-2.5">
                            <Calendar className={`mt-0.5 h-4 w-4 shrink-0 ${tokens.accentText}`} />
                            <div className="min-w-0">
                              <p className={`font-semibold ${tokens.headingColor}`}>
                                {ev.time} — {ev.date}
                              </p>
                              <p className={`text-xs ${tokens.mutedColor}`}>({ev.lunarDate})</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5">
                            <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${tokens.accentText}`} />
                            <div className="min-w-0">
                              <p className={`font-medium ${tokens.headingColor}`}>{ev.venueName}</p>
                              <p className={`text-xs leading-relaxed break-words ${tokens.mutedColor}`}>
                                {ev.address}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <a
                        href={sanitizeExternalUrl(ev.mapUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border ${tokens.accentBorder} px-4 py-2.5 text-xs font-semibold ${tokens.accentText} transition hover:opacity-80`}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>Xem bản đồ Google Maps</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </motion.div>
                  ))}
                </div>

                {isVipCard ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.55 }}
                    className={`mx-auto mt-10 max-w-2xl overflow-hidden rounded-3xl border-2 border-[#C5A059]/45 ${
                      tokens.isDark
                        ? 'bg-[#161D2C]'
                        : card.themeId === 'royal-crimson'
                          ? 'bg-[#631318] text-[#FAF3E6]'
                          : 'bg-[#4E3829] text-[#FAF5EE]'
                    } ${isMobileFrame ? 'px-4 py-7' : 'px-5 py-8 sm:px-10 sm:py-10'} shadow-2xl`}
                  >
                    <div className="text-center">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C5A059]/20 px-3 py-0.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#E8CFA0]">
                        <Crown className="h-2.5 w-2.5" /> Timeline Độc Bản VIP
                      </span>
                      <h3
                        className={`mt-2 font-serif font-semibold tracking-wide text-white ${
                          isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
                        }`}
                      >
                        LỊCH TRÌNH NGÀY CƯỚI
                      </h3>
                      <div className="mx-auto mt-3 h-px w-16 bg-[#C5A059]/70" />
                    </div>

                    <div className="mt-7 space-y-0">
                      {timelineItems.map((item, idx) => {
                        const isLast = idx === timelineItems.length - 1;
                        return (
                          <div
                            key={item.id}
                            className={`grid ${
                              isMobileFrame
                                ? 'grid-cols-[82px_22px_1fr] gap-2.5'
                                : 'grid-cols-[90px_26px_1fr] gap-3 sm:grid-cols-[1fr_32px_1.35fr] sm:gap-5'
                            } items-stretch`}
                          >
                            <div className="flex items-start justify-end gap-2 pt-0.5 text-right">
                              {item.icon && item.icon !== 'none' && (
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#E8CFA0]">
                                  {renderTimelineIcon(item.icon)}
                                </span>
                              )}
                              <span className="font-sans text-xs font-semibold tabular-nums tracking-wide text-[#FAF5EE] sm:text-sm">
                                {item.time}
                              </span>
                            </div>

                            <div className="flex flex-col items-center">
                              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#FAF5EE] ring-4 ring-[#C5A059]/30" />
                              {!isLast && <span className="my-1 w-px flex-1 bg-white/25" />}
                            </div>

                            <div className={`${isLast ? 'pb-1' : 'pb-5 sm:pb-6'} min-w-0`}>
                              <p className="text-xs leading-relaxed text-[#FAF5EE]/95 sm:text-sm">
                                {item.title}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : (
                  <div
                    className={`mx-auto mt-8 max-w-2xl rounded-2xl border ${tokens.cardBorder} ${tokens.cardBg} p-5 shadow-sm`}
                  >
                    <h3 className={`text-center font-serif text-lg font-semibold ${tokens.headingColor}`}>
                      Lịch Trình Dự Kiến
                    </h3>
                    <div className="mt-4 divide-y divide-[#F0EAE2]">
                      {timelineItems.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 py-2.5 text-xs">
                          <span className={`w-14 shrink-0 font-semibold tabular-nums ${tokens.accentText}`}>
                            {item.time}
                          </span>
                          <span className={tokens.bodyColor}>{item.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (sectionKey === 'gallery') {
          return wrapInteractive(
            <section
              className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
            >
              <div className="mx-auto max-w-5xl">
                <StyleSectionHeader
                  visualStyle={visualStyle}
                  tokens={tokens}
                  eyebrow="Khoảnh Khắc Hạnh Phúc"
                  title={isBirthday ? 'Khoảnh Khắc Đáng Nhớ' : 'Album Ảnh Cưới'}
                  subtitle="Chạm vào từng bức ảnh để xem kích thước đầy đủ"
                  isMobileFrame={isMobileFrame}
                  customAccentColor={customDesign?.customAccentColor}
                  sectionIndex="03"
                />

                <div className={`mt-7 grid ${galleryGridClass}`}>
                  {card.gallery.map((photoUrl, idx) => {
                    const isArchAlt =
                      (visualStyle === 'imperial-royal' || visualStyle === 'architectural-arch') &&
                      idx % 2 === 1;
                    const polaroidTilt =
                      visualStyle === 'editorial-newspaper' || visualStyle === 'botanical-garden'
                        ? idx % 2 === 0
                          ? '-rotate-2 bg-white p-2 pb-6 shadow-lg'
                          : 'rotate-2 bg-white p-2 pb-6 shadow-lg'
                        : '';
                    const specialFrame =
                      visualStyle === 'anime-manga'
                        ? 'border-2 border-[#4C1D42] shadow-[4px_4px_0_#EC4899]'
                        : visualStyle === 'chibi-kawaii'
                          ? 'border-2 border-dashed border-[#FB7185] p-1'
                          : visualStyle === 'genz-y2k'
                            ? 'border-2 border-[#22D3EE]/55 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                            : '';
                    return (
                      <motion.button
                        key={`${photoUrl}-${idx}`}
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        onClick={() => setLightboxIndex(idx)}
                        className={`group relative cursor-pointer overflow-hidden ${
                          isArchAlt ? 'rounded-full' : styleTokens.galleryItemRadiusClass
                        } border ${tokens.cardBorder} ${tokens.cardBg} shadow-sm ${polaroidTilt} ${specialFrame} ${
                          visualStyle === 'gala-cinema'
                            ? 'aspect-[16/11]'
                            : idx === 0 || idx === 3
                              ? 'aspect-[4/5]'
                              : 'aspect-square'
                        }`}
                      >
                        <img
                          src={photoUrl}
                          alt={`Ảnh cưới ${idx + 1}`}
                          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                            visualStyle === 'chibi-kawaii' ? 'rounded-2xl' : ''
                          }`}
                        />
                        {visualStyle === 'editorial-newspaper' && (
                          <span className="absolute bottom-1 right-2.5 font-mono text-[9px] font-bold text-[#1F1F1F]/70">
                            #{String(idx + 1).padStart(2, '0')}
                          </span>
                        )}
                        <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/15" />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        }

        if (sectionKey === 'rsvp') {
          return wrapInteractive(
            <section className={sectionPadClass}>
              <div className={`mx-auto grid max-w-5xl ${twoColClass} gap-6 sm:gap-8`}>
                <div
                  className={`min-w-0 ${styleTokens.cardRadiusClass} border ${tokens.cardBorder} ${tokens.cardBg} ${cardPadClass} shadow-sm`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className={`h-5 w-5 shrink-0 ${tokens.accentText}`} />
                    <h2
                      className={`font-serif font-semibold ${tokens.headingColor} ${
                        isMobileFrame ? 'text-xl' : 'text-xl sm:text-2xl'
                      }`}
                    >
                      Xác Nhận Tham Dự (RSVP)
                    </h2>
                  </div>
                  <p className={`mt-1.5 text-xs leading-relaxed ${tokens.mutedColor}`}>
                    Vui lòng phản hồi trước ngày cưới để hai gia đình đón tiếp bạn chu đáo nhất.
                  </p>

                  {rsvpToast && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{rsvpToast}</span>
                    </div>
                  )}

                  {rsvpError && (
                    <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
                      {rsvpError}
                    </div>
                  )}

                  <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-3.5">
                    <div>
                      <label className={`mb-1.5 block text-xs font-medium ${tokens.headingColor}`}>
                        Họ và tên khách mời *
                      </label>
                      <input
                        type="text"
                        required
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Ví dụ: Nguyễn Minh Tuấn"
                        className={fieldClass}
                      />
                    </div>

                    <div>
                      <label className={`mb-1.5 block text-xs font-medium ${tokens.headingColor}`}>
                        Số điện thoại (Zalo)
                      </label>
                      <input
                        type="tel"
                        value={rsvpPhone}
                        onChange={(e) => setRsvpPhone(e.target.value)}
                        placeholder="0912 xxx xxx"
                        className={fieldClass}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('attending')}
                        className={`cursor-pointer rounded-xl border px-2 py-2.5 text-center text-xs font-semibold transition ${
                          rsvpStatus === 'attending'
                            ? `${tokens.accentBg} border-transparent ${tokens.buttonTextOnAccent} shadow-sm`
                            : `${tokens.inputBorder} ${tokens.inputBg} ${tokens.mutedColor} hover:border-[#C5A059]`
                        }`}
                      >
                        Sẽ tham dự
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`cursor-pointer rounded-xl border px-2 py-2.5 text-center text-xs font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#1F1F1F] bg-[#1F1F1F] text-white shadow-sm'
                            : `${tokens.inputBorder} ${tokens.inputBg} ${tokens.mutedColor} hover:border-[#C5A059]`
                        }`}
                      >
                        Rất tiếc bận việc
                      </button>
                    </div>

                    <div className={`grid ${formTwoColClass} gap-3`}>
                      <div className="min-w-0">
                        <label className={`mb-1.5 block text-xs font-medium ${tokens.headingColor}`}>
                          Số người tham dự
                        </label>
                        <select
                          value={rsvpGuests}
                          disabled={rsvpStatus === 'declined'}
                          onChange={(e) => setRsvpGuests(Number(e.target.value))}
                          className={`${fieldClass} disabled:opacity-50`}
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n} người
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="min-w-0">
                        <label className={`mb-1.5 block text-xs font-medium ${tokens.headingColor}`}>
                          Bạn là khách của
                        </label>
                        <select
                          value={rsvpSide}
                          onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                          className={fieldClass}
                        >
                          <option value="groom">
                            {isBirthday ? 'Bạn bè / Đồng nghiệp' : 'Khách Nhà Trai'}
                          </option>
                          <option value="bride">
                            {isBirthday ? 'Gia đình / Người thân' : 'Khách Nhà Gái'}
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={`mb-1.5 block text-xs font-medium ${tokens.headingColor}`}>
                        Ghi chú thêm (ăn chay, đi cùng gia đình...)
                      </label>
                      <input
                        type="text"
                        value={rsvpNote}
                        onChange={(e) => setRsvpNote(e.target.value)}
                        placeholder={
                          isBirthday
                            ? `Nhắn gửi tới ${card.groom.shortName}...`
                            : 'Nhắn gửi tới cô dâu chú rể...'
                        }
                        className={fieldClass}
                      />
                    </div>

                    <button
                      type="submit"
                      style={
                        customDesign?.customAccentColor
                          ? { backgroundColor: customDesign.customAccentColor, color: '#FFFFFF' }
                          : undefined
                      }
                      className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full ${tokens.accentBg} ${tokens.accentBgHover} py-3 text-sm font-semibold ${tokens.buttonTextOnAccent} shadow-md transition`}
                    >
                      <Send className="h-4 w-4 shrink-0" />
                      <span>Gửi Xác Nhận Tham Dự</span>
                    </button>
                  </form>
                </div>

                <div
                  className={`min-w-0 ${styleTokens.cardRadiusClass} border ${tokens.cardBorder} ${tokens.cardBg} ${cardPadClass} shadow-sm`}
                >
                  <div className="flex items-center gap-2.5">
                    <MessageCircleHeart className={`h-5 w-5 shrink-0 ${tokens.accentText}`} />
                    <h2
                      className={`font-serif font-semibold ${tokens.headingColor} ${
                        isMobileFrame ? 'text-xl' : 'text-xl sm:text-2xl'
                      }`}
                    >
                      {isBirthday ? 'Sổ Lưu Bút Chúc Mừng Sinh Nhật' : 'Sổ Lưu Bút Chúc Phúc'}
                    </h2>
                  </div>
                  <p className={`mt-1.5 text-xs leading-relaxed ${tokens.mutedColor}`}>
                    {isBirthday
                      ? `Gửi lời chúc tuổi mới thật ý nghĩa đến ${card.groom.shortName}.`
                      : `Gửi lời chúc ngọt ngào lưu giữ làm kỷ niệm cho ${card.groom.shortName} & ${card.bride.shortName}.`}
                  </p>

                  {wishToast && (
                    <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{wishToast}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmitWish} className="mt-4 space-y-3">
                    <div className={`grid ${formTwoColClass} gap-3`}>
                      <input
                        type="text"
                        required
                        value={wishAuthor}
                        onChange={(e) => setWishAuthor(e.target.value)}
                        placeholder="Tên của bạn *"
                        className={fieldClass}
                      />
                      <input
                        type="text"
                        value={wishRelation}
                        onChange={(e) => setWishRelation(e.target.value)}
                        placeholder="Vai trò (vd: Bạn đại học)"
                        className={fieldClass}
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={wishMessage}
                      onChange={(e) => setWishMessage(e.target.value)}
                      placeholder="Viết lời chúc hạnh phúc gửi hai bạn..."
                      className={`${fieldClass} resize-none`}
                    />
                    <button
                      type="submit"
                      className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition ${
                        tokens.isDark
                          ? 'bg-[#C5A059] text-[#121824] hover:bg-[#D5B26E]'
                          : 'bg-[#1F1F1F] text-white hover:bg-[#333333]'
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>Gửi Lời Chúc Phúc</span>
                    </button>
                  </form>

                  <div className="mt-5 max-h-72 space-y-3 overflow-y-auto pr-1">
                    {wishes.map((wish) => (
                      <div
                        key={wish.id}
                        className={`rounded-2xl border ${tokens.cardBorder} ${tokens.wishItemBg} p-3.5`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className={`text-xs font-semibold ${tokens.headingColor}`}>
                            {wish.authorName}
                          </span>
                          <span className={`text-[10px] ${tokens.mutedColor}`}>
                            {wish.relationship} • {formatRelativeDateVi(wish.createdAt)}
                          </span>
                        </div>
                        <p className={`mt-1.5 text-xs leading-relaxed ${tokens.bodyColor}`}>
                          “{wish.message}”
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (sectionKey === 'gift') {
          return wrapInteractive(
            <section
              className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
            >
              <div
                className={`relative mx-auto max-w-2xl overflow-hidden ${styleSurfaceClass} ${
                  isMobileFrame ? 'p-5' : 'p-6 sm:p-8'
                } text-center`}
              >
                <StyleCardDecor visualStyle={visualStyle} variant="gift" />
                <div
                  className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${tokens.badgeBg} ${tokens.accentText}`}
                >
                  <Gift className="h-6 w-6" />
                </div>
                <h2
                  className={`mt-4 font-serif font-semibold ${tokens.headingColor} ${
                    isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {isBirthday ? 'Gửi Quà Sinh Nhật (VietQR)' : 'Hộp Mừng Cưới Điện Tử'}
                </h2>
                <p className={`mx-auto mt-2 max-w-md text-xs leading-relaxed ${tokens.mutedColor}`}>
                  {isBirthday
                    ? `Nếu bạn ở xa hoặc chưa thể tới dự tiệc trực tiếp, bạn vẫn có thể gửi lời chúc và quà sinh nhật tới ${card.groom.shortName} qua mã VietQR bên dưới.`
                    : 'Nếu bạn ở xa hoặc chưa thể sắp xếp tham dự trực tiếp, bạn vẫn có thể gửi lời chúc và quà mừng cưới đến Cô dâu & Chú rể qua mã VietQR bên dưới.'}
                </p>
                <button
                  type="button"
                  onClick={() => setIsGiftModalOpen(true)}
                  style={
                    customDesign?.customAccentColor
                      ? { backgroundColor: customDesign.customAccentColor, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full ${tokens.accentBg} ${tokens.accentBgHover} px-6 py-3 text-xs font-semibold ${tokens.buttonTextOnAccent} shadow-md transition sm:px-7 sm:text-sm`}
                >
                  <Gift className="h-4 w-4" />
                  <span>
                    {isBirthday ? 'Mở Hộp Quà Sinh Nhật (VietQR)' : 'Mở Hộp Mừng Cưới (VietQR)'}
                  </span>
                </button>
              </div>
            </section>
          );
        }

        return null;
      })}

      {/* FOOTER */}
      <footer className={`px-4 py-10 text-center ${tokens.footerBg} ${tokens.footerText}`}>
        <p className="font-serif text-xl italic">
          {isBirthday
            ? `Happy Birthday ${card.groom.shortName}`
            : `${card.groom.shortName} & ${card.bride.shortName}`}
        </p>
        <p className="mt-1 text-xs opacity-75">
          {isBirthday
            ? 'Cảm ơn sự hiện diện và những lời chúc sinh nhật ấm áp từ bạn!'
            : 'Cảm ơn sự hiện diện và lời chúc phúc của Quý khách!'}
        </p>
        {!(isVipCard && card.hideBranding) && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] opacity-85">
            <span>
              {isVipCard ? 'Thiệp điện tử thiết kế tại' : 'Thiệp điện tử miễn phí tạo bởi'}
            </span>
            <Link to="/" className="font-semibold text-[#E8CFA0] underline-offset-2 hover:underline">
              Thiệp 2T
            </Link>
          </div>
        )}
      </footer>

      {/* Digital Gift Modal */}
      <DigitalGiftModal
        isOpen={isGiftModalOpen}
        onClose={() => setIsGiftModalOpen(false)}
        bankGroom={card.bankGroom}
        bankBride={card.bankBride}
        groomShortName={card.groom.shortName}
        brideShortName={card.bride.shortName}
        themeId={card.themeId}
      />

      {/* Photo Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && card.gallery[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Đóng xem ảnh"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(
                  (lightboxIndex - 1 + card.gallery.length) % card.gallery.length
                );
              }}
              className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
              aria-label="Ảnh trước"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.img
              key={card.gallery[lightboxIndex]}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={card.gallery[lightboxIndex]}
              alt={`Ảnh cưới ${lightboxIndex + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex + 1) % card.gallery.length);
              }}
              className="absolute right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
              aria-label="Ảnh tiếp theo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-5 rounded-full bg-white/10 px-4 py-1 text-xs text-white/90">
              {lightboxIndex + 1} / {card.gallery.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
