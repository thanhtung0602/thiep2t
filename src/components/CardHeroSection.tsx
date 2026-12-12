import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Heart, Music, Sparkles, Star } from 'lucide-react';
import { CanvasElement, WeddingCardData } from '../types/wedding';
import { CardVisualStyle } from '../utils/cardDesignSystem';
import { CanvasElementsLayer, DIY_DRAG_MIME } from './CanvasElementsLayer';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { ThemeVisualTokens } from './ThemeTokens';

export interface HeroCanvasOverlayProps {
  interactive?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onMoveElement?: (id: string, x: number, y: number) => void;
  onResizeElement?: (id: string, scale: number) => void;
  onUpdateElement?: (id: string, patch: Partial<CanvasElement>) => void;
  onDropNewElement?: (
    payload: Omit<CanvasElement, 'id' | 'x' | 'y'>,
    x: number,
    y: number
  ) => void;
  onDeleteElement?: (id: string) => void;
}

interface CardHeroSectionProps {
  card: WeddingCardData;
  tokens: ThemeVisualTokens;
  visualStyle: CardVisualStyle;
  isVipCard: boolean;
  isPreview: boolean;
  isMobileFrame: boolean;
  canvasOverlay?: HeroCanvasOverlayProps;
  blockControls?: InteractiveBlockControls;
}

