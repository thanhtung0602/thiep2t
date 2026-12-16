import React from 'react';
import { motion } from 'framer-motion';
import { Cake, Camera, Crown, Disc3, Heart, Music, Plane, Sparkles, Star } from 'lucide-react';
import { resolveThemeStickerPack, STICKER_IMG } from '../data/themeStickerPacks';
import { CanvasElement, WeddingCardData } from '../types/wedding';
import { CardVisualStyle, isBirthdayCard } from '../utils/cardDesignSystem';
import { resolveTemplateCoverLayout } from '../utils/templateBodyBlueprints';
import { CanvasElementsLayer, DIY_DRAG_MIME } from './CanvasElementsLayer';
import {
  CLASSIC_BESPOKE_LAYOUTS,
  ClassicBespokeHero,
  ClassicBespokeLayout,
} from './ClassicBespokeHeroes';
import {
  EDITORIAL_BESPOKE_LAYOUTS,
  EditorialBespokeHero,
  EditorialBespokeLayout,
} from './EditorialBespokeHeroes';
import { EditableSlot, SubElementControls } from './EditableSlot';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import {
  POP_BIRTHDAY_BESPOKE_LAYOUTS,
  PopAndBirthdayBespokeHero,
  PopBirthdayBespokeLayout,
} from './PopAndBirthdayBespokeHeroes';
import { ThemeVisualTokens } from './ThemeTokens';
import {
  resolveVnTraditionalHeroLayout,
  VietnameseTraditionalHero,
} from './VietnameseTraditionalHeroes';

export interface HeroCanvasOverlayProps {
  interactive?: boolean;
  instantTouchDrag?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onLongPressActivate?: (id: string) => void;
  onMoveElement?: (id: string, x: number, y: number) => void;
  onResizeElement?: (id: string, scale: number) => void;
  onUpdateElement?: (id: string, patch: Partial<CanvasElement>) => void;
  onDuplicateElement?: (id: string) => void;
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
  subElementControls?: SubElementControls;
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

export const CardHeroSection: React.FC<CardHeroSectionProps> = React.memo(({
  card,
  tokens,
  visualStyle,
  isVipCard,
  isPreview,
  isMobileFrame,
  canvasOverlay,
  blockControls,
  subElementControls,
}) => {
  // Keep hero flush inside the rounded overflow-hidden card shell so Studio preview never clips top text
  const topOffset = '';
  const secondaryPhoto = card.gallery[1] || card.bride.avatarUrl || card.heroPhotoUrl;
  const monogram = `${card.groom.shortName.charAt(0)} & ${card.bride.shortName.charAt(0)}`;
  const heroFocalPoint = card.customDesign?.heroImageFocalPoint || { x: 50, y: 50 };

  const FreeWatermark = !isVipCard ? (
    <div className="mb-3 flex justify-center">
      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1 text-[10px] font-medium text-white/95 backdrop-blur-sm">
        Thiệp 2T • Bản Miễn Phí
      </span>
    </div>
  ) : null;

  const renderHeroBody = () => {
    const vnTraditionalLayout = resolveVnTraditionalHeroLayout(card);
    if (vnTraditionalLayout) {
      return (
        <VietnameseTraditionalHero
          layout={vnTraditionalLayout}
          card={card}
          topOffset={topOffset}
          isMobileFrame={isMobileFrame}
          freeWatermark={FreeWatermark}
          subElementControls={subElementControls}
        />
      );
    }

    const coverLayout = resolveTemplateCoverLayout(card);
    if (coverLayout && CLASSIC_BESPOKE_LAYOUTS.has(coverLayout)) {
      return (
        <ClassicBespokeHero
          layout={coverLayout as ClassicBespokeLayout}
          card={card}
          topOffset={topOffset}
          isMobileFrame={isMobileFrame}
          freeWatermark={FreeWatermark}
          subElementControls={subElementControls}
        />
      );
    }
    if (coverLayout && EDITORIAL_BESPOKE_LAYOUTS.has(coverLayout)) {
      return (
        <EditorialBespokeHero
          layout={coverLayout as EditorialBespokeLayout}
          card={card}
          topOffset={topOffset}
          isMobileFrame={isMobileFrame}
          freeWatermark={FreeWatermark}
          subElementControls={subElementControls}
        />
      );
    }
    if (coverLayout && POP_BIRTHDAY_BESPOKE_LAYOUTS.has(coverLayout)) {
      return (
        <PopAndBirthdayBespokeHero
          layout={coverLayout as PopBirthdayBespokeLayout}
          card={card}
          topOffset={topOffset}
          isMobileFrame={isMobileFrame}
          freeWatermark={FreeWatermark}
          subElementControls={subElementControls}
        />
      );
    }

    const isBday = isBirthdayCard(card) || visualStyle === 'birthday-party' || visualStyle === 'birthday-luxury';
    const bdayAge = card.customDesign?.birthdayAge || card.groom.roleTitle || 'Happy Birthday';
    const stickerPack = resolveThemeStickerPack(card);
    const heroFrame = stickerPack?.heroFrame || 'none';

    // === DEDICATED CHARACTER STICKER HEROES (Survive 100% when user replaces heroPhotoUrl!) ===

    // A. MÈO MÁY CÁNH CỬA HẠNH PHÚC (Robot Cat + Pink Magic Door Frame)
    if (heroFrame === 'robocat-door') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0EA5E9] via-[#7DD3FC] to-[#FCE7F3] px-4 pb-16 pt-16 text-center text-[#0C4A6E] sm:px-8 sm:pt-20`}
        >
          {/* Soft Sky Clouds */}
          <div className="pointer-events-none absolute -left-10 top-12 h-24 w-40 rounded-full bg-white/45 blur-md" />
          <div className="pointer-events-none absolute -right-8 top-24 h-20 w-36 rounded-full bg-white/40 blur-md" />

          <div className="relative z-10 mx-auto max-w-lg">
            {FreeWatermark}
            <EditableSlot
              slotId="hero-robocat-top"
              label="Nhãn Cánh Cửa Hạnh Phúc"
              defaultText="🔔 Cánh Cửa Hạnh Phúc • Save The Date"
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <span
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-[#EC4899] px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md"
                >
                  {text}
                </span>
              )}
            </EditableSlot>

            {/* Pink Magic Door Arch Framing the Couple's Own Photo */}
            <div className="relative mx-auto mt-7 max-w-[275px] sm:max-w-[320px]">
              <div className="relative rounded-t-[160px] rounded-b-3xl border-[6px] border-[#F472B6] bg-white p-2 shadow-[0_22px_50px_rgba(14,165,233,0.32)] ring-4 ring-white/80">
                <div className="aspect-[3/3.65] overflow-hidden rounded-t-[148px] rounded-b-2xl">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                {/* Gold Magic Doorknob */}
                <span className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-white bg-gradient-to-br from-[#FDE047] to-[#CA8A04] shadow-md" />
              </div>

              {/* Persistent 3D Robot Cat Sticker (Bottom-Left) */}
              <EditableSlot
                slotId="hero-robocat-sticker-1"
                label="Sticker Mèo Máy"
                controls={subElementControls}
                className="absolute -bottom-7 -left-3 z-20 sm:-left-7"
              >
                <img
                  src={STICKER_IMG.robocat}
                  alt="Sticker Mèo Máy"
                  decoding="async"
                  className={`animate-float-gentle object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.28)] ${
                    isMobileFrame ? 'h-24 w-24' : 'h-28 w-28 sm:h-36 sm:w-36'
                  }`}
                />
              </EditableSlot>

              {/* Persistent 3D Pink Magic Door Sticker (Top-Right) */}
              <EditableSlot
                slotId="hero-robocat-sticker-2"
                label="Sticker Cánh Cửa Thần Kỳ"
                controls={subElementControls}
                className="absolute -right-3 -top-6 z-20 sm:-right-7"
              >
                <img
                  src={STICKER_IMG.robocatDoor}
                  alt="Sticker Cánh Cửa Thần Kỳ"
                  decoding="async"
                  className={`animate-float-gentle-alt object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.22)] ${
                    isMobileFrame ? 'h-20 w-20' : 'h-22 w-22 sm:h-28 sm:w-28'
                  }`}
                />
              </EditableSlot>
            </div>

            <div className="relative z-10 mt-10 rounded-3xl border-2 border-[#38BDF8] bg-white/97 px-5 py-4 shadow-lg">
              <h1
                className={`font-sans font-extrabold tracking-tight text-[#0369A1] ${
                  isMobileFrame ? 'text-2xl' : 'text-3xl sm:text-4xl'
                }`}
              >
                {card.groom.shortName} <span className="text-[#EC4899]">♥</span> {card.bride.shortName}
              </h1>
              <p className="mt-1.5 text-xs font-bold text-[#0284C7] sm:text-sm">
                {card.weddingDateDisplay} • {card.weddingTimeDisplay}
              </p>
              <p className="mt-0.5 text-[11px] text-[#64748B]">({card.lunarDateDisplay})</p>
            </div>
          </div>
        </section>
      );
    }

    // B. HẢI TẶC MŨ RƠM WANTED POSTER (Parchment Poster + Straw Hat & Pirate Medallion Stickers)
    if (heroFrame === 'pirate-wanted') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#F4DFB6] via-[#E9CC96] to-[#DCBA7C] px-4 pb-16 pt-16 text-center text-[#451A03] sm:px-8 sm:pt-20`}
        >
          <div className="pointer-events-none absolute inset-3 border-2 border-[#78350F]/45" />
          <div className="pointer-events-none absolute inset-5 border border-dashed border-[#78350F]/35" />

          <div className="relative z-10 mx-auto max-w-lg">
            {FreeWatermark}
            <div className="border-y-[3px] border-double border-[#78350F] py-2">
              <p
                className={`font-serif font-black tracking-[0.26em] text-[#78350F] ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                }`}
              >
                WANTED
              </p>
              <p className="mt-0.5 text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#9A3412]">
                HAPPILY EVER AFTER • DEAD OR ALIVE IN LOVE
              </p>
            </div>

            {/* User's Real Photo inside Wanted Frame + Permanent Straw Hat & Pirate Stickers */}
            <div className="relative mx-auto mt-7 max-w-[310px] sm:max-w-[360px]">
              <div className="border-[4px] border-[#78350F] bg-[#FFFDF7] p-2 shadow-[0_18px_36px_rgba(69,26,3,0.3)]">
                <div className="aspect-[4/3.3] overflow-hidden border border-[#78350F]/50">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Persistent Anime Straw Hat + Compass + Gold Rings Sticker (Top-Left) */}
              <EditableSlot
                slotId="hero-pirate-sticker-1"
                label="Sticker Mũ Rơm Hải Tặc"
                controls={subElementControls}
                className="absolute -left-3 -top-8 z-20 sm:-left-7"
              >
                <img
                  src={STICKER_IMG.pirateHat}
                  alt="Sticker Mũ Rơm & Nhẫn Cưới"
                  decoding="async"
                  className={`animate-float-gentle object-contain drop-shadow-[0_12px_18px_rgba(69,26,3,0.38)] ${
                    isMobileFrame ? 'h-22 w-22' : 'h-24 w-24 sm:h-32 sm:w-32'
                  }`}
                />
              </EditableSlot>

