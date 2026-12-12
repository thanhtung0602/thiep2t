import React from 'react';
import { motion } from 'framer-motion';
import { Cake, Crown, Disc3, Heart, Music, Sparkles, Star } from 'lucide-react';
import { CanvasElement, WeddingCardData } from '../types/wedding';
import { CardVisualStyle, isBirthdayCard } from '../utils/cardDesignSystem';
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

const VipCornerBrackets: React.FC<{ color?: string; insetClass?: string }> = ({
  color = 'border-[#E2C275]',
  insetClass = 'inset-4',
}) => (
  <div className={`pointer-events-none absolute ${insetClass} z-10`}>
    <span className={`absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 ${color}`} />
    <span className={`absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 ${color}`} />
    <span className={`absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 ${color}`} />
    <span className={`absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 ${color}`} />
  </div>
);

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
  const monogram = `${card.groom.shortName.charAt(0)} & ${card.bride.shortName.charAt(0)}`;

  const FreeWatermark = !isVipCard ? (
    <div className="mb-3 flex justify-center">
      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1 text-[10px] font-medium text-white/95 backdrop-blur-sm">
        Thiệp 2T • Bản Miễn Phí
      </span>
    </div>
  ) : null;

  const renderHeroBody = () => {
    const isBday = isBirthdayCard(card) || visualStyle === 'birthday-party' || visualStyle === 'birthday-luxury';
    const bdayAge = card.customDesign?.birthdayAge || card.groom.roleTitle || 'Happy Birthday';

    // BIRTHDAY PARTY HERO (Pastel / Kids / Garden Birthday)
    if (isBday && (visualStyle === 'birthday-party' || !isVipCard)) {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FFF6F9] via-[#FFFDF7] to-[#FEF3C7]/45 px-4 pb-16 pt-16 text-center text-[#3D2332] sm:px-8 sm:pt-20`}
        >
          {/* Decorative Pastel Balloons & Confetti */}
          <div className="pointer-events-none absolute -left-8 top-10 h-28 w-20 rounded-full bg-[#FDA4AF]/35 blur-[1px]" />
          <div className="pointer-events-none absolute -right-8 top-16 h-28 w-20 rounded-full bg-[#FDE047]/40 blur-[1px]" />

          <div className="relative z-10 mx-auto max-w-xl">
            {FreeWatermark}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F472B6]/40 bg-white/90 px-4 py-1 text-[10px] font-extrabold uppercase tracking-[0.26em] text-[#DB2777] shadow-sm">
              <Cake className="h-3.5 w-3.5" />
              <span>HAPPY BIRTHDAY • {bdayAge}</span>
            </div>

            <div className="relative mx-auto mt-6 max-w-[265px] sm:max-w-[310px]">
              <div className="overflow-hidden rounded-t-full rounded-b-3xl border-4 border-white bg-white p-1.5 shadow-2xl ring-2 ring-[#F472B6]/30">
                <div className="aspect-[3/3.6] overflow-hidden rounded-t-full rounded-b-2xl">
                  <img
                    src={card.heroPhotoUrl}
                    alt={card.groom.fullName}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="relative z-20 mx-auto -mt-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-lg">
                <Sparkles className="h-3 w-3" />
                <span>{bdayAge}</span>
              </div>
            </div>

            <h1
              className={`mt-5 font-serif font-bold tracking-tight text-[#4C1D3D] ${
                isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
              }`}
            >
              {card.groom.shortName}
            </h1>
            <p className="mt-2 text-xs font-semibold tracking-wider text-[#BE185D] sm:text-sm">
              {card.weddingDateDisplay} • {card.weddingTimeDisplay}
            </p>
            <p className="mt-1 text-[11px] italic text-[#7B5A6E]">{card.lunarDateDisplay}</p>
          </div>
        </section>
      );
    }

    // BIRTHDAY VIP LUXURY GALA / COUTURE / NEON HERO
    if (isBday) {
      const isY2kBday = card.themeId === 'genz-y2k-pop';
      const isDarkBday = card.themeId === 'midnight-velvet' || isY2kBday;
      return (
        <section
          className={`relative ${topOffset} overflow-hidden px-4 pb-16 pt-16 text-center sm:px-8 sm:pt-20 ${
            isY2kBday
              ? 'bg-gradient-to-br from-[#120726] via-[#2A0E59] to-[#58105C] text-white'
              : isDarkBday
                ? 'bg-gradient-to-b from-[#0E1426] via-[#090D18] to-[#05070D] text-[#FAF3E6]'
                : 'bg-gradient-to-b from-[#FCF7F2] via-[#FAF1EB] to-[#F4E6DD] text-[#3D252B]'
          }`}
        >
          <div
            className={`pointer-events-none absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full blur-[95px] ${
              isY2kBday ? 'bg-[#FF3D9A]/30' : 'bg-[#E5C158]/25'
            }`}
          />
          <VipCornerBrackets
            color={isY2kBday ? 'border-[#22D3EE]' : 'border-[#E2C275]'}
            insetClass="inset-4 sm:inset-6"
          />

          <div className="relative z-10 mx-auto max-w-xl">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1 text-[10px] font-bold uppercase tracking-[0.28em] backdrop-blur-md ${
                isY2kBday
                  ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE]'
                  : isDarkBday
                    ? 'border-[#F2D68A]/55 bg-black/40 text-[#F5DFA9]'
                    : 'border-[#C5A059]/50 bg-white/85 text-[#8F6E2C]'
              }`}
            >
              <Crown className="h-3 w-3" />
              <span>BIRTHDAY GALA • {bdayAge}</span>
            </div>

            <div className="relative mx-auto mt-6 max-w-[270px] sm:max-w-[310px]">
              <div
                className={`overflow-hidden rounded-t-full border-2 p-2 shadow-2xl ${
                  isY2kBday
                    ? 'border-[#FF3D9A] bg-[#140A29]'
                    : isDarkBday
                      ? 'border-[#E2C275] bg-[#0B1020]'
                      : 'border-[#C5A059] bg-white'
                }`}
              >
                <div className="aspect-[3/3.7] overflow-hidden rounded-t-full">
                  <motion.img
                    src={card.heroPhotoUrl}
                    alt={card.groom.fullName}
                    initial={{ scale: 1.06 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 4, ease: 'easeOut' }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div
                className={`relative z-20 mx-auto -mt-5 inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-[11px] font-bold uppercase tracking-[0.2em] shadow-lg ${
                  isY2kBday
                    ? 'bg-gradient-to-r from-[#FF3D9A] to-[#06B6D4] text-white'
                    : 'bg-gradient-to-r from-[#C59B3F] via-[#F0D58A] to-[#C59B3F] text-[#241604]'
                }`}
              >
                <Cake className="h-3.5 w-3.5" />
                <span>{bdayAge}</span>
              </div>
            </div>

            <h1
              className={`mt-6 font-serif font-semibold tracking-tight ${
                isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
              }`}
            >
              {card.groom.shortName}
            </h1>
            <p
              className={`mt-2.5 text-xs font-semibold tracking-wider sm:text-sm ${
                isY2kBday ? 'text-[#22D3EE]' : isDarkBday ? 'text-[#F2D68A]' : 'text-[#8F6E2C]'
              }`}
            >
              {card.weddingDateDisplay} • {card.weddingTimeDisplay}
            </p>
            <p className="mt-1 text-[11px] italic opacity-80">{card.lunarDateDisplay}</p>
          </div>
        </section>
      );
    }

    // 1. EDITORIAL / VOGUE NEWSPAPER HERO
    if (visualStyle === 'editorial-newspaper') {
      const isNoir = card.themeId === 'monochrome-noir';
      return (
        <section
          className={`relative ${topOffset} ${
            isNoir ? 'bg-[#F5F3EE] text-[#111111]' : `${tokens.pageBg} ${tokens.headingColor}`
          } border-b-2 border-current/25 px-4 pb-16 pt-16 sm:px-8 sm:pt-20`}
        >
          <div className="mx-auto max-w-2xl text-center">
            {!isVipCard ? (
              <p className="mb-2 text-[10px] font-medium uppercase tracking-widest opacity-60">
                Thiệp 2T • Bản Miễn Phí
              </p>
            ) : (
              <div className="mb-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#8F6E2C]">
                <Crown className="h-3 w-3" />
                <span>COLLECTOR&apos;S EDITION</span>
              </div>
            )}

            <div className="border-y-[3px] border-double border-current py-2.5">
              <p className="font-serif text-lg font-black uppercase tracking-[0.24em] sm:text-2xl">
                THE WEDDING JOURNAL
              </p>
            </div>
            <div className="mt-1.5 flex items-center justify-between border-b border-current/35 pb-2 text-[9px] font-bold uppercase tracking-[0.18em] opacity-75">
              <span>NO. 01 • {card.templateName}</span>
              <span>{card.weddingDateDisplay}</span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="mt-6"
            >
              <h1
                className={`font-serif font-bold leading-none tracking-tight ${
                  isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-6xl'
                }`}
              >
                {card.groom.shortName}{' '}
                <span className="font-normal italic text-[#9C7B3C]">&amp;</span>{' '}
                {card.bride.shortName}
              </h1>
              <p className={`mt-2.5 text-[11px] uppercase tracking-[0.24em] ${tokens.mutedColor}`}>
                Chính Thức Về Chung Một Nhà • {card.weddingTimeDisplay}
              </p>
            </motion.div>

            <div className="mx-auto mt-6 max-w-lg border-2 border-current bg-white p-2.5 shadow-xl">
              <div className={isVipCard ? 'grid grid-cols-12 gap-2' : ''}>
                <div className={`${isVipCard ? 'col-span-8' : ''} aspect-[4/3] overflow-hidden`}>
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className={`h-full w-full object-cover ${
                      isNoir ? 'grayscale contrast-115' : ''
                    }`}
                  />
                </div>
                {isVipCard && (
                  <div className="col-span-4 flex flex-col gap-2">
                    <div className="flex-1 overflow-hidden">
                      <img
                        src={secondaryPhoto}
                        alt="Editorial detail"
                        className={`h-full w-full object-cover ${
                          isNoir ? 'grayscale contrast-115' : ''
                        }`}
                      />
                    </div>
                    <div className="border-t border-[#111111]/30 pt-1.5 text-left text-[9px] leading-snug text-[#222]">
                      <p className="font-bold uppercase tracking-wider">Save The Date</p>
                      <p className="mt-0.5 italic opacity-80">{card.lunarDateDisplay}</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-[#111111]/20 px-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-[#1F1F1F]">
                <span>TRÂN TRỌNG KÍNH MỜI</span>
                <span>{card.weddingDateDisplay}</span>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // 2. IMPERIAL ROYAL / VIETNAMESE SONG HỶ COUTURE HERO
    if (visualStyle === 'imperial-royal') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#6B0D15] via-[#53080F] to-[#380408] px-4 pb-16 pt-16 text-center text-[#FAF3E6] sm:px-8 sm:pt-20`}
        >
          {/* Radial Velvet Spotlight */}
          <div className="pointer-events-none absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-[#D4AF37]/20 blur-[90px]" />
          <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#E2C275]/45" />
          {isVipCard && (
            <>
              <div className="pointer-events-none absolute inset-5 rounded-xl border border-[#E2C275]/20" />
              <VipCornerBrackets color="border-[#F2D68A]" insetClass="inset-4 sm:inset-6" />
            </>
          )}

          <div className="relative z-10 mx-auto max-w-xl">
            {FreeWatermark}

            {/* Imperial Song Hy Medallion */}
            <div className="mx-auto flex flex-col items-center">
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#F2D68A] bg-gradient-to-br from-[#9C1B24] to-[#5E0A10] font-serif text-2xl font-bold text-[#F9E3A6] shadow-[0_0_28px_rgba(226,194,117,0.4)]">
                <span className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-[#E2C275]/55" />
                囍
              </div>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.34em] text-[#F2D68A]">
                {isVipCard ? 'LỄ THÀNH HÔN • SONG HỶ LÂM MÔN' : 'THÔNG TIN LỄ CƯỚI'}
              </p>
            </div>

            {/* Sculpted Cathedral Arch Portrait */}
            <div className="relative mx-auto mt-6 max-w-[260px] sm:max-w-[300px]">
              <div className="overflow-hidden rounded-t-full border-2 border-[#E2C275] bg-gradient-to-b from-[#3E060A] to-[#280306] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
                <div className="aspect-[3/3.9] overflow-hidden rounded-t-full border border-[#E2C275]/45">
                  <motion.img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    initial={isVipCard ? { scale: 1.05 } : false}
                    animate={isVipCard ? { scale: 1 } : undefined}
                    transition={{ duration: 4, ease: 'easeOut' }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              {isVipCard && (
                <div className="relative z-20 mx-auto -mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#F2D68A] bg-gradient-to-r from-[#8F1821] via-[#A91E29] to-[#8F1821] px-4 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FCE6AA] shadow-lg">
                  <Sparkles className="h-3 w-3" />
                  <span>{monogram}</span>
                </div>
              )}
            </div>

            <h1
              className={`mt-6 font-serif font-semibold tracking-tight text-[#FFF8EC] drop-shadow-sm ${
                isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
              }`}
            >
              {card.groom.shortName} <span className="italic text-[#E8CFA0]">&amp;</span>{' '}
              {card.bride.shortName}
            </h1>

            <div className="mt-3 flex items-center justify-center gap-3 text-xs font-semibold tracking-wider text-[#F2D68A] sm:text-sm">
              <span className="h-px w-8 bg-[#E2C275]/60" />
              <span>
                {card.weddingDateDisplay} • {card.weddingTimeDisplay}
              </span>
              <span className="h-px w-8 bg-[#E2C275]/60" />
            </div>
            <p className="mt-1.5 text-[11px] italic text-[#FAF3E6]/80">({card.lunarDateDisplay})</p>
          </div>
        </section>
      );
    }

    // 3. ARCHITECTURAL ARCH / MEDITERRANEAN COUTURE HERO
    if (visualStyle === 'architectural-arch') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden ${tokens.sectionAltBg} px-4 pb-16 pt-16 text-center sm:px-8 sm:pt-20`}
        >
          {isVipCard && (
            <>
              <div className="pointer-events-none absolute inset-4 rounded-3xl border border-[#C5A059]/30" />
              <VipCornerBrackets color="border-[#C5A059]/75" insetClass="inset-5" />
            </>
          )}

          <div className="relative z-10 mx-auto max-w-xl">
            {FreeWatermark}

            <div className="flex items-center justify-center gap-2.5">
              <span className="h-px w-8 bg-[#C5A059]/60" />
              <p className={`text-[10px] font-bold uppercase tracking-[0.3em] ${tokens.accentText}`}>
                THE WEDDING INVITATION OF
              </p>
              <span className="h-px w-8 bg-[#C5A059]/60" />
            </div>

            <h1
              className={`mt-2.5 font-serif italic font-semibold ${tokens.headingColor} ${
                isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-6xl'
              }`}
            >
              {card.groom.shortName}{' '}
              <span className={`font-normal ${tokens.accentText}`}>&amp;</span>{' '}
              {card.bride.shortName}
            </h1>

            <div className="relative mx-auto mt-6 max-w-[270px] sm:max-w-[320px]">
              {isVipCard && (
                <div className="pointer-events-none absolute -inset-2.5 rounded-t-full rounded-b-3xl border border-dashed border-[#C5A059]/45" />
              )}
              <div
                className={`overflow-hidden rounded-t-full rounded-b-2xl border-2 ${tokens.accentBorder} bg-white p-2 shadow-2xl`}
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
                <div className="relative z-10 mx-auto -mt-6 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#E7C97B] to-[#9B7426] font-serif text-xs font-bold text-[#241604] shadow-lg ring-4 ring-[#C5A059]/25">
                  {monogram}
                </div>
              )}
            </div>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#C5A059]/35 bg-white/80 px-4 py-1.5 shadow-2xs backdrop-blur">
              <p className={`text-xs font-semibold tracking-wider ${tokens.headingColor} sm:text-sm`}>
                {card.weddingDateDisplay} • {card.weddingTimeDisplay}
              </p>
            </div>
            <p className={`mt-1.5 text-[11px] italic ${tokens.mutedColor}`}>
              ({card.lunarDateDisplay})
            </p>
          </div>
        </section>
      );
    }

    // 4. BOTANICAL GARDEN / TILTED POLAROID POSTCARDS HERO
    if (visualStyle === 'botanical-garden') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden ${tokens.pageBg} px-4 pb-16 pt-16 text-center sm:px-8 sm:pt-20`}
        >
          {/* Twin Botanical Corner Watercolors */}
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute left-0 top-0 h-32 w-32 opacity-25"
            fill="none"
          >
            <path d="M10 10C45 15 70 40 75 78C45 68 20 45 10 10Z" fill="#5F6F52" />
            <path d="M22 65C48 62 68 78 82 104C54 102 32 88 22 65Z" fill="#84A98C" />
          </svg>
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute bottom-0 right-0 h-32 w-32 rotate-180 opacity-20"
            fill="none"
          >
            <path d="M10 10C45 15 70 40 75 78C45 68 20 45 10 10Z" fill="#C5A059" />
            <path d="M22 65C48 62 68 78 82 104C54 102 32 88 22 65Z" fill="#84A98C" />
          </svg>

          <div className="relative z-10 mx-auto max-w-xl">
            {FreeWatermark}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/30 ${tokens.badgeBg} ${tokens.badgeText} px-4 py-1 text-[10px] font-bold uppercase tracking-[0.24em]`}
            >
              <Sparkles className="h-3 w-3" /> {isVipCard ? 'Botanical Couture' : 'Save The Date'}
            </span>

            {/* Authentic Tilted Polaroids with Wax Heart Seal */}
            <div className="relative mx-auto mt-7 flex max-w-[330px] items-center justify-center -space-x-6 py-2">
              <div className="w-[54%] -rotate-6 rounded-sm border border-[#E5DEC9] bg-white p-2 pb-6 shadow-2xl">
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-1.5 font-serif text-[10px] italic text-[#6B645C]">Our Story</p>
              </div>
              <div className="w-[48%] translate-y-4 rotate-6 rounded-sm border border-[#E5DEC9] bg-white p-2 pb-6 shadow-2xl">
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={secondaryPhoto}
                    alt={card.bride.shortName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-1.5 font-serif text-[10px] italic text-[#6B645C]">Forever</p>
              </div>
              {isVipCard && (
                <div className="absolute -bottom-1 left-1/2 z-20 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#D8B464] to-[#946E24] text-white shadow-lg">
                  <Heart className="h-4 w-4 fill-current" />
                </div>
              )}
            </div>

            <h1
              className={`mt-8 font-serif italic font-semibold ${tokens.headingColor} ${
                isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
              }`}
            >
              {card.groom.shortName} &amp; {card.bride.shortName}
            </h1>
            <p className={`mt-2 text-xs font-semibold ${tokens.accentText} sm:text-sm`}>
              {card.weddingDateDisplay} • {card.weddingTimeDisplay}
            </p>
            <p className={`mt-1 text-[11px] italic ${tokens.mutedColor}`}>
              ({card.lunarDateDisplay})
            </p>
          </div>
        </section>
      );
    }

    // 5. CHIBI KAWAII / STICKER WASHI TAPE HERO
    if (visualStyle === 'chibi-kawaii') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FFFDF2] via-[#FFEBF2]/70 to-[#FFFDF4] px-4 pb-16 pt-16 text-center text-[#3B2F2F] sm:px-8 sm:pt-20`}
        >
          <div className="mx-auto max-w-lg">
            {FreeWatermark}
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#3B2F2F] bg-[#FEF08A] px-4 py-1 text-[11px] font-extrabold text-[#3B2F2F] shadow-[3px_3px_0_#3B2F2F]">
              <Heart className="h-3 w-3 fill-[#FF6B8B] text-[#FF6B8B]" /> Chốt đơn về chung một nhà!
            </span>

            <div className="relative mx-auto mt-6 max-w-sm rounded-[28px] border-2 border-[#3B2F2F] bg-white p-3 shadow-[7px_7px_0_#3B2F2F]">
              <div className="pointer-events-none absolute -left-3 -top-2.5 h-5 w-16 -rotate-12 rounded-sm bg-[#FDA4AF]/85" />
              <div className="pointer-events-none absolute -right-3 -top-2.5 h-5 w-16 rotate-12 bg-[#93C5FD]/85" />
              <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#FBCFE8]">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                  className="h-full w-full object-cover"
                />
              </div>
              {isVipCard && (
                <div className="mt-2.5 flex items-center justify-between px-1 text-[10px] font-extrabold uppercase tracking-wider text-[#BE123C]">
                  <span>★ VIP SCRAPBOOK</span>
                  <span>{card.weddingTimeDisplay}</span>
                </div>
              )}
            </div>

            <h1
              className={`mt-6 font-sans font-extrabold tracking-tight text-[#3B2F2F] ${
                isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-5xl'
              }`}
            >
              {card.groom.shortName} <span className="text-[#FF6B8B]">♡</span> {card.bride.shortName}
            </h1>
            <p className="mt-2.5 inline-block rounded-full border-2 border-[#3B2F2F] bg-white px-4 py-1 text-xs font-bold text-[#3B2F2F] shadow-[3px_3px_0_#FBCFE8]">
              {card.weddingDateDisplay} • {card.weddingTimeDisplay}
            </p>
            <p className="mt-1.5 text-[11px] text-[#7A6855]">({card.lunarDateDisplay})</p>
          </div>
        </section>
      );
    }

    // 6. ANIME & MANGA MAKOTO SHINKAI SAKURA HERO
    if (visualStyle === 'anime-manga') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#DBEAFE]/70 via-[#FCE7F3] to-[#FFF5F9] px-4 pb-16 pt-16 text-center text-[#4C1D42] sm:px-8 sm:pt-20`}
        >
          {/* Floating Sakura Petals SVG */}
          <svg
            viewBox="0 0 320 90"
            className="pointer-events-none absolute inset-x-0 top-2 mx-auto w-full max-w-xl opacity-80"
            fill="none"
          >
            <ellipse cx="45" cy="24" rx="7" ry="3.5" fill="#F9A8D4" transform="rotate(24 45 24)" />
            <ellipse cx="120" cy="14" rx="5" ry="2.5" fill="#FFFFFF" transform="rotate(-18 120 14)" />
            <ellipse cx="210" cy="30" rx="8" ry="4" fill="#F472B6" opacity="0.65" transform="rotate(-28 210 30)" />
            <ellipse cx="280" cy="18" rx="6" ry="3" fill="#FBCFE8" transform="rotate(35 280 18)" />
          </svg>

          <div className="relative z-10 mx-auto max-w-xl">
            {FreeWatermark}
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#4C1D42] bg-white px-4 py-1 text-[10px] font-black uppercase tracking-widest text-[#DB2777] shadow-[3px_3px_0_#4C1D42]">
              <Music className="h-3 w-3" />
              <span>CHAPTER 01 • SAKURA WEDDING 桜</span>
            </div>

            <div className="mx-auto mt-5 max-w-md overflow-hidden rounded-3xl border-2 border-[#4C1D42] bg-white p-2.5 shadow-[7px_7px_0_#F472B6]">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl">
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
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-br from-[#120826] via-[#260D4F] to-[#4A0D4E] px-4 pb-16 pt-16 text-center text-white sm:px-8 sm:pt-20`}
        >
          <div className="pointer-events-none absolute -left-16 top-16 h-56 w-56 rounded-full bg-[#22D3EE]/25 blur-[90px]" />
          <div className="pointer-events-none absolute -right-16 bottom-12 h-56 w-56 rounded-full bg-[#FF3D9A]/30 blur-[90px]" />

          <div className="relative z-10 mx-auto max-w-xl">
            {FreeWatermark}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/60 bg-[#22D3EE]/15 px-4 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#A3E635] backdrop-blur">
              <Star className="h-3 w-3 fill-current" /> Y2K VIP EDITION // 2027
            </span>

            <div className="relative mx-auto mt-6 flex h-56 w-56 items-center justify-center rounded-full bg-gradient-to-tr from-[#22D3EE] via-[#FF3D9A] to-[#A3E635] p-1.5 shadow-[0_0_50px_rgba(255,61,154,0.5)] sm:h-64 sm:w-64">
              <div className="h-full w-full overflow-hidden rounded-full border-4 border-[#120826]">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                  className="h-full w-full object-cover"
                />
              </div>
              {isVipCard && (
                <div className="absolute -bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#22D3EE] bg-[#120826] text-[#FF3D9A] shadow-lg">
                  <Disc3 className="h-6 w-6 animate-spin-slow" />
                </div>
              )}
            </div>

            <h1
              className={`mt-6 font-sans font-black tracking-tight text-[#FDF4FF] ${
                isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-5xl'
              }`}
            >
              {card.groom.shortName} <span className="text-[#FF3D9A]">×</span> {card.bride.shortName}
            </h1>
            <p className="mt-2 font-mono text-xs font-semibold tracking-widest text-[#22D3EE] sm:text-sm">
              {card.weddingDateDisplay} • {card.weddingTimeDisplay}
            </p>
            <p className="mt-1 text-[11px] text-[#E9D5FF]/80">({card.lunarDateDisplay})</p>
          </div>
        </section>
      );
    }

    // 8. GALA CINEMA / DARK LUXURY / GLASS BLUR HERO (Couture Cinematic Cover)
    return (
      <section
        className={`relative ${topOffset} ${
          isMobileFrame
            ? isVipCard
              ? 'min-h-[500px]'
              : 'min-h-[410px]'
            : isVipCard
              ? 'min-h-[560px] sm:min-h-[690px]'
              : 'min-h-[440px] sm:min-h-[540px]'
        } flex items-end justify-center overflow-hidden bg-[#0A0E1A]`}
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
            <VipCornerBrackets
              color="border-[#F2D68A]"
              insetClass={isMobileFrame ? 'inset-4' : 'inset-5 sm:inset-7'}
            />
            <div className="pointer-events-none absolute left-1/2 top-7 z-10 -translate-x-1/2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2D68A]/65 bg-black/45 px-4 py-1 text-[10px] font-bold tracking-[0.24em] text-[#F5DFA9] shadow-lg backdrop-blur-md">
                <Crown className="h-3 w-3 text-[#E5C158]" />
                {monogram}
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
            isMobileFrame ? 'px-5 pb-12 pt-20' : 'px-5 pb-16 pt-24 sm:px-6'
          }`}
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#F2D68A]/40 bg-black/35 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#F5DFA9] backdrop-blur-md sm:text-[11px]">
            <Sparkles className="h-3 w-3 text-[#E8CFA0]" />
            <span>{isVipCard ? 'Trân Trọng Kính Mời' : 'Save The Date'}</span>
          </div>

          <h1
            className={`mt-2 font-serif font-semibold leading-tight tracking-tight text-white drop-shadow-md ${
              isMobileFrame ? 'text-3xl' : 'text-4xl sm:text-6xl'
            }`}
          >
            {card.groom.shortName}
            <span className="mx-2 font-normal italic text-[#F2D68A] sm:mx-3">&amp;</span>
            {card.bride.shortName}
          </h1>

          <div className="mt-4 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-black/30 px-4 py-1.5 backdrop-blur-md">
            <p
              className={`font-medium tracking-wide text-[#FAF3E6] ${
                isMobileFrame ? 'text-xs' : 'text-sm sm:text-base'
              }`}
            >
              {card.weddingDateDisplay} • {card.weddingTimeDisplay}
            </p>
          </div>
          <p className="mt-1.5 text-[11px] italic text-white/80 sm:text-xs">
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