export const CardHeroSection: React.FC<CardHeroSectionProps> = ({
  card,
  tokens,
  visualStyle,
  isVipCard,
  isPreview,
  isMobileFrame,
  canvasOverlay,
  blockControls,
}) => {
  const topOffset = isPreview ? '-mt-14' : '';
  const secondaryPhoto = card.gallery[1] || card.bride.avatarUrl || card.heroPhotoUrl;

  const FreeWatermark = !isVipCard ? (
    <div className="mb-3 flex justify-center">
      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1 text-[10px] font-medium text-white/95 backdrop-blur-sm">
        Thiệp 2T • Bản Miễn Phí
      </span>
    </div>
  ) : null;

  const renderHeroBody = () => {
  // 1. EDITORIAL / VOGUE NEWSPAPER HERO
  if (visualStyle === 'editorial-newspaper') {
    return (
      <section
        className={`relative ${topOffset} ${tokens.pageBg} ${tokens.headingColor} border-b-2 border-current/20 px-4 pb-14 pt-16 sm:px-8 sm:pt-20`}
      >
        <div className="mx-auto max-w-2xl text-center">
          {!isVipCard && (
            <p className="mb-2 text-[10px] font-medium uppercase tracking-widest opacity-60">
              Thiệp 2T • Bản Miễn Phí
            </p>
          )}
          <div className="border-y-2 border-current py-2">
            <p className="text-[9px] font-bold uppercase tracking-[0.34em]">
              THE WEDDING JOURNAL • EDITION 2027
            </p>
          </div>
          <div className="mt-1.5 flex items-center justify-between border-b border-current/30 pb-2 text-[9px] font-semibold uppercase tracking-[0.18em] opacity-75">
            <span>{card.templateName}</span>
            <span>{card.weddingDateDisplay}</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mt-6"
          >
            <h1
              className={`font-serif font-bold tracking-tight ${
                isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-6xl'
              }`}
            >
              {card.groom.shortName} <span className="font-normal italic">&amp;</span>{' '}
              {card.bride.shortName}
            </h1>
            <p className={`mt-2 text-xs uppercase tracking-[0.22em] ${tokens.mutedColor}`}>
              Chính Thức Về Chung Một Nhà • {card.weddingTimeDisplay}
            </p>
          </motion.div>

          <div className="mx-auto mt-6 max-w-md border-2 border-current bg-white p-2 shadow-md">
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src={card.heroPhotoUrl}
                alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                className={`h-full w-full object-cover ${
                  card.themeId === 'monochrome-noir' ? 'grayscale-[25%] contrast-105' : ''
                }`}
              />
            </div>
            <div className="mt-2 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-widest text-[#1F1F1F]">
              <span>TRÂN TRỌNG KÍNH MỜI</span>
              <span>{card.lunarDateDisplay}</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. IMPERIAL ROYAL / VIETNAMESE SONG HỶ ARCH HERO
  if (visualStyle === 'imperial-royal') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-[#5B0B10] px-4 pb-16 pt-16 text-center text-[#FAF3E6] sm:px-8 sm:pt-20`}
      >
        <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#D4AF37]/40" />
        {isVipCard && (
          <div className="pointer-events-none absolute inset-5 rounded-xl border border-[#D4AF37]/20" />
        )}

        <div className="relative z-10 mx-auto max-w-xl">
          {FreeWatermark}
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37] bg-[#8B1E24] font-serif text-2xl font-bold text-[#F3D999] shadow-lg">
            囍
          </div>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#E8CFA0]">
            {isVipCard ? 'LỄ THÀNH HÔN • SONG HỶ LÂM MÔN' : 'THÔNG TIN LỄ CƯỚI'}
          </p>

          <div className="mx-auto mt-5 max-w-[260px] overflow-hidden rounded-t-full border-2 border-[#D4AF37]/80 bg-[#3D080B] p-1.5 shadow-2xl sm:max-w-[300px]">
            <div className="aspect-[3/3.8] overflow-hidden rounded-t-full">
              <img
                src={card.heroPhotoUrl}
                alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <h1
            className={`mt-6 font-serif font-semibold text-[#FFF7EA] ${
              isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
            }`}
          >
            {card.groom.shortName} <span className="text-[#E8CFA0]">&amp;</span>{' '}
            {card.bride.shortName}
          </h1>
          <p className="mt-2 text-xs font-medium tracking-wider text-[#E8CFA0] sm:text-sm">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
          <p className="mt-1 text-[11px] italic text-[#FAF3E6]/75">({card.lunarDateDisplay})</p>
        </div>
      </section>
    );
  }

  // 3. ARCHITECTURAL ARCH / MEDITERRANEAN WINDOW HERO
  if (visualStyle === 'architectural-arch') {
    return (
      <section
        className={`relative ${topOffset} ${tokens.sectionAltBg} px-4 pb-16 pt-16 text-center sm:px-8 sm:pt-20`}
      >
        <div className="mx-auto max-w-xl">
          {FreeWatermark}
          <p className={`text-[10px] font-semibold uppercase tracking-[0.28em] ${tokens.accentText}`}>
            THE WEDDING INVITATION OF
          </p>
          <h1
            className={`mt-2 font-serif italic font-semibold ${tokens.headingColor} ${
              isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-6xl'
            }`}
          >
            {card.groom.shortName}{' '}
            <span className={`font-normal ${tokens.accentText}`}>&amp;</span> {card.bride.shortName}
          </h1>

          <div className="relative mx-auto mt-6 max-w-[270px] sm:max-w-[320px]">
            <div
              className={`overflow-hidden rounded-t-full rounded-b-2xl border-2 ${tokens.accentBorder} bg-white p-2 shadow-xl`}
            >
              <div className="aspect-[3/4] overflow-hidden rounded-t-full rounded-b-xl">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            {isVipCard && (
              <div
                className={`mx-auto -mt-5 relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white ${tokens.sealBg} text-xs font-serif font-bold text-white shadow-lg`}
              >
                {card.groom.shortName.charAt(0)}&amp;{card.bride.shortName.charAt(0)}
              </div>
            )}
          </div>

          <p className={`mt-4 text-xs font-semibold tracking-wider ${tokens.headingColor} sm:text-sm`}>
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
          <p className={`mt-1 text-[11px] italic ${tokens.mutedColor}`}>({card.lunarDateDisplay})</p>
        </div>
      </section>
    );
  }

  // 4. BOTANICAL GARDEN / TILTED POSTCARDS HERO
  if (visualStyle === 'botanical-garden') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden ${tokens.pageBg} px-4 pb-16 pt-16 text-center sm:px-8 sm:pt-20`}
      >
        {/* Subtle Botanical Corner SVG */}
        <svg
          viewBox="0 0 120 120"
          className="pointer-events-none absolute left-0 top-0 h-28 w-28 opacity-20"
          fill="none"
        >
          <path d="M10 10C45 15 70 40 75 78C45 68 20 45 10 10Z" fill="#5F6F52" />
          <path d="M22 65C48 62 68 78 82 104C54 102 32 88 22 65Z" fill="#84A98C" />
        </svg>

        <div className="relative z-10 mx-auto max-w-xl">
          {FreeWatermark}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full ${tokens.badgeBg} ${tokens.badgeText} px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em]`}
          >
            <Sparkles className="h-3 w-3" /> Save The Date
          </span>

          {/* Stacked Tilted Postcards */}
          <div className="relative mx-auto mt-7 flex max-w-[310px] items-center justify-center -space-x-6 py-2">
            <div className="aspect-[3/4] w-[54%] -rotate-6 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="aspect-[3/4] w-[48%] translate-y-3 rotate-6 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl">
              <img
                src={secondaryPhoto}
                alt={card.bride.shortName}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <h1
            className={`mt-7 font-serif italic font-semibold ${tokens.headingColor} ${
              isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
            }`}
          >
            {card.groom.shortName} &amp; {card.bride.shortName}
          </h1>
          <p className={`mt-2 text-xs font-medium ${tokens.accentText} sm:text-sm`}>
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
          <p className={`mt-1 text-[11px] italic ${tokens.mutedColor}`}>({card.lunarDateDisplay})</p>
        </div>
      </section>
    );
  }

  // 5. CHIBI KAWAII / STICKER WASHI TAPE HERO
  if (visualStyle === 'chibi-kawaii') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FFFBEB] via-[#FCE7F3]/60 to-[#FFFDF4] px-4 pb-16 pt-16 text-center text-[#3F2E1E] sm:px-8 sm:pt-20`}
      >
        <div className="mx-auto max-w-lg">
          {FreeWatermark}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE4E6] px-4 py-1 text-[11px] font-bold text-[#E11D48] shadow-sm">
            <Heart className="h-3 w-3 fill-current" /> Chốt đơn về chung một nhà! 💍
          </span>

          <div className="relative mx-auto mt-6 max-w-sm rounded-3xl border-2 border-dashed border-[#FB7185] bg-white p-3 shadow-[6px_6px_0_rgba(244,63,94,0.18)]">
            <div className="pointer-events-none absolute -left-3 -top-2 h-5 w-16 -rotate-12 rounded-sm bg-[#FDA4AF]/75" />
            <div className="pointer-events-none absolute -right-3 -top-2 h-5 w-16 rotate-12 rounded-sm bg-[#93C5FD]/75" />
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <h1
            className={`mt-6 font-sans font-extrabold tracking-tight text-[#BE123C] ${
              isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-5xl'
            }`}
          >
            {card.groom.shortName} <span className="text-[#F43F5E]">♡</span> {card.bride.shortName}
          </h1>
          <p className="mt-2 inline-block rounded-full bg-white px-4 py-1 text-xs font-semibold text-[#3F2E1E] shadow-sm">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
          <p className="mt-1.5 text-[11px] text-[#7A6855]">({card.lunarDateDisplay})</p>
        </div>
      </section>
    );
  }

  // 6. ANIME & MANGA HERO
  if (visualStyle === 'anime-manga') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#3B82F6]/20 via-[#FFE4F1] to-[#FFF5F9] px-4 pb-16 pt-16 text-center text-[#4C1D42] sm:px-8 sm:pt-20`}
      >
        <div className="mx-auto max-w-xl">
          {FreeWatermark}
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-[#4C1D42] bg-white px-3.5 py-1 text-[10px] font-black uppercase tracking-widest text-[#DB2777] shadow-[3px_3px_0_#4C1D42]">
            <Music className="h-3 w-3" />
            <span>CHAPTER 01 • OUR WEDDING</span>
          </div>

          <div className="mx-auto mt-5 max-w-md overflow-hidden rounded-2xl border-2 border-[#4C1D42] bg-white p-2 shadow-[6px_6px_0_#EC4899]">
            <div className="aspect-[4/3] overflow-hidden rounded-xl">
              <img
                src={card.heroPhotoUrl}
                alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <h1
            className={`mt-6 font-serif font-bold text-[#4C1D42] ${
              isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
            }`}
          >
            {card.groom.shortName} <span className="text-[#EC4899]">✦</span> {card.bride.shortName}
          </h1>
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#DB2777] sm:text-sm">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
          <p className="mt-1 text-[11px] text-[#8E5B80]">({card.lunarDateDisplay})</p>
        </div>
      </section>
    );
  }

  // 7. GEN Z Y2K CYBER HOLOGRAM HERO
  if (visualStyle === 'genz-y2k') {
    return (
      <section
        className={`relative ${topOffset} overflow-hidden bg-gradient-to-br from-[#190D33] via-[#2E1065] to-[#701A75] px-4 pb-16 pt-16 text-center text-white sm:px-8 sm:pt-20`}
      >
        <div className="relative z-10 mx-auto max-w-xl">
          {FreeWatermark}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/60 bg-[#22D3EE]/15 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#A3E635]">
            <Star className="h-3 w-3 fill-current" /> Y2K WEDDING EDITION 2027
          </span>

          <div className="mx-auto mt-6 flex h-56 w-56 items-center justify-center rounded-full bg-gradient-to-tr from-[#22D3EE] via-[#F472B6] to-[#A3E635] p-1.5 shadow-[0_0_40px_rgba(244,114,182,0.5)] sm:h-64 sm:w-64">
            <div className="h-full w-full overflow-hidden rounded-full border-4 border-[#190D33]">
              <img
                src={card.heroPhotoUrl}
                alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <h1
            className={`mt-6 font-sans font-black tracking-tight text-[#FDF4FF] ${
              isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
            }`}
          >
            {card.groom.shortName} <span className="text-[#FF3D9A]">×</span> {card.bride.shortName}
          </h1>
          <p className="mt-2 text-xs font-semibold tracking-widest text-[#22D3EE] sm:text-sm">
            {card.weddingDateDisplay} • {card.weddingTimeDisplay}
          </p>
          <p className="mt-1 text-[11px] text-[#E9D5FF]/80">({card.lunarDateDisplay})</p>
        </div>
      </section>
    );
  }

  // 8. GALA CINEMA / DARK LUXURY / GLASS BLUR HERO (default deluxe cinematic cover)
  return (
    <section
      className={`relative ${topOffset} ${
        isMobileFrame
          ? isVipCard
            ? 'min-h-[490px]'
            : 'min-h-[410px]'
          : isVipCard
            ? 'min-h-[540px] sm:min-h-[680px]'
            : 'min-h-[440px] sm:min-h-[540px]'
      } flex items-end justify-center overflow-hidden`}
    >
      <motion.img
        src={card.heroPhotoUrl}
        alt={`${card.groom.shortName} và ${card.bride.shortName}`}
        initial={isVipCard ? { scale: 1.08 } : false}
        animate={isVipCard ? { scale: 1 } : undefined}
        transition={{ duration: 6, ease: 'easeOut' }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className={`absolute inset-0 bg-gradient-to-b ${tokens.heroOverlay}`} />

      {isVipCard ? (
        <>
          <div
            className={`pointer-events-none absolute rounded-2xl border border-[#E8CFA0]/55 ${
              isMobileFrame ? 'inset-3' : 'inset-3.5 sm:inset-6'
            }`}
          />
          <div
            className={`pointer-events-none absolute rounded-xl border border-[#E8CFA0]/25 ${
              isMobileFrame ? 'inset-4.5' : 'inset-5 sm:inset-8'
            }`}
          />
          <div className="pointer-events-none absolute left-1/2 top-6 z-10 -translate-x-1/2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8CFA0]/50 bg-black/35 px-3.5 py-1 text-[10px] font-semibold tracking-[0.22em] text-[#E8CFA0] backdrop-blur-md">
              <Crown className="h-3 w-3" />
              {card.groom.shortName.charAt(0)} &amp; {card.bride.shortName.charAt(0)}
            </span>
          </div>
        </>
      ) : (
        <div className="pointer-events-none absolute left-1/2 top-4 z-10 -translate-x-1/2">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-3 py-1 text-[10px] font-medium text-white/90 backdrop-blur-sm">
            Thiệp 2T • Bản Miễn Phí
          </span>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className={`relative z-10 mx-auto max-w-2xl text-center text-white ${
          isMobileFrame ? 'px-5 pb-12 pt-20' : 'px-5 pb-14 pt-24 sm:px-6'
        }`}
      >
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.24em] backdrop-blur-sm sm:px-4 sm:text-[11px]">
          <Sparkles className="h-3 w-3 text-[#E8CFA0]" />
          <span>{isVipCard ? 'Trân Trọng Kính Mời' : 'Save The Date'}</span>
        </div>

        <h1
          className={`mt-2 font-serif font-semibold leading-tight tracking-tight text-white drop-shadow-sm ${
            isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-6xl'
          }`}
        >
          {card.groom.shortName}
          <span className="mx-2 font-normal italic text-[#E8CFA0] sm:mx-3">&amp;</span>
          {card.bride.shortName}
        </h1>

        <p
          className={`mt-3 font-medium tracking-wide text-[#FAF3E6] ${
            isMobileFrame ? 'text-xs' : 'text-sm sm:text-base'
          }`}
        >
          {card.weddingDateDisplay} • {card.weddingTimeDisplay}
        </p>
        <p className="mt-1 text-[11px] italic text-white/80 sm:text-xs">
          ({card.lunarDateDisplay})
        </p>
      </motion.div>
    </section>
  );
  };

  const heroWrapRef = React.useRef<HTMLDivElement | null>(null);

  const handleHeroDrop = (e: React.DragEvent) => {
    if (!canvasOverlay?.interactive) return;
    const raw = e.dataTransfer.getData(DIY_DRAG_MIME);
    if (!raw) return;
    e.preventDefault();
    const rect = heroWrapRef.current?.getBoundingClientRect();
    const x =
      rect && rect.width > 0
        ? Math.max(6, Math.min(94, Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10))
        : 50;
    const y =
      rect && rect.height > 0
        ? Math.max(6, Math.min(94, Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10))
        : 35;
    try {
      const parsed = JSON.parse(raw) as Omit<CanvasElement, 'id' | 'x' | 'y'>;
      canvasOverlay.onDropNewElement?.(parsed, x, y);
    } catch {
      // Ignore invalid payload
    }
  };

  return (
    <div
      ref={heroWrapRef}
      onDragOver={(e) => {
        if (canvasOverlay?.interactive && e.dataTransfer.types.includes(DIY_DRAG_MIME)) {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }
      }}
      onDrop={handleHeroDrop}
      className="relative"
    >
      <InteractiveSectionBlock
        blockId="hero"
        label="Ô Bìa Thiệp"
        transform={card.customDesign?.heroTransform}
        controls={blockControls}
      >
        {renderHeroBody()}
      </InteractiveSectionBlock>
      <CanvasElementsLayer
        elements={card.customDesign?.canvasElements || []}
        interactive={Boolean(canvasOverlay?.interactive)}
        selectedId={canvasOverlay?.selectedId}
        onSelect={canvasOverlay?.onSelect}
        onMoveElement={canvasOverlay?.onMoveElement}
        onResizeElement={canvasOverlay?.onResizeElement}
        onUpdateElement={canvasOverlay?.onUpdateElement}
        onDropNewElement={canvasOverlay?.onDropNewElement}
        onDeleteElement={canvasOverlay?.onDeleteElement}
      />
    </div>
  );
};