              {/* Persistent Pirate Couple Medallion Seal (Bottom-Right) */}
              <EditableSlot
                slotId="hero-pirate-sticker-2"
                label="Huy hiệu Hải Tặc"
                controls={subElementControls}
                className="absolute -bottom-6 -right-5 z-20"
              >
                <div
                  className={`animate-float-gentle-alt overflow-hidden rounded-full border-[3px] border-white bg-[#78350F] p-0.5 shadow-2xl ring-2 ring-[#78350F] ${
                    isMobileFrame ? 'h-20 w-20' : 'h-24 w-24 sm:h-26 sm:w-26'
                  }`}
                >
                  <img
                    src={STICKER_IMG.pirateMedallion}
                    alt="Huy hiệu Hải Tặc Mũ Rơm"
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
              </EditableSlot>
            </div>

            <div className="mt-9">
              <h1
                className={`font-serif font-black uppercase tracking-wider text-[#451A03] ${
                  isMobileFrame ? 'text-2xl' : 'text-3xl sm:text-4xl'
                }`}
              >
                {card.groom.shortName} <span className="text-[#B45309]">&amp;</span>{' '}
                {card.bride.shortName}
              </h1>
              <EditableSlot
                slotId="hero-pirate-bounty"
                label="Nhãn Bounty Hải Tặc"
                defaultText="⚓ BOUNTY: ∞ LOVE"
                editableText
                controls={subElementControls}
                className="mt-2"
              >
                {({ text, color, bgColor }) => (
                  <div
                    style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#78350F] bg-[#FFFBEB]/90 px-4 py-1 text-xs font-black tracking-widest text-[#9A3412] shadow-sm"
                  >
                    <span>{text}</span>
                  </div>
                )}
              </EditableSlot>
              <p className="mt-2.5 text-xs font-bold text-[#78350F] sm:text-sm">
                {card.weddingDateDisplay} • {card.weddingTimeDisplay}
              </p>
              <p className="mt-1 text-[11px] italic text-[#78350F]/80">({card.lunarDateDisplay})</p>
            </div>
          </div>
        </section>
      );
    }

    // C. KHU RỪNG THẦN TIÊN GHIBLI (Emerald Firefly Arch + Forest Spirit Sticker)
    if (heroFrame === 'forest-spirit') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#064E3B] via-[#0F5132] to-[#134E4A] px-4 pb-16 pt-16 text-center text-[#ECFDF5] sm:px-8 sm:pt-20`}
        >
          {/* Firefly Glow Orbs */}
          <div className="pointer-events-none absolute left-10 top-20 h-3 w-3 rounded-full bg-[#FEF08A] shadow-[0_0_24px_8px_rgba(254,240,138,0.65)]" />
          <div className="pointer-events-none absolute right-14 top-32 h-2.5 w-2.5 rounded-full bg-[#FDE047] shadow-[0_0_20px_6px_rgba(253,224,71,0.6)]" />
          <div className="pointer-events-none absolute left-1/4 bottom-24 h-2 w-2 rounded-full bg-[#A7F3D0] shadow-[0_0_16px_5px_rgba(167,243,208,0.6)]" />
          <VipCornerBrackets color="border-[#A7F3D0]/60" insetClass="inset-4 sm:inset-6" />

          <div className="relative z-10 mx-auto max-w-lg">
            {FreeWatermark}
            <EditableSlot
              slotId="hero-forest-top"
              label="Nhãn Khu Rừng Thần Tiên"
              defaultText="🍃 Forest Spirit • Ghibli Wedding"
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <span
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0]/55 bg-white/10 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#FEF08A] backdrop-blur"
                >
                  {text}
                </span>
              )}
            </EditableSlot>

            <div className="relative mx-auto mt-7 max-w-[275px] sm:max-w-[320px]">
              <div className="overflow-hidden rounded-t-full rounded-b-3xl border-2 border-[#A7F3D0]/85 bg-[#042F2E] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                <div className="aspect-[3/3.75] overflow-hidden rounded-t-full rounded-b-2xl">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Persistent Ghibli Forest Spirit + Leaf Umbrella Sticker */}
              <EditableSlot
                slotId="hero-forest-sticker-1"
                label="Sticker Thần Rừng"
                controls={subElementControls}
                className="absolute -bottom-7 -left-3 z-20 sm:-left-8"
              >
                <img
                  src={STICKER_IMG.forestSpirit}
                  alt="Sticker Thần Rừng & Chiếc Ô Lá"
                  decoding="async"
                  className={`animate-float-gentle-alt object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.45)] ${
                    isMobileFrame ? 'h-24 w-24' : 'h-28 w-28 sm:h-36 sm:w-36'
                  }`}
                />
              </EditableSlot>
              {/* Subtle Crescent Stardust Top-Right */}
              <EditableSlot
                slotId="hero-forest-sticker-2"
                label="Sticker Ánh Trăng Rừng"
                controls={subElementControls}
                className="absolute -right-6 -top-6 z-20"
              >
                <img
                  src={STICKER_IMG.magicMoon}
                  alt="Sticker Ánh Trăng Rừng"
                  decoding="async"
                  className={`animate-float-gentle object-contain drop-shadow-[0_10px_18px_rgba(254,240,138,0.35)] ${
                    isMobileFrame ? 'h-18 w-18' : 'h-22 w-22 sm:h-24 sm:w-24'
                  }`}
                />
              </EditableSlot>
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi Trên Bìa"
              controls={subElementControls}
              inline={false}
              className="mt-9"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif italic font-semibold text-[#FEF9C3] drop-shadow ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName} <span className="text-[#6EE7B7]">&amp;</span>{' '}
                  {card.bride.shortName}
                </h1>
              )}
            </EditableSlot>
            <EditableSlot
              slotId="hero-date"
              label="Ngày & Giờ Cưới"
              controls={subElementControls}
              className="mt-2"
            >
              {({ color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="text-xs font-semibold tracking-wider text-[#A7F3D0] sm:text-sm"
                >
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
              )}
            </EditableSlot>
            <p className="mt-1 text-[11px] italic text-[#D1FAE5]/75">({card.lunarDateDisplay})</p>
          </div>
        </section>
      );
    }

    // D. ÁNH TRĂNG PHÉP THUẬT & NƠ ĐỎ (Makoto Shinkai Starlight + Sakura Crescent Moon Sticker)
    if (heroFrame === 'magic-moon') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#1E1B4B] via-[#4C1D95] to-[#9D174D] px-4 pb-16 pt-16 text-center text-white sm:px-8 sm:pt-20`}
        >
          <div className="pointer-events-none absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-[#F472B6]/25 blur-[95px]" />
          <div className="relative z-10 mx-auto max-w-lg">
            {FreeWatermark}
            <EditableSlot
              slotId="hero-moon-top"
              label="Nhãn Ánh Trăng Phép Thuật"
              defaultText="🌙 Magic Starlight • Anime Wedding"
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <span
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FEF08A]/55 bg-white/10 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#FEF08A] backdrop-blur"
                >
                  {text}
                </span>
              )}
            </EditableSlot>

            <div className="relative mx-auto mt-7 max-w-[275px] sm:max-w-[320px]">
              <div className="overflow-hidden rounded-t-full rounded-b-3xl border-2 border-[#FEF08A]/85 bg-[#1E1B4B] p-2 shadow-[0_22px_55px_rgba(244,114,182,0.35)]">
                <div className="aspect-[3/3.7] overflow-hidden rounded-t-full rounded-b-2xl">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Persistent Luminous Golden Crescent Moon & Sakura Sticker */}
              <EditableSlot
                slotId="hero-moon-sticker"
                label="Sticker Vầng Trăng Hoa"
                controls={subElementControls}
                className="absolute -right-3 -top-8 z-20 sm:-right-8"
              >
                <img
                  src={STICKER_IMG.magicMoon}
                  alt="Sticker Vầng Trăng Hoa Anh Đào"
                  decoding="async"
                  className={`animate-float-gentle-alt object-contain drop-shadow-[0_14px_24px_rgba(253,224,71,0.45)] ${
                    isMobileFrame ? 'h-24 w-24' : 'h-28 w-28 sm:h-36 sm:w-36'
                  }`}
                />
              </EditableSlot>
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi Trên Bìa"
              controls={subElementControls}
              inline={false}
              className="mt-8"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif font-bold text-[#FEF9C3] drop-shadow ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName} <span className="text-[#F9A8D4]">✦</span>{' '}
                  {card.bride.shortName}
                </h1>
              )}
            </EditableSlot>
            <EditableSlot
              slotId="hero-date"
              label="Ngày & Giờ Cưới"
              controls={subElementControls}
              className="mt-2"
            >
              {({ color }) => (
                <p
                  style={color ? { color } : undefined}
                  className="text-xs font-bold tracking-wider text-[#FBCFE8] sm:text-sm"
                >
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
              )}
            </EditableSlot>
            <p className="mt-1 text-[11px] italic text-white/75">({card.lunarDateDisplay})</p>
          </div>
        </section>
      );
    }

    // E. CẶP ĐÔI ĐIỆN QUANG SIÊU CƯNG (Holographic Collectible Love Card + Yellow Mascot Sticker)
    if (heroFrame === 'electric-card') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FEF9C3] via-[#FDE047] to-[#FACC15] px-4 pb-16 pt-16 text-center text-[#422006] sm:px-8 sm:pt-20`}
        >
          <div className="relative z-10 mx-auto max-w-md">
            {FreeWatermark}

            {/* Authentic Collectible Card Container */}
            <div className="relative rounded-[28px] border-[5px] border-[#CA8A04] bg-gradient-to-b from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A] p-3.5 shadow-[0_22px_50px_rgba(161,98,7,0.35)]">
              <div className="flex items-center justify-between border-b-2 border-[#CA8A04]/40 pb-2">
                <EditableSlot
                  slotId="hero-electric-lv"
                  label="Ô Love Card LV.99"
                  defaultText="⚡ LOVE CARD • LV.99"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#422006] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#FEF08A]"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
                <EditableSlot
                  slotId="hero-electric-hp"
                  label="Ô HP 9999"
                  defaultText="HP 9999 ♥"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="inline-block rounded-full bg-[#EF4444] px-2.5 py-0.5 text-[10px] font-black text-white shadow-xs"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
              </div>

              {/* Couple's Real Photo inside Card Window */}
              <div className="relative mt-3">
                <div className="aspect-[4/3.2] overflow-hidden rounded-2xl border-[3px] border-[#78350F] bg-white shadow-inner">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Persistent 3D Fluffy Yellow Mascot Couple Sticker */}
                <EditableSlot
                  slotId="hero-electric-sticker"
                  label="Sticker Linh Vật Điện Quang"
                  controls={subElementControls}
                  className="absolute -bottom-8 -right-6 z-20"
                >
                  <img
                    src={STICKER_IMG.electricMascot}
                    alt="Sticker Cặp Đôi Điện Quang"
                    decoding="async"
                  className={`animate-float-gentle object-contain drop-shadow-[0_12px_18px_rgba(113,63,18,0.35)] ${
                      isMobileFrame ? 'h-28 w-28' : 'h-32 w-32 sm:h-36 sm:w-36'
                    }`}
                  />
                </EditableSlot>
              </div>

              <div className="mt-5 rounded-2xl border-2 border-[#CA8A04]/55 bg-white/90 px-4 py-3 text-left">
                <EditableSlot
                  slotId="hero-electric-skill"
                  label="Dòng Tuyệt Chiêu"
                  defaultText="★ TUYỆT CHIÊU: NẮM TAY TRỌN ĐỜI"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[10px] font-black uppercase tracking-widest text-[#B45309]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
                <EditableSlot
                  slotId="hero-names"
                  label="Tên Cặp Đôi Trên Bìa"
                  controls={subElementControls}
                  inline={false}
                >
                  {({ color }) => (
                    <h1
                      style={color ? { color } : undefined}
                      className={`mt-1 font-sans font-black tracking-tight text-[#422006] ${
                        isMobileFrame ? 'text-2xl' : 'text-3xl sm:text-4xl'
                      }`}
                    >
                      {card.groom.shortName} <span className="text-[#EF4444]">♥</span>{' '}
                      {card.bride.shortName}
                    </h1>
                  )}
                </EditableSlot>
                <p className="mt-1.5 text-xs font-bold text-[#92400E]">
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
                <p className="mt-0.5 text-[11px] text-[#78350F]/80">({card.lunarDateDisplay})</p>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // F. SINH NHẬT MÈO MÁY & BÁNH KEM VUI NHỘN (Festive Cartoon Birthday + Robot Cat Cake Sticker)
    if (heroFrame === 'cartoon-birthday') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#BAE6FD] via-[#FDF2F8] to-[#FEF3C7] px-4 pb-16 pt-16 text-center text-[#0C4A6E] sm:px-8 sm:pt-20`}
        >
          {/* Decorative Festive Bunting */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center gap-3 opacity-85">
            {['#F43F5E', '#FACC15', '#38BDF8', '#A855F7', '#EC4899', '#22C55E', '#F59E0B'].map(
              (c, i) => (
                <span
                  key={i}
                  style={{ backgroundColor: c }}
                  className="h-5 w-7 rounded-b-full shadow-xs"
                />
              )
            )}
          </div>

          <div className="relative z-10 mx-auto max-w-lg">
            {FreeWatermark}
            <EditableSlot
              slotId="hero-bday-top"
              label="Nhãn Happy Birthday"
              defaultText={`HAPPY BIRTHDAY • ${bdayAge}`}
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <div
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-[#F43F5E] px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md"
                >
                  <Cake className="h-3.5 w-3.5" />
                  <span>{text}</span>
                </div>
              )}
            </EditableSlot>

            <div className="relative mx-auto mt-7 max-w-[275px] sm:max-w-[320px]">
              <div className="overflow-hidden rounded-[32px] border-[5px] border-white bg-white p-1.5 shadow-[0_20px_45px_rgba(14,165,233,0.28)] ring-4 ring-[#38BDF8]/35">
                <div className="aspect-[4/4.2] overflow-hidden rounded-[24px]">
                  <img
                    src={card.heroPhotoUrl}
                    alt={card.groom.fullName}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Persistent 3D Birthday Robot Cat + Cake Sticker */}
              <EditableSlot
                slotId="hero-bday-sticker-1"
                label="Sticker Mèo Máy Bánh Kem"
                controls={subElementControls}
                className="absolute -bottom-7 -right-7 z-20"
              >
                <img
                  src={STICKER_IMG.bdayRobocat}
                  alt="Sticker Mèo Máy Bánh Kem"
                  decoding="async"
                  className={`animate-float-gentle-alt object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.26)] ${
                    isMobileFrame ? 'h-28 w-28' : 'h-32 w-32 sm:h-36 sm:w-36'
                  }`}
                />
              </EditableSlot>
              {/* Secondary Robot Cat Heart Sticker Top-Left */}
              <EditableSlot
                slotId="hero-bday-sticker-2"
                label="Sticker Mèo Máy Trái Tim"
                controls={subElementControls}
                className="absolute -left-6 -top-6 z-20"
              >
                <img
                  src={STICKER_IMG.robocat}
                  alt="Sticker Mèo Máy"
                  decoding="async"
                  className={`animate-float-gentle object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.22)] ${
                    isMobileFrame ? 'h-20 w-20' : 'h-22 w-22 sm:h-24 sm:w-24'
                  }`}
                />
              </EditableSlot>
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Nhân Vật Chính"
              controls={subElementControls}
              inline={false}
              className="mt-10"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-sans font-extrabold tracking-tight text-[#0369A1] ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName}
                </h1>
              )}
            </EditableSlot>
            <EditableSlot
              slotId="hero-date"
              label="Khung Ngày & Giờ Tiệc"
              controls={subElementControls}
              className="mt-2"
            >
              {({ color, bgColor }) => (
                <p
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-block rounded-full border-2 border-[#38BDF8] bg-white px-4 py-1 text-xs font-bold text-[#0284C7] shadow-sm sm:text-sm"
                >
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
              )}
            </EditableSlot>
            <p className="mt-1.5 text-[11px] font-medium text-[#64748B]">{card.lunarDateDisplay}</p>
          </div>
        </section>
      );
    }

    // === VIRAL GEN Z SLANG HEROES ===

    // G. HÓA ĐƠN CHỐT ĐƠN TÌNH YÊU (Hết ế rồi mấy ní!)
    if (heroFrame === 'genz-bill') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#FEF9C3] via-[#FFFDF7] to-[#FFE4E6] px-4 pb-16 pt-16 text-center text-[#1F1F1F] sm:px-8 sm:pt-20`}
        >
          <div className="relative z-10 mx-auto max-w-md">
            {FreeWatermark}

            {/* Authentic Thermal Receipt Card */}
            <div className="relative rounded-3xl border-[3px] border-[#1F1F1F] bg-white p-4 text-left shadow-[8px_8px_0_#1F1F1F] sm:p-5">
              {/* Top Floating Gen Z Slang Pill */}
              <div className="mx-auto -mt-8 mb-3 flex justify-center">
                <EditableSlot
                  slotId="hero-bill-top"
                  label="Nhãn Hết Ế Rồi Mấy Ní"
                  defaultText="🧾 HẾT Ế RỒI MẤY NÍ ƠI! 💍"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1F1F1F] bg-[#FEF08A] px-4 py-1 text-[11px] font-black uppercase tracking-wider text-[#1F1F1F] shadow-[3px_3px_0_#1F1F1F]"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
              </div>

              <div className="border-b-2 border-dashed border-[#1F1F1F]/35 pb-2.5 text-center font-mono">
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#E11D48]">
                  HÓA ĐƠN CHỐT ĐƠN TRỌN ĐỜI #2027
                </p>
                <p className="mt-0.5 text-[10px] font-bold text-[#525252]">
                  CHÍNH SÁCH: KHÔNG HOÀN • KHÔNG ĐỔI TRẢ ✅
                </p>
              </div>

              {/* Couple Photo Inside Receipt */}
              <div className="relative mt-4">
                <div className="aspect-[4/3.2] overflow-hidden rounded-2xl border-2 border-[#1F1F1F]">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <EditableSlot
                  slotId="hero-bill-tag"
                  label="Nhãn 10 Điểm Không Có Nhưng"
                  defaultText="10 ĐIỂM KHÔNG CÓ NHƯNG 💯"
                  editableText
                  controls={subElementControls}
                  className="absolute -left-2 -top-2.5 z-20"
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="inline-block -rotate-6 rounded-full border-2 border-[#1F1F1F] bg-[#FB7185] px-3 py-0.5 text-[10px] font-black text-white shadow"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
                <EditableSlot
                  slotId="hero-bill-sticker"
                  label="Sticker Chốt Đơn"
                  controls={subElementControls}
                  className="absolute -bottom-7 -right-5 z-20"
                >
                  <img
                    src={STICKER_IMG.electricMascot}
                    alt="Sticker Chốt Đơn"
                    decoding="async"
                  className="animate-float-gentle-alt h-24 w-24 object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.28)] sm:h-28 sm:w-28"
                  />
                </EditableSlot>
              </div>

              {/* Receipt Line Items */}
              <div className="mt-5 space-y-1.5 border-y-2 border-dashed border-[#1F1F1F]/30 py-3 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="font-bold">1x Chú Rể ({card.groom.shortName})</span>
                  <span className="font-black text-[#E11D48]">OVER HỢP</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-bold">1x Cô Dâu ({card.bride.shortName})</span>
                  <span className="font-black text-[#E11D48]">OVER YÊU</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-bold">∞x Mâm Cỗ Chờ Mấy Ní</span>
                  <span className="font-black text-[#059669]">0Đ (MANG BỤNG ĐÓI)</span>
                </div>
              </div>

              <div className="mt-3 text-center">
                <h1
                  className={`font-sans font-black tracking-tight text-[#1F1F1F] ${
                    isMobileFrame ? 'text-2xl' : 'text-3xl sm:text-4xl'
                  }`}
                >
                  {card.groom.shortName} <span className="text-[#E11D48]">♥</span>{' '}
                  {card.bride.shortName}
                </h1>
                <p className="mt-1.5 text-xs font-extrabold text-[#BE123C]">
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
                <p className="mt-1 font-mono text-[10px] font-semibold text-[#525252]">
                  {card.lunarDateDisplay}
                </p>
                {/* Fake Receipt Barcode */}
                <div className="mx-auto mt-3 flex h-7 max-w-[200px] items-stretch justify-center gap-[2px] opacity-80">
                  {[2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2].map((w, i) => (
                    <span
                      key={i}
                      style={{ width: `${w * 2}px` }}
                      className="h-full bg-[#1F1F1F]"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // H. TIN NÓNG HẾT Ế 24H (BREAKING NEWS BROADCAST)
    if (heroFrame === 'genz-news') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0F172A] via-[#1E1B4B] to-[#312E81] px-4 pb-16 pt-16 text-center text-white sm:px-8 sm:pt-20`}
        >
          <div className="relative z-10 mx-auto max-w-lg">
            {FreeWatermark}

            {/* Live TV Broadcast Header */}
            <div className="flex items-center justify-between rounded-t-2xl border-2 border-b-0 border-[#FACC15] bg-[#DC2626] px-4 py-2 text-left">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-white">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#FEF08A]" />
                LIVE • CHUYỂN ĐỘNG 24H CƯỚI
              </span>
              <span className="rounded bg-[#FACC15] px-2 py-0.5 text-[10px] font-black text-[#111]">
                TIN KHẨN CẤP
              </span>
            </div>

            {/* Broadcast Photo Monitor */}
            <div className="relative border-x-2 border-[#FACC15] bg-[#0B1120] p-2.5">
              <div className="relative aspect-[4/3.1] overflow-hidden rounded-xl border border-white/20">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                  className="h-full w-full object-cover"
                />
                <EditableSlot
                  slotId="hero-news-tag"
                  label="Nhãn 10 Điểm"
                  defaultText="💯 10 ĐIỂM KHÔNG CÓ NHƯNG"
                  editableText
                  controls={subElementControls}
                  className="absolute left-3 top-3 z-20"
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="inline-block rounded-lg bg-black/75 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#FACC15] backdrop-blur"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
              </div>

              <EditableSlot
                slotId="hero-news-sticker"
                label="Sticker Mèo Máy Phóng Viên"
                controls={subElementControls}
                className="absolute -bottom-7 -right-5 z-20"
              >
                <img
                  src={STICKER_IMG.robocat}
                  alt="Phóng viên Mèo Máy"
                  decoding="async"
                  className="animate-float-gentle h-24 w-24 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)] sm:h-28 sm:w-28"
                />
              </EditableSlot>
            </div>

            {/* Lower-Third Breaking News Chyron */}
            <div className="overflow-hidden rounded-b-2xl border-2 border-t-0 border-[#FACC15] bg-white text-left text-[#111111] shadow-2xl">
              <div className="bg-[#FACC15] px-4 py-1.5 text-[11px] font-black uppercase tracking-wider text-[#111111]">
                ⚡ CHẤN ĐỘNG: CẶP ĐÔI CHÍNH THỨC HẾT Ế — TỚI CÔNG CHUYỆN!
              </div>
              <div className="p-4">
                <h1
                  className={`font-sans font-black tracking-tight text-[#0F172A] ${
                    isMobileFrame ? 'text-2xl' : 'text-3xl sm:text-4xl'
                  }`}
                >
                  {card.groom.shortName} <span className="text-[#DC2626]">&amp;</span>{' '}
                  {card.bride.shortName}
                </h1>
                <p className="mt-1.5 text-xs font-extrabold text-[#DC2626] sm:text-sm">
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
                <EditableSlot
                  slotId="hero-news-quote"
                  label="Câu nói Tin Nóng"
                  defaultText="“Không đi ăn cưới là giận tới kiếp sau luôn nha mấy ní! 😤💖”"
                  editableText
                  controls={subElementControls}
                  inline={false}
                  className="mt-1"
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[11px] font-semibold text-[#475569]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // I. HỘI BẠN THÂN GROUP CHAT & SÍT RỊT ĐÁM CƯỚI (VIP)
    if (heroFrame === 'genz-groupchat') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#EDE9FE] via-[#FDF2F8] to-[#FEF9C3] px-4 pb-16 pt-16 text-center text-[#1F1F1F] sm:px-8 sm:pt-20`}
        >
          <div className="relative z-10 mx-auto max-w-lg">
            {FreeWatermark}

            {/* Messenger / Zalo Group Chat Box */}
            <div className="rounded-3xl border-[3px] border-[#1F1F1F] bg-white p-4 text-left shadow-[7px_7px_0_#EC4899]">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
                <div>
                  <p className="text-xs font-black text-[#7C3AED]">
                    💬 Hội Ăn Cưới Không Trượt Phát Nào (99+)
                  </p>
                  <p className="text-[10px] font-medium text-[#6B7280]">Đang hoạt động • Sít rịt cực căng</p>
                </div>
                <span className="rounded-full bg-[#FEF08A] px-2.5 py-0.5 text-[10px] font-black text-[#1F1F1F]">
                  VIP 🔥
                </span>
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <EditableSlot
                  slotId="hero-chat-msg-1"
                  label="Tin nhắn 1"
                  defaultText="Ê mấy ní, sít rịt tháng này tụi tui chính thức cưới nha 🤫💍"
                  editableText
                  controls={subElementControls}
                  inline={false}
                  className="max-w-[85%]"
                >
                  {({ text, color, bgColor }) => (
                    <div
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="rounded-2xl rounded-tl-sm bg-[#F3F4F6] px-3.5 py-2 font-semibold text-[#1F1F1F]"
                    >
                      {text}
                    </div>
                  )}
                </EditableSlot>
                <div className="flex justify-end">
                  <EditableSlot
                    slotId="hero-chat-msg-2"
                    label="Tin nhắn 2"
                    defaultText="Thiệt hông bà?! 10 điểm không có nhưng — Chốt lịch liền tay! 🔥"
                    editableText
                    controls={subElementControls}
                    className="max-w-[82%]"
                  >
                    {({ text, color, bgColor }) => (
                      <div
                        style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                        className="rounded-2xl rounded-tr-sm bg-[#EC4899] px-3.5 py-2 font-bold text-white shadow-xs"
                      >
                        {text}
                      </div>
                    )}
                  </EditableSlot>
                </div>
                <EditableSlot
                  slotId="hero-chat-msg-3"
                  label="Tin nhắn 3"
                  defaultText="Cứu tui với... sắp làm vợ/chồng người ta rồi! Không đi là giận tới kiếp sau nha 😤💖"
                  editableText
                  controls={subElementControls}
                  inline={false}
                  className="max-w-[88%]"
                >
                  {({ text, color, bgColor }) => (
                    <div
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="rounded-2xl rounded-tl-sm bg-[#FEF3C7] px-3.5 py-2 font-bold text-[#92400E]"
                    >
                      {text}
                    </div>
                  )}
                </EditableSlot>
              </div>

              {/* Couple Photo with Pinned 3D Chibi Sticker */}
              <div className="relative mt-4">
                <div className="aspect-[4/3.1] overflow-hidden rounded-2xl border-2 border-[#1F1F1F]">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <EditableSlot
                  slotId="hero-chat-sticker"
                  label="Sticker Chibi"
                  controls={subElementControls}
                  className="absolute -bottom-7 -right-5 z-20"
                >
                  <img
                    src={STICKER_IMG.weddingChibi}
                    alt="Sticker Chibi"
                    decoding="async"
                  className="animate-float-gentle-alt h-26 w-26 object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)] sm:h-30 sm:w-30"
                  />
                </EditableSlot>
              </div>

              <div className="mt-5 text-center">
                <h1
                  className={`font-sans font-black tracking-tight text-[#1F1F1F] ${
                    isMobileFrame ? 'text-2xl' : 'text-3xl sm:text-4xl'
                  }`}
                >
                  {card.groom.shortName} <span className="text-[#EC4899]">♡</span>{' '}
                  {card.bride.shortName}
                </h1>
                <p className="mt-1.5 inline-block rounded-full border-2 border-[#1F1F1F] bg-[#FEF08A] px-4 py-1 text-xs font-extrabold text-[#1F1F1F]">
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[#6B7280]">{card.lunarDateDisplay}</p>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // J. WORLD TOUR & SLAY TỚI NÓC (VIP GEN Z CONCERT PASS)
    if (heroFrame === 'genz-tour') {
      return (
        <section
          className={`relative ${topOffset} overflow-hidden bg-gradient-to-br from-[#0B041A] via-[#26074D] to-[#6B126E] px-4 pb-16 pt-16 text-center text-white sm:px-8 sm:pt-20`}
        >
          <div className="pointer-events-none absolute -left-16 top-16 h-60 w-60 rounded-full bg-[#22D3EE]/25 blur-[90px]" />
          <div className="pointer-events-none absolute -right-16 bottom-12 h-60 w-60 rounded-full bg-[#FF3D9A]/35 blur-[90px]" />

          <div className="relative z-10 mx-auto max-w-lg">
            {FreeWatermark}

            <EditableSlot
              slotId="hero-tour-top"
              label="Nhãn Tiêu Đề World Tour"
              defaultText="★ THE HẾT Ế WORLD TOUR 2027 ★"
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <div
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/70 bg-[#22D3EE]/15 px-4 py-1 font-mono text-[10px] font-black uppercase tracking-[0.24em] text-[#A3E635] backdrop-blur"
                >
                  <span>{text}</span>
                </div>
              )}
            </EditableSlot>

            <div className="relative mt-6 rounded-[30px] border-2 border-[#FF3D9A] bg-[#120726]/95 p-3.5 shadow-[0_0_32px_rgba(255,61,154,0.35)]">
              <div className="flex items-center justify-between px-1 pb-2.5 font-mono text-[10px] font-bold text-[#22D3EE]">
                <EditableSlot
                  slotId="hero-tour-pass"
                  label="Ô VIP All Access Pass"
                  defaultText="VIP ALL ACCESS PASS"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <span style={color ? { color } : undefined}>{text}</span>
                  )}
                </EditableSlot>
                <EditableSlot
                  slotId="hero-tour-badge"
                  label="Ô Over Hợp"
                  defaultText="OVER HỢP ✨"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="rounded bg-[#FF3D9A] px-2 py-0.5 text-white"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
              </div>

              <div className="relative">
                <div className="aspect-[4/3.2] overflow-hidden rounded-2xl border border-white/25">
                  <img
                    src={card.heroPhotoUrl}
                    alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-3 left-1/2 z-20 -translate-x-1/2">
                  <EditableSlot
                    slotId="hero-tour-ribbon"
                    label="Ô Slay Từ Lễ Đường"
                    defaultText="🪩 SLAY TỪ LỄ ĐƯỜNG TỚI BÀN TIỆC"
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color, bgColor }) => (
                      <span
                        style={{ ...(color ? { color } : {}), ...(bgColor ? { background: bgColor } : {}) }}
                        className="inline-block max-w-full rounded-full bg-gradient-to-r from-[#FF3D9A] via-[#A855F7] to-[#22D3EE] px-4 py-1 text-center text-[10px] font-black uppercase leading-snug tracking-wider text-white shadow-lg"
                      >
                        {text}
                      </span>
                    )}
                  </EditableSlot>
                </div>
                <EditableSlot
                  slotId="hero-tour-sticker"
                  label="Sticker Vầng Trăng Hoa"
                  controls={subElementControls}
                  className="absolute -bottom-4 -right-3 z-20 sm:-right-5"
                >
                  <img
                    src={STICKER_IMG.magicMoon}
                    alt="Sticker Neon Moon"
                    decoding="async"
                  className="animate-float-gentle h-18 w-18 object-contain drop-shadow-[0_10px_20px_rgba(34,211,238,0.5)] sm:h-22 sm:w-22"
                  />
                </EditableSlot>
              </div>

              <div className="mt-7 pb-1">
                <EditableSlot
                  slotId="hero-names"
                  label="Tên Cặp Đôi Trên Bìa"
                  controls={subElementControls}
                  inline={false}
                >
                  {({ color }) => (
                    <h1
                      style={color ? { color } : undefined}
                      className={`font-sans font-black tracking-tight text-[#FDF4FF] ${
                        isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                      }`}
                    >
                      {card.groom.shortName} <span className="text-[#FF3D9A]">×</span>{' '}
                      {card.bride.shortName}
                    </h1>
                  )}
                </EditableSlot>
                <EditableSlot
                  slotId="hero-date"
                  label="Dòng Ngày & Giờ Cưới"
                  controls={subElementControls}
                  className="mt-2"
                >
                  {({ color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="font-mono text-xs font-bold tracking-widest text-[#22D3EE] sm:text-sm"
                    >
                      {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                    </p>
                  )}
                </EditableSlot>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                  <EditableSlot
                    slotId="hero-tour-pill-1"
                    label="Ô Không Say Không Về"
                    defaultText="🥂 Không say không về!"
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color, bgColor }) => (
                      <span
                        style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                        className="inline-block rounded-full border border-[#FDE047]/60 bg-[#FDE047]/15 px-3 py-0.5 text-[10px] font-bold text-[#FDE047]"
                      >
                        {text}
                      </span>
                    )}
                  </EditableSlot>
                  <EditableSlot
                    slotId="hero-tour-pill-2"
                    label="Ô Tới Công Chuyện"
                    defaultText="🔥 Tới công chuyện!"
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color, bgColor }) => (
                      <span
                        style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                        className="inline-block rounded-full border border-[#FF3D9A]/60 bg-[#FF3D9A]/15 px-3 py-0.5 text-[10px] font-bold text-[#FF9CE3]"
                      >
                        {text}
                      </span>
                    )}
                  </EditableSlot>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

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
            <EditableSlot
              slotId="hero-bday-party-top"
              label="Nhãn Happy Birthday"
              defaultText={`HAPPY BIRTHDAY • ${bdayAge}`}
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <div
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#F472B6]/40 bg-white/90 px-4 py-1 text-[10px] font-extrabold uppercase tracking-[0.26em] text-[#DB2777] shadow-sm"
                >
                  <Cake className="h-3.5 w-3.5" />
                  <span>{text}</span>
                </div>
              )}
            </EditableSlot>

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
              {stickerPack?.primarySticker && (
                <EditableSlot
                  slotId="hero-bday-party-sticker"
                  label="Sticker Sinh Nhật"
                  controls={subElementControls}
                  className="absolute -bottom-5 -right-7 z-20"
                >
                  <img
                    src={stickerPack.primarySticker}
                    alt={stickerPack.label}
                    decoding="async"
                  className="animate-float-gentle-alt h-24 w-24 object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.22)] sm:h-28 sm:w-28"
                  />
                </EditableSlot>
              )}
              <div className="relative z-20 mx-auto -mt-5">
                <EditableSlot
                  slotId="hero-bday-age-pill"
                  label="Ô Cột Mốc Tuổi"
                  defaultText={bdayAge}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <div
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { background: bgColor } : {}) }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-lg"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>{text}</span>
                    </div>
                  )}
                </EditableSlot>
              </div>
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Nhân Vật Chính"
              controls={subElementControls}
              inline={false}
              className="mt-5"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif font-bold tracking-tight text-[#4C1D3D] ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName}
                </h1>
              )}
            </EditableSlot>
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
            <EditableSlot
              slotId="hero-bday-vip-top"
              label="Nhãn Birthday Gala"
              defaultText={`BIRTHDAY GALA • ${bdayAge}`}
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <div
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1 text-[10px] font-bold uppercase tracking-[0.28em] backdrop-blur-md ${
                    isY2kBday
                      ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE]'
                      : isDarkBday
                        ? 'border-[#F2D68A]/55 bg-black/40 text-[#F5DFA9]'
                        : 'border-[#C5A059]/50 bg-white/85 text-[#8F6E2C]'
                  }`}
                >
                  <Crown className="h-3 w-3" />
                  <span>{text}</span>
                </div>
              )}
            </EditableSlot>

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
              <div className="relative z-20 mx-auto -mt-5">
                <EditableSlot
                  slotId="hero-bday-vip-age"
                  label="Ô Cột Mốc Tuổi VIP"
                  defaultText={bdayAge}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <div
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { background: bgColor } : {}) }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-[11px] font-bold uppercase tracking-[0.2em] shadow-lg ${
                        isY2kBday
                          ? 'bg-gradient-to-r from-[#FF3D9A] to-[#06B6D4] text-white'
                          : 'bg-gradient-to-r from-[#C59B3F] via-[#F0D58A] to-[#C59B3F] text-[#241604]'
                      }`}
                    >
                      <Cake className="h-3.5 w-3.5" />
                      <span>{text}</span>
                    </div>
                  )}
                </EditableSlot>
              </div>
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Nhân Vật Chính"
              controls={subElementControls}
              inline={false}
              className="mt-6"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif font-semibold tracking-tight ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName}
                </h1>
              )}
            </EditableSlot>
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
              <EditableSlot
                slotId="hero-editorial-masthead"
                label="Tiêu Đề Báo Cưới"
                defaultText="THE WEDDING JOURNAL"
                editableText
                controls={subElementControls}
              >
                {({ text, color }) => (
                  <p
                    style={color ? { color } : undefined}
                    className="font-serif text-lg font-black uppercase tracking-[0.24em] sm:text-2xl"
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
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
              <EditableSlot
                slotId="hero-names"
                label="Tên Cặp Đôi Trên Bìa"
                controls={subElementControls}
                inline={false}
              >
                {({ color }) => (
                  <h1
                    style={color ? { color } : undefined}
                    className={`font-serif font-bold leading-none tracking-tight ${
                      isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-5xl md:text-6xl'
                    }`}
                  >
                    {card.groom.shortName}{' '}
                    <span className="font-normal italic text-[#9C7B3C]">&amp;</span>{' '}
                    {card.bride.shortName}
                  </h1>
                )}
              </EditableSlot>
              <EditableSlot
                slotId="hero-editorial-sub"
                label="Dòng Phụ Đề Báo Cưới"
                defaultText={`Chính Thức Về Chung Một Nhà • ${card.weddingTimeDisplay}`}
                editableText
                controls={subElementControls}
                className="mt-2.5"
              >
                {({ text, color }) => (
                  <p
                    style={color ? { color } : undefined}
                    className={`text-[11px] uppercase tracking-[0.24em] ${tokens.mutedColor}`}
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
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
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-[#111111]/20 px-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-[#1F1F1F] sm:justify-between">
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
              <EditableSlot
                slotId="hero-imperial-emblem"
                label="Huy Hiệu Song Hỷ 囍"
                defaultText="囍"
                editableText
                controls={subElementControls}
              >
                {({ text, color, bgColor }) => (
                  <div
                    style={{ ...(color ? { color } : {}), ...(bgColor ? { background: bgColor } : {}) }}
                    className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#F2D68A] bg-gradient-to-br from-[#9C1B24] to-[#5E0A10] font-serif text-2xl font-bold text-[#F9E3A6] shadow-[0_0_28px_rgba(226,194,117,0.4)]"
                  >
                    <span className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-[#E2C275]/55" />
                    {text}
                  </div>
                )}
              </EditableSlot>
              <EditableSlot
                slotId="hero-imperial-top"
                label="Dòng Lễ Thành Hôn"
                defaultText={isVipCard ? 'LỄ THÀNH HÔN • SONG HỶ LÂM MÔN' : 'THÔNG TIN LỄ CƯỚI'}
                editableText
                controls={subElementControls}
                className="mt-3"
              >
                {({ text, color }) => (
                  <p
                    style={color ? { color } : undefined}
                    className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F2D68A] sm:tracking-[0.34em]"
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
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
                <div className="relative z-20 mx-auto -mt-5">
                  <EditableSlot
                    slotId="hero-imperial-monogram"
                    label="Huy Hiệu Tên Viết Tắt"
                    defaultText={monogram}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color, bgColor }) => (
                      <div
                        style={{ ...(color ? { color } : {}), ...(bgColor ? { background: bgColor } : {}) }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#F2D68A] bg-gradient-to-r from-[#8F1821] via-[#A91E29] to-[#8F1821] px-4 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FCE6AA] shadow-lg"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{text}</span>
                      </div>
                    )}
                  </EditableSlot>
                </div>
              )}
              {stickerPack?.primarySticker && (
                <EditableSlot
                  slotId="hero-imperial-sticker"
                  label="Sticker Áo Dài Chibi"
                  controls={subElementControls}
                  className="absolute -bottom-6 -right-8 z-20"
                >
                  <img
                    src={stickerPack.primarySticker}
                    alt={stickerPack.label}
                    decoding="async"
                  className="animate-float-gentle h-24 w-24 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)] sm:h-28 sm:w-28"
                  />
                </EditableSlot>
              )}
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi Trên Bìa"
              controls={subElementControls}
              inline={false}
              className="mt-6"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif font-semibold tracking-tight text-[#FFF8EC] drop-shadow-sm ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName} <span className="italic text-[#E8CFA0]">&amp;</span>{' '}
                  {card.bride.shortName}
                </h1>
              )}
            </EditableSlot>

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
      const isOcean = card.themeId === 'ocean-azure';
      if (isOcean) {
        return (
          <section
            className={`relative ${topOffset} overflow-hidden bg-gradient-to-b from-[#0369A1] via-[#0EA5E9] to-[#E0F2FE] px-4 pb-16 pt-16 text-center text-[#082F49] sm:px-8 sm:pt-20`}
          >
            <div className="relative z-10 mx-auto max-w-lg">
              {FreeWatermark}
              <EditableSlot
                slotId="hero-ocean-pass"
                label="Nhãn Chuyến Bay Cưới"
                defaultText="WEDDING BOARDING PASS • HAN ✈ PHÚ QUỐC"
                editableText
                controls={subElementControls}
              >
                {({ text, color, bgColor }) => (
                  <div
                    style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/20 px-4 py-1 text-[10px] font-extrabold uppercase tracking-[0.26em] text-white backdrop-blur-md"
                  >
                    <Plane className="h-3.5 w-3.5" />
                    <span>{text}</span>
                  </div>
                )}
              </EditableSlot>

              <div className="relative mx-auto mt-6 max-w-[285px] sm:max-w-[330px]">
                <div className="overflow-hidden rounded-t-full rounded-b-3xl border-[4px] border-white bg-white p-2 shadow-[0_24px_60px_rgba(3,105,161,0.35)]">
                  <div className="aspect-[3/3.8] overflow-hidden rounded-t-full rounded-b-2xl">
                    <img
                      src={card.heroPhotoUrl}
                      alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-7 rounded-3xl border border-white/80 bg-white/92 px-6 py-4 shadow-xl backdrop-blur">
                <EditableSlot
                  slotId="hero-ocean-sub"
                  label="Nhãn Hành Khách Danh Dự"
                  defaultText="Hành Khách Danh Dự • Save The Date"
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color }) => (
                    <p
                      style={color ? { color } : undefined}
                      className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#0284C7]"
                    >
                      {text}
                    </p>
                  )}
                </EditableSlot>
                <EditableSlot
                  slotId="hero-names"
                  label="Tên Cặp Đôi Trên Bìa"
                  controls={subElementControls}
                  inline={false}
                >
                  {({ color }) => (
                    <h1
                      style={color ? { color } : undefined}
                      className={`mt-1 font-serif font-bold text-[#082F49] ${
                        isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                      }`}
                    >
                      {card.groom.shortName}{' '}
                      <span className="font-normal italic text-[#0284C7]">&amp;</span>{' '}
                      {card.bride.shortName}
                    </h1>
                  )}
                </EditableSlot>
                <p className="mt-2 text-xs font-bold text-[#0369A1] sm:text-sm">
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
                <p className="mt-1 text-[11px] italic text-[#64748B]">
                  ({card.lunarDateDisplay})
                </p>
              </div>
            </div>
          </section>
        );
      }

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
              <EditableSlot
                slotId="hero-arch-eyebrow"
                label="Nhãn The Wedding Invitation"
                defaultText="THE WEDDING INVITATION OF"
                editableText
                controls={subElementControls}
              >
                {({ text, color }) => (
                  <p
                    style={color ? { color } : undefined}
                    className={`text-[10px] font-bold uppercase tracking-[0.3em] ${tokens.accentText}`}
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
              <span className="h-px w-8 bg-[#C5A059]/60" />
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi Trên Bìa"
              controls={subElementControls}
              inline={false}
              className="mt-2.5"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif italic font-semibold ${tokens.headingColor} ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-5xl md:text-6xl'
                  }`}
                >
                  {card.groom.shortName}{' '}
                  <span className={`font-normal ${tokens.accentText}`}>&amp;</span>{' '}
                  {card.bride.shortName}
                </h1>
              )}
            </EditableSlot>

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
            <EditableSlot
              slotId="hero-botanical-top"
              label="Nhãn Sân Vườn"
              defaultText={isVipCard ? 'Botanical Couture' : 'Save The Date'}
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <span
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className={`inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/30 ${tokens.badgeBg} ${tokens.badgeText} px-4 py-1 text-[10px] font-bold uppercase tracking-[0.24em]`}
                >
                  <Sparkles className="h-3 w-3" /> {text}
                </span>
              )}
            </EditableSlot>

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

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi Trên Bìa"
              controls={subElementControls}
              inline={false}
              className="mt-8"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif italic font-semibold ${tokens.headingColor} ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName} &amp; {card.bride.shortName}
                </h1>
              )}
            </EditableSlot>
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
            <EditableSlot
              slotId="hero-chibi-top"
              label="Nhãn Chốt Đơn"
              defaultText="Chốt đơn về chung một nhà!"
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <span
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#3B2F2F] bg-[#FEF08A] px-4 py-1 text-[11px] font-extrabold text-[#3B2F2F] shadow-[3px_3px_0_#3B2F2F]"
                >
                  <Heart className="h-3 w-3 fill-[#FF6B8B] text-[#FF6B8B]" /> {text}
                </span>
              )}
            </EditableSlot>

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
              {stickerPack?.primarySticker && (
                <EditableSlot
                  slotId="hero-chibi-sticker"
                  label="Sticker Chibi"
                  controls={subElementControls}
                  className="absolute -bottom-7 -right-6 z-20"
                >
                  <img
                    src={stickerPack.primarySticker}
                    alt={stickerPack.label}
                    decoding="async"
                  className="animate-float-gentle-alt h-24 w-24 object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.24)] sm:h-28 sm:w-28"
                  />
                </EditableSlot>
              )}
              {isVipCard && (
                <div className="mt-2.5 flex items-center justify-between px-1 text-[10px] font-extrabold uppercase tracking-wider text-[#BE123C]">
                  <EditableSlot
                    slotId="hero-chibi-vip"
                    label="Nhãn VIP Scrapbook"
                    defaultText="★ VIP SCRAPBOOK"
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => <span style={color ? { color } : undefined}>{text}</span>}
                  </EditableSlot>
                  <span>{card.weddingTimeDisplay}</span>
                </div>
              )}
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi Trên Bìa"
              controls={subElementControls}
              inline={false}
              className="mt-6"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-sans font-extrabold tracking-tight text-[#3B2F2F] ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-5xl'
                  }`}
                >
                  {card.groom.shortName} <span className="text-[#FF6B8B]">♡</span> {card.bride.shortName}
                </h1>
              )}
            </EditableSlot>
            <EditableSlot
              slotId="hero-date"
              label="Khung Ngày & Giờ Cưới"
              controls={subElementControls}
              className="mt-2.5"
            >
              {({ color, bgColor }) => (
                <p
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-block rounded-full border-2 border-[#3B2F2F] bg-white px-4 py-1 text-xs font-bold text-[#3B2F2F] shadow-[3px_3px_0_#FBCFE8]"
                >
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
              )}
            </EditableSlot>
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
            <EditableSlot
              slotId="hero-anime-top"
              label="Nhãn Chapter Anime"
              defaultText="CHAPTER 01 • SAKURA WEDDING 桜"
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <div
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#4C1D42] bg-white px-4 py-1 text-[10px] font-black uppercase tracking-widest text-[#DB2777] shadow-[3px_3px_0_#4C1D42]"
                >
                  <Music className="h-3 w-3" />
                  <span>{text}</span>
                </div>
              )}
            </EditableSlot>

            <div className="relative mx-auto mt-5 max-w-md rounded-3xl border-2 border-[#4C1D42] bg-white p-2.5 shadow-[7px_7px_0_#F472B6]">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                  className="h-full w-full object-cover"
                />
              </div>
              {stickerPack?.primarySticker && (
                <EditableSlot
                  slotId="hero-anime-sticker"
                  label="Sticker Anime"
                  controls={subElementControls}
                  className="absolute -right-6 -top-6 z-20"
                >
                  <img
                    src={stickerPack.primarySticker}
                    alt={stickerPack.label}
                    decoding="async"
                  className="animate-float-gentle h-22 w-22 object-contain drop-shadow-[0_10px_18px_rgba(236,72,153,0.32)] sm:h-26 sm:w-26"
                  />
                </EditableSlot>
              )}
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi Trên Bìa"
              controls={subElementControls}
              inline={false}
              className="mt-6"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-serif font-bold text-[#4C1D42] ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName} <span className="text-[#EC4899]">✦</span> {card.bride.shortName}
                </h1>
              )}
            </EditableSlot>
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
            <EditableSlot
              slotId="hero-y2k-top"
              label="Nhãn Y2K Edition"
              defaultText="Y2K VIP EDITION // 2027"
              editableText
              controls={subElementControls}
            >
              {({ text, color, bgColor }) => (
                <span
                  style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/60 bg-[#22D3EE]/15 px-4 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#A3E635] backdrop-blur"
                >
                  <Star className="h-3 w-3 fill-current" /> {text}
                </span>
              )}
            </EditableSlot>

            <div className="relative mx-auto mt-6 flex h-56 w-56 items-center justify-center rounded-full bg-gradient-to-tr from-[#22D3EE] via-[#FF3D9A] to-[#A3E635] p-1.5 shadow-[0_0_50px_rgba(255,61,154,0.5)] sm:h-64 sm:w-64">
              <div className="h-full w-full overflow-hidden rounded-full border-4 border-[#120826]">
                <img
                  src={card.heroPhotoUrl}
                  alt={`${card.groom.shortName} & ${card.bride.shortName}`}
                  className="h-full w-full object-cover"
                />
              </div>
              {isVipCard && (
                <EditableSlot
                  slotId="hero-y2k-disc"
                  label="Icon Đĩa CD Xoay"
                  controls={subElementControls}
                  className="absolute -bottom-2 right-2 z-20"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#22D3EE] bg-[#120826] text-[#FF3D9A] shadow-lg">
                    <Disc3 className="h-6 w-6 animate-spin-slow" />
                  </div>
                </EditableSlot>
              )}
            </div>

            <EditableSlot
              slotId="hero-names"
              label="Tên Cặp Đôi Trên Bìa"
              controls={subElementControls}
              inline={false}
              className="mt-6"
            >
              {({ color }) => (
                <h1
                  style={color ? { color } : undefined}
                  className={`font-sans font-black tracking-tight text-[#FDF4FF] ${
                    isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-4xl md:text-5xl'
                  }`}
                >
                  {card.groom.shortName} <span className="text-[#FF3D9A]">×</span> {card.bride.shortName}
                </h1>
              )}
            </EditableSlot>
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
          <EditableSlot
            slotId="hero-std-eyebrow"
            label="Nhãn Trân Trọng Kính Mời"
            defaultText={isVipCard ? 'Trân Trọng Kính Mời' : 'Save The Date'}
            editableText
            controls={subElementControls}
            className="mb-3"
          >
            {({ text, color, bgColor }) => (
              <div
                style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                className="inline-flex items-center gap-2 rounded-full border border-[#F2D68A]/40 bg-black/35 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#F5DFA9] backdrop-blur-md sm:text-[11px]"
              >
                <Sparkles className="h-3 w-3 text-[#E8CFA0]" />
                <span>{text}</span>
              </div>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-names"
            label="Tên Cặp Đôi Trên Bìa"
            controls={subElementControls}
            inline={false}
          >
            {({ color }) => (
              <h1
                style={color ? { color } : undefined}
                className={`mt-2 font-serif font-semibold leading-tight tracking-tight text-white drop-shadow-md ${
                  isMobileFrame ? 'text-3xl' : 'text-3xl sm:text-5xl md:text-6xl'
                }`}
              >
                {card.groom.shortName}
                <span className="mx-2 font-normal italic text-[#F2D68A] sm:mx-3">&amp;</span>
                {card.bride.shortName}
              </h1>
            )}
          </EditableSlot>

          <EditableSlot
            slotId="hero-date"
            label="Khung Ngày & Giờ Cưới"
            controls={subElementControls}
            className="mt-4"
          >
            {({ color, bgColor }) => (
              <div
                style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-black/30 px-4 py-1.5 backdrop-blur-md"
              >
                <p
                  className={`font-medium tracking-wide text-[#FAF3E6] ${
                    isMobileFrame ? 'text-xs' : 'text-sm sm:text-base'
                  }`}
                >
                  {card.weddingDateDisplay} • {card.weddingTimeDisplay}
                </p>
              </div>
            )}
          </EditableSlot>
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
      style={{ '--hero-photo-position': `${heroFocalPoint.x}% ${heroFocalPoint.y}%` } as React.CSSProperties}
      className="hero-image-frame relative"
    >
      <InteractiveSectionBlock
        blockId="hero"
        label="Ô Bìa Thiệp"
        transform={card.customDesign?.heroTransform}
        controls={blockControls}
      >
        {renderHeroBody()}
      </InteractiveSectionBlock>
      {isPreview && (
        <button
          type="button"
          data-image-asset="hero"
          data-studio-chrome="true"
          className="absolute bottom-3 right-3 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/40 bg-[#1F1F1F]/85 px-3 py-1.5 text-[10.5px] font-semibold text-[#F5DFA9] shadow-lg transition hover:bg-[#1F1F1F] active:scale-95"
          title="Chạm để thay ảnh bìa chính hoặc chỉnh khung"
        >
          <Camera className="h-3.5 w-3.5 shrink-0" />
          <span>Sửa ảnh bìa</span>
        </button>
      )}
      <CanvasElementsLayer
        elements={(card.customDesign?.canvasElements || []).filter((el) => el.scope !== 'card')}
        interactive={Boolean(canvasOverlay?.interactive)}
        instantTouchDrag={Boolean(canvasOverlay?.instantTouchDrag)}
        selectedId={canvasOverlay?.selectedId}
        onSelect={canvasOverlay?.onSelect}
        onLongPressActivate={canvasOverlay?.onLongPressActivate}
        onMoveElement={canvasOverlay?.onMoveElement}
        onResizeElement={canvasOverlay?.onResizeElement}
        onUpdateElement={canvasOverlay?.onUpdateElement}
        onDuplicateElement={canvasOverlay?.onDuplicateElement}
        onDropNewElement={canvasOverlay?.onDropNewElement}
        onDeleteElement={canvasOverlay?.onDeleteElement}
      />
    </div>
  );
});
