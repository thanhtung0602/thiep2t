import React from 'react';
import { Calendar, CalendarPlus, Clock, Download, ExternalLink, Heart, MapPin, Sparkles, Ticket } from 'lucide-react';
import { ThemeStickerPack } from '../data/themeStickerPacks';
import { TemplateCoverLayout, WeddingCardData, WeddingEvent } from '../types/wedding';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendarExport';
import { CardVisualStyle, StyleTokens } from '../utils/cardDesignSystem';
import { TemplateBodyBlueprint } from '../utils/templateBodyBlueprints';
import { sanitizeExternalUrl } from '../utils/slugify';
import { StyleCardDecor, StyleSectionHeader } from './CardStyleOrnaments';
import { BidirectionalRevealBox, GentlePortraitCard, GentlePortraitPhoto } from './CardMotionReveal';
import { KineticTextBlock } from './KineticTextMotion';
import { resolveTemplateGiftSignature } from '../utils/templateGiftSignatures';
import { EditableSlot, SubElementControls } from './EditableSlot';
import { LuckyEnvelope3DCard } from './LuckyEnvelope3DCard';
import { ThemeVisualTokens } from './ThemeTokens';

interface SharedBodyProps {
  card: WeddingCardData;
  tokens: ThemeVisualTokens;
  visualStyle: CardVisualStyle;
  styleTokens: StyleTokens;
  styleSurfaceClass: string;
  stickerPack: ThemeStickerPack | null;
  isVipCard: boolean;
  isBirthday: boolean;
  birthdayAge: string;
  isMobileFrame: boolean;
  sectionPadClass: string;
  cardPadClass: string;
  twoColClass: string;
  threeColClass: string;
  subElementControls?: SubElementControls;
  bidirectionalMotion?: boolean;
  blueprint?: TemplateBodyBlueprint;
}

/**
 * 1. DISTINCT POST-OPEN COUPLE / CELEBRANT SECTION LAYOUTS
 * Renders genuinely different structural layouts per visual style family + persistent theme stickers.
 */
export const CardCoupleSection: React.FC<SharedBodyProps> = React.memo(({
  card,
  tokens,
  visualStyle,
  styleTokens,
  styleSurfaceClass,
  stickerPack,
  isVipCard,
  isBirthday,
  birthdayAge,
  isMobileFrame,
  sectionPadClass,
  cardPadClass,
  twoColClass,
  subElementControls,
  bidirectionalMotion = true,
  blueprint,
}) => {
  const customDesign = card.customDesign;
  const coupleLayout = blueprint?.coupleLayout;
  const isCharacterTheme = Boolean(stickerPack && stickerPack.heroFrame !== 'none');
  const isPlayfulLayout =
    isCharacterTheme ||
    visualStyle === 'chibi-kawaii' ||
    visualStyle === 'anime-manga' ||
    visualStyle === 'birthday-party';

  // === BIRTHDAY CELEBRANT SPOTLIGHT ===
  if (isBirthday) {
    return (
      <section
        className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
      >
        <div className="mx-auto max-w-3xl">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow="Nhân Vật Chính Của Bữa Tiệc"
            title={`Happy Birthday ${card.groom.shortName}`}
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />

          <GentlePortraitCard
            side="center"
            bidirectional={bidirectionalMotion}
            className={`relative mx-auto mt-8 max-w-xl ${styleSurfaceClass} ${
              isMobileFrame ? 'p-5 text-center' : 'p-5 text-center sm:grid sm:grid-cols-[150px_1fr] sm:items-center sm:gap-6 sm:p-7 sm:text-left'
            }`}
          >
            <StyleCardDecor visualStyle={visualStyle} variant="family" />

            {stickerPack?.bodySticker && (
              <img loading="lazy" decoding="async"
                src={stickerPack.bodySticker}
                alt={stickerPack.label}
                className="pointer-events-none absolute -right-4 -top-7 z-20 h-20 w-20 object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.25)] sm:h-24 sm:w-24"
              />
            )}

            <div className="mx-auto flex flex-col items-center">
              <div className="inline-block rounded-3xl border-2 border-[#C5A059] bg-white p-1.5 shadow-lg">
                <div className="h-28 w-28 overflow-hidden rounded-2xl">
                  <GentlePortraitPhoto
                    src={card.groom.avatarUrl}
                    data-image-asset="groom-avatar"
                    alt={card.groom.fullName}
                    bidirectional={bidirectionalMotion}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <span
                className={`-mt-3 inline-block rounded-full ${tokens.accentBg} ${tokens.buttonTextOnAccent} px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow`}
              >
                {birthdayAge}
              </span>
            </div>

            <div className="mt-4 sm:mt-0">
              <p className={`text-[10px] font-bold uppercase tracking-[0.22em] ${tokens.accentText}`}>
                ★ STAR OF THE PARTY
              </p>
              <KineticTextBlock role="hero-name" delay={0.12}>
                <h3 className={`mt-1 font-serif text-2xl font-bold ${tokens.headingColor}`}>
                  {card.groom.fullName}
                </h3>
              </KineticTextBlock>
              {card.groom.fatherName && (
                <p className={`mt-2 text-xs font-semibold ${tokens.bodyColor}`}>
                  {card.groom.fatherName}
                </p>
              )}
              {card.lunarDateDisplay && (
                <p className={`mt-1 text-xs italic ${tokens.mutedColor}`}>
                  {card.lunarDateDisplay}
                </p>
              )}
              {card.groom.familyAddress && (
                <p className={`mt-2 text-[11px] leading-relaxed ${tokens.mutedColor}`}>
                  📍 {card.groom.familyAddress}
                </p>
              )}
            </div>
          </GentlePortraitCard>
        </div>
      </section>
    );
  }

  // === BLUEPRINT LAYOUT 1: SPLIT BANNER — Full-Width Left/Right Contrast Split with Center Crest ===
  if (coupleLayout === 'split-banner') {
    return (
      <section className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}>
        <div className="mx-auto max-w-4xl">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow="Hai Gia Đình Trân Trọng Báo Tin"
            title="Chú Rể & Cô Dâu"
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />
          <div className={`relative mt-7 ${isMobileFrame ? 'grid grid-cols-1 divide-y divide-current/12' : 'grid grid-cols-1 divide-y divide-current/12 md:grid-cols-2 md:divide-x md:divide-y-0'}`}>
            {[
              { person: card.groom, label: 'Nhà Trai', asset: 'groom-avatar' as const, side: 'left' as const },
              { person: card.bride, label: 'Nhà Gái', asset: 'bride-avatar' as const, side: 'right' as const },
            ].map(({ person, label, asset, side }, idx) => (
              <GentlePortraitCard key={label} side={side} delay={idx * 0.12} bidirectional={bidirectionalMotion} className="flex min-w-0 flex-col items-center break-words px-4 py-6 text-center sm:px-7">
                <span className={`text-[10px] font-semibold uppercase tracking-[0.28em] ${tokens.accentText}`}>
                  {label}
                </span>
                <div className={`mt-4 h-32 w-32 overflow-hidden rounded-full border ${tokens.accentBorder} bg-white/80 p-1 shadow-[0_12px_28px_-12px_rgba(32,24,18,0.22)] sm:h-36 sm:w-36`}>
                  <GentlePortraitPhoto src={person.avatarUrl} data-image-asset={asset} alt={person.fullName} bidirectional={bidirectionalMotion} className="h-full w-full rounded-full object-cover" />
                </div>
                <KineticTextBlock role={idx === 0 ? 'groom-name' : 'bride-name'} delay={0.1 + idx * 0.1}>
                  <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }} className={`mt-4 text-2xl font-semibold ${tokens.headingColor}`}>{person.fullName || person.shortName}</h3>
                </KineticTextBlock>
                <p className={`mt-1 text-[11px] font-medium uppercase tracking-[0.2em] ${tokens.accentText}`}>{person.roleTitle}</p>
                <div className={`mt-3 space-y-0.5 text-xs ${tokens.bodyColor}`}>
                  <p>{person.fatherName}</p>
                  <p>{person.motherName}</p>
                  <p className={`pt-1 text-[11px] ${tokens.mutedColor}`}>{person.familyAddress}</p>
                </div>
              </GentlePortraitCard>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // === BLUEPRINT LAYOUT 2: VERTICAL ALTERNATING — Alternating Left/Right Portrait Rows ===
  if (coupleLayout === 'vertical-alternating') {
    return (
      <section className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}>
        <div className="mx-auto max-w-3xl">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow="Trân Trọng Giới Thiệu"
            title="Cặp Đôi & Song Thân"
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />
          <div className="mt-8 space-y-5">
            {[
              { person: card.groom, label: 'Nhà Trai', asset: 'groom-avatar' as const, reverse: false },
              { person: card.bride, label: 'Nhà Gái', asset: 'bride-avatar' as const, reverse: true },
            ].map(({ person, label, asset, reverse }, idx) => (
              <GentlePortraitCard
                key={label}
                side={reverse ? 'right' : 'left'}
                delay={idx * 0.14}
                bidirectional={bidirectionalMotion}
                className={`flex flex-col items-center gap-5 border-b border-current/10 py-5 text-center last:border-b-0 ${isMobileFrame ? '' : reverse ? 'sm:flex-row-reverse sm:px-4 sm:text-right' : 'sm:flex-row sm:px-4 sm:text-left'}`}
              >
                <div className={`h-32 w-32 shrink-0 overflow-hidden rounded-full border ${tokens.accentBorder} bg-white/80 p-1 shadow-[0_12px_28px_-12px_rgba(32,24,18,0.2)] sm:h-36 sm:w-36`}>
                  <GentlePortraitPhoto src={person.avatarUrl} data-image-asset={asset} alt={person.fullName} bidirectional={bidirectionalMotion} className="h-full w-full rounded-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-[10px] font-bold uppercase tracking-[0.26em] ${tokens.accentText}`}>{label} • {person.roleTitle}</p>
                  <KineticTextBlock role={idx === 0 ? 'groom-name' : 'bride-name'} delay={0.1 + idx * 0.1}>
                    <h3 className={`mt-1 font-serif text-2xl font-bold ${tokens.headingColor}`}>{person.fullName || person.shortName}</h3>
                  </KineticTextBlock>
                  <div className={`mt-2.5 space-y-0.5 text-xs ${tokens.bodyColor}`}>
                    <p className="font-medium">{person.fatherName} &amp; {person.motherName}</p>
                    <p className={`text-[11px] ${tokens.mutedColor}`}>{person.familyAddress}</p>
                  </div>
                </div>
              </GentlePortraitCard>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // === BLUEPRINT LAYOUT 3: CIRCULAR MEDALLIONS — Twin Framed Cameo Medallions + Center Heart ===
  if (coupleLayout === 'circular-medallions') {
    return (
      <section className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}>
        <div className="mx-auto max-w-4xl text-center">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow="Nhân Duyên Trăm Năm"
            title="Chú Rể & Cô Dâu"
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />
          <div className={`mt-8 grid items-center gap-6 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-[1fr_auto_1fr]'}`}>
            <GentlePortraitCard side="left" bidirectional={bidirectionalMotion} className="flex min-w-0 flex-col items-center break-words">
              <div className={`h-36 w-36 rounded-full border ${tokens.accentBorder} bg-white/75 p-1.5 shadow-[0_14px_32px_-14px_rgba(32,24,18,0.22)] sm:h-40 sm:w-40`}>
                <GentlePortraitPhoto src={card.groom.avatarUrl} data-image-asset="groom-avatar" alt={card.groom.fullName} bidirectional={bidirectionalMotion} className="h-full w-full rounded-full object-cover" />
              </div>
              <p className={`mt-4 text-[10px] font-semibold uppercase tracking-[0.28em] ${tokens.accentText}`}>Nhà Trai</p>
              <KineticTextBlock role="groom-name" delay={0.1}>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }} className={`mt-1 text-2xl font-semibold ${tokens.headingColor}`}>{card.groom.fullName}</h3>
              </KineticTextBlock>
              <p className={`mt-1.5 text-xs ${tokens.bodyColor}`}>{card.groom.fatherName} · {card.groom.motherName}</p>
              <p className={`mt-0.5 text-[11px] ${tokens.mutedColor}`}>{card.groom.familyAddress}</p>
            </GentlePortraitCard>

            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-current/20">
              <Heart className={`h-4 w-4 ${tokens.accentText}`} />
            </div>

            <GentlePortraitCard side="right" delay={0.14} bidirectional={bidirectionalMotion} className="flex min-w-0 flex-col items-center break-words">
              <div className={`h-36 w-36 rounded-full border ${tokens.accentBorder} bg-white/75 p-1.5 shadow-[0_14px_32px_-14px_rgba(32,24,18,0.22)] sm:h-40 sm:w-40`}>
                <GentlePortraitPhoto src={card.bride.avatarUrl} data-image-asset="bride-avatar" alt={card.bride.fullName} bidirectional={bidirectionalMotion} className="h-full w-full rounded-full object-cover" />
              </div>
              <p className={`mt-4 text-[10px] font-semibold uppercase tracking-[0.28em] ${tokens.accentText}`}>Nhà Gái</p>
              <KineticTextBlock role="bride-name" delay={0.18}>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }} className={`mt-1 text-2xl font-semibold ${tokens.headingColor}`}>{card.bride.fullName}</h3>
              </KineticTextBlock>
              <p className={`mt-1.5 text-xs ${tokens.bodyColor}`}>{card.bride.fatherName} · {card.bride.motherName}</p>
              <p className={`mt-0.5 text-[11px] ${tokens.mutedColor}`}>{card.bride.familyAddress}</p>
            </GentlePortraitCard>
          </div>
        </div>
      </section>
    );
  }

  // === BLUEPRINT LAYOUT 4: MAGAZINE MONOGRAM — Clean Editorial Grid with Oversized Watermark Initials ===
  if (coupleLayout === 'magazine-monogram') {
    return (
      <section className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}>
        <div className="mx-auto max-w-4xl">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow="Editorial Profile"
            title="Hai Gia Đình & Cặp Đôi"
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />
          <div className={`mt-8 grid gap-5 ${twoColClass}`}>
            {[
              { person: card.groom, label: 'GROOM • NHÀ TRAI', asset: 'groom-avatar' as const, side: 'left' as const },
              { person: card.bride, label: 'BRIDE • NHÀ GÁI', asset: 'bride-avatar' as const, side: 'right' as const },
            ].map(({ person, label, asset, side }, idx) => (
              <GentlePortraitCard key={label} side={side} delay={idx * 0.14} bidirectional={bidirectionalMotion} className={`relative min-w-0 overflow-hidden border ${tokens.cardBorder} ${tokens.cardBg} p-4 text-left shadow-sm sm:p-6`}>
                <span aria-hidden="true" className={`pointer-events-none absolute -right-2 -top-4 font-serif text-8xl font-light opacity-10 ${tokens.headingColor}`}>
                  {(person.shortName || 'W').charAt(0)}
                </span>
                <p className={`text-[9.5px] font-bold uppercase tracking-[0.28em] ${tokens.accentText}`}>{label}</p>
                <div className="mt-4 flex items-center gap-3.5 sm:gap-4">
                  <div className="h-24 w-20 shrink-0 overflow-hidden border border-current/15 shadow-xs">
                    <GentlePortraitPhoto src={person.avatarUrl} data-image-asset={asset} alt={person.fullName} bidirectional={bidirectionalMotion} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 break-words">
                    <KineticTextBlock role={idx === 0 ? 'groom-name' : 'bride-name'} delay={0.1 + idx * 0.1}>
                      <h3 className={`font-serif text-lg font-bold leading-snug sm:text-xl ${tokens.headingColor}`}>{person.fullName}</h3>
                    </KineticTextBlock>
                    <p className={`mt-1 text-[11px] italic ${tokens.mutedColor}`}>{person.roleTitle}</p>
                  </div>
                </div>
                <div className={`mt-4 break-words border-t ${tokens.cardBorder} pt-3 text-xs ${tokens.bodyColor}`}>
                  <p>{person.fatherName} &amp; {person.motherName}</p>
                  <p className={`mt-0.5 text-[11px] ${tokens.mutedColor}`}>{person.familyAddress}</p>
                </div>
              </GentlePortraitCard>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // === LAYOUT A: EDITORIAL NEWSPAPER — Horizontal Press Dossier ===
  if (coupleLayout === 'editorial-dossier' || (!coupleLayout && visualStyle === 'editorial-newspaper')) {
    const isNoir = card.themeId === 'monochrome-noir';
    return (
      <section
        className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
      >
        <div className="mx-auto max-w-4xl">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow="Trân Trọng Báo Tin"
            title="Hồ Sơ Cô Dâu & Chú Rể"
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />

          <div
            className={`mt-8 grid ${twoColClass} divide-y border-y border-current/15 ${
              isMobileFrame ? '' : 'md:divide-x md:divide-y-0'
            } divide-current/15`}
          >
            {/* Groom Press Column */}
            <GentlePortraitCard
              side="left"
              bidirectional={bidirectionalMotion}
              className="flex items-start gap-4 p-5 sm:p-6"
            >
              <div className="h-24 w-20 shrink-0 overflow-hidden border-2 border-[#111111] bg-white p-0.5 sm:h-28 sm:w-24">
                <GentlePortraitPhoto
                  src={card.groom.avatarUrl}
                  data-image-asset="groom-avatar"
                  alt={card.groom.fullName}
                  delay={0.1}
                  bidirectional={bidirectionalMotion}
                  className={`h-full w-full object-cover ${isNoir ? 'grayscale contrast-115' : ''}`}
                />
              </div>
              <div className="min-w-0 flex-1 break-words text-left">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-[#7A5D24]">
                  GROOM • NHÀ TRAI
                </p>
                <KineticTextBlock role="groom-name" delay={0.1}>
                  <h3 className="mt-1 font-serif text-xl font-black leading-tight text-[#111111] sm:text-2xl">
                    {card.groom.fullName || card.groom.shortName}
                  </h3>
                </KineticTextBlock>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#525252]">
                  {card.groom.roleTitle}
                </p>
                <div className="my-2.5 h-px bg-[#111111]/25" />
                <p className="text-xs font-semibold text-[#1F1F1F]">{card.groom.fatherName}</p>
                <p className="text-xs font-semibold text-[#1F1F1F]">{card.groom.motherName}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#525252]">
                  {card.groom.familyAddress}
                </p>
              </div>
            </GentlePortraitCard>

            {/* Bride Press Column */}
            <GentlePortraitCard
              side="right"
              delay={0.28}
              bidirectional={bidirectionalMotion}
              className="flex flex-row-reverse items-start gap-4 p-5 sm:p-6"
            >
              <div className="h-24 w-20 shrink-0 overflow-hidden border-2 border-[#111111] bg-white p-0.5 sm:h-28 sm:w-24">
                <GentlePortraitPhoto
                  src={card.bride.avatarUrl}
                  data-image-asset="bride-avatar"
                  alt={card.bride.fullName}
                  delay={0.36}
                  bidirectional={bidirectionalMotion}
                  className={`h-full w-full object-cover ${isNoir ? 'grayscale contrast-115' : ''}`}
                />
              </div>
              <div className="min-w-0 flex-1 break-words text-right">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-[#7A5D24]">
                  BRIDE • NHÀ GÁI
                </p>
                <KineticTextBlock role="bride-name" delay={0.18}>
                  <h3 className="mt-1 font-serif text-xl font-black leading-tight text-[#111111] sm:text-2xl">
                    {card.bride.fullName || card.bride.shortName}
                  </h3>
                </KineticTextBlock>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#525252]">
                  {card.bride.roleTitle}
                </p>
                <div className="my-2.5 h-px bg-[#111111]/25" />
                <p className="text-xs font-semibold text-[#1F1F1F]">{card.bride.fatherName}</p>
                <p className="text-xs font-semibold text-[#1F1F1F]">{card.bride.motherName}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#525252]">
                  {card.bride.familyAddress}
                </p>
              </div>
            </GentlePortraitCard>
          </div>
        </div>
      </section>
    );
  }

  // === LAYOUT B: GALA CINEMA & GEN Z Y2K — Full-Bleed Poster Portrait Cards ===
  if (visualStyle === 'gala-cinema' || visualStyle === 'genz-y2k') {
    const isY2k = visualStyle === 'genz-y2k';
    const people = [
      { key: 'groom', sideLabel: isY2k ? 'PLAYER 01 // CHÚ RỂ' : 'NHÀ TRAI • CHÚ RỂ', person: card.groom },
      { key: 'bride', sideLabel: isY2k ? 'PLAYER 02 // CÔ DÂU' : 'NHÀ GÁI • CÔ DÂU', person: card.bride },
    ];
    return (
      <section
        className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
      >
        <div className="mx-auto max-w-4xl">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow={isY2k ? 'COUPLE LINEUP' : 'Trân Trọng Báo Tin'}
            title="Lễ Thành Hôn & Lễ Vu Quy"
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />

          {stickerPack?.genzQuotes && stickerPack.genzQuotes.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {stickerPack.genzQuotes.map((quote, qIdx) => (
                <EditableSlot
                  key={qIdx}
                  slotId={`body-quote-dark-${qIdx}`}
                  label={`Câu nói ${qIdx + 1}`}
                  defaultText={`“${quote}”`}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="inline-block rounded-full border border-[#22D3EE]/70 bg-[#140A29]/90 px-3.5 py-1 text-[11px] font-bold text-[#FDE047] shadow-[0_0_16px_rgba(255,61,154,0.28)]"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
              ))}
            </div>
          )}

          <div className={`mt-8 grid ${twoColClass} gap-5 sm:gap-6`}>
            {people.map(({ key, sideLabel, person }, pIdx) => (
              <GentlePortraitCard
                key={key}
                side={pIdx === 0 ? 'left' : 'right'}
                delay={pIdx * 0.28}
                bidirectional={bidirectionalMotion}
                className={`group relative overflow-hidden rounded-3xl border ${
                  isY2k
                    ? 'border-[#FF3D9A]/55 bg-[#140A29]/64 shadow-[0_0_28px_rgba(255,61,154,0.18)]'
                    : 'border-[#E2C275]/45 bg-[#0D1322]/62 shadow-xl'
                }`}
              >
                <div
                  data-image-asset={key === 'groom' ? 'groom-avatar' : 'bride-avatar'}
                  className="relative aspect-[3/4] w-full overflow-hidden"
                >
                  <GentlePortraitPhoto
                    src={person.avatarUrl}
                    data-image-asset={key === 'groom' ? 'groom-avatar' : 'bride-avatar'}
                    alt={person.fullName}
                    delay={0.16 + pIdx * 0.28}
                    bidirectional={bidirectionalMotion}
                    className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${
                      isY2k
                        ? 'from-[#140A29] via-[#140A29]/40 to-transparent'
                        : 'from-[#0D1322] via-[#0D1322]/35 to-transparent'
                    }`}
                  />
                  <EditableSlot
                    slotId={`couple-side-${key}`}
                    label={`Nhãn ${key === 'groom' ? 'Nhà Trai' : 'Nhà Gái'}`}
                    defaultText={sideLabel}
                    editableText
                    controls={subElementControls}
                    className="absolute left-4 top-4 z-20"
                  >
                    {({ text, color, bgColor }) => (
                      <span
                        style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                        className={`inline-block rounded-full border px-3 py-1 text-[9px] font-bold uppercase tracking-[0.22em] ${
                          isY2k
                            ? 'border-[#22D3EE]/60 bg-[#140A29]/75 font-mono text-[#22D3EE]'
                            : 'border-[#E2C275]/55 bg-black/50 text-[#F5DFA9]'
                        }`}
                      >
                        {text}
                      </span>
                    )}
                  </EditableSlot>
                </div>

                <div className="relative -mt-10 px-5 pb-6 text-center text-white">
                  <EditableSlot
                    slotId={`couple-role-${key}`}
                    label={`Danh xưng ${key === 'groom' ? 'Chú Rể' : 'Cô Dâu'}`}
                    defaultText={person.roleTitle}
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color }) => (
                      <p
                        style={color ? { color } : undefined}
                        className={`text-[10px] font-bold uppercase tracking-[0.24em] ${
                          isY2k ? 'text-[#FF3D9A]' : 'text-[#E2C275]'
                        }`}
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>
                  <KineticTextBlock role={key === 'groom' ? 'groom-name' : 'bride-name'} delay={0.12}>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-white">
                      {person.fullName || person.shortName}
                    </h3>
                  </KineticTextBlock>
                  <div
                    className={`mx-auto my-3 h-px w-16 ${
                      isY2k ? 'bg-[#22D3EE]/50' : 'bg-[#E2C275]/45'
                    }`}
                  />
                  <div className="space-y-0.5 text-xs text-white/85">
                    <p className="font-medium">{person.fatherName}</p>
                    <p className="font-medium">{person.motherName}</p>
                    <p className="pt-1 text-[11px] text-white/65">{person.familyAddress}</p>
                  </div>
                </div>
              </GentlePortraitCard>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // === LAYOUT C: PLAYFUL STICKER / CARTOON / ANIME — Character Profile Cards + Pinned Die-Cut Sticker ===
  if (isPlayfulLayout) {
    return (
      <section
        className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
      >
        <div className="mx-auto max-w-4xl">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow={stickerPack?.accentBadge || 'Nhân Vật Chính Của Câu Chuyện'}
            title="Chú Rể & Cô Dâu"
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />

          {stickerPack?.genzQuotes && stickerPack.genzQuotes.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {stickerPack.genzQuotes.map((quote, qIdx) => (
                <EditableSlot
                  key={qIdx}
                  slotId={`body-quote-playful-${qIdx}`}
                  label={`Câu nói ${qIdx + 1}`}
                  defaultText={`“${quote}”`}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="inline-block rounded-full border-2 border-[#3B2F2F] bg-[#FEF08A] px-3.5 py-1 text-[11px] font-extrabold text-[#1F1F1F] shadow-[2px_2px_0_#3B2F2F]"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
              ))}
            </div>
          )}

          <div className={`relative mt-9 grid ${twoColClass} gap-6`}>
            {/* Floating Center Heart Connector (Desktop) */}
            {!isMobileFrame && (
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 md:flex">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#3B2F2F] bg-[#FEF08A] text-[#E11D48] shadow-[3px_3px_0_#3B2F2F]">
                  <Heart className="h-5 w-5 fill-current" />
                </div>
              </div>
            )}

            {/* Groom Character Card */}
            <GentlePortraitCard
              side="left"
              bidirectional={bidirectionalMotion}
              className={`relative ${styleSurfaceClass} ${cardPadClass} text-left`}
            >
              <StyleCardDecor visualStyle={visualStyle} variant="family" />
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 -rotate-3 overflow-hidden rounded-2xl border-2 border-[#3B2F2F] bg-white p-0.5 shadow-[4px_4px_0_#3B2F2F] sm:h-24 sm:w-24">
                  <GentlePortraitPhoto
                    src={card.groom.avatarUrl}
                    data-image-asset="groom-avatar"
                    alt={card.groom.fullName}
                    delay={0.1}
                    bidirectional={bidirectionalMotion}
                    className="h-full w-full rounded-xl object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <EditableSlot
                    slotId="couple-team-groom"
                    label="Nhãn Team Chú Rể"
                    defaultText="💙 Team Chú Rể"
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color, bgColor }) => (
                      <span
                        style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                        className="inline-block rounded-full border border-[#0284C7] bg-[#E0F2FE] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0369A1]"
                      >
                        {text}
                      </span>
                    )}
                  </EditableSlot>
                  <KineticTextBlock role="groom-name" delay={0.1}>
                    <h3 className={`mt-1.5 font-serif text-xl font-bold ${tokens.headingColor}`}>
                      {card.groom.fullName || card.groom.shortName}
                    </h3>
                  </KineticTextBlock>
                  <p className={`text-[11px] font-semibold ${tokens.mutedColor}`}>
                    {card.groom.roleTitle}
                  </p>
                </div>
              </div>
              <div className="mt-4 rounded-2xl border border-dashed border-current/20 bg-black/[0.025] p-3 text-xs">
                <p className={`font-semibold ${tokens.headingColor}`}>{card.groom.fatherName}</p>
                <p className={`font-semibold ${tokens.headingColor}`}>{card.groom.motherName}</p>
                <p className={`mt-1 text-[11px] leading-relaxed ${tokens.mutedColor}`}>
                  📍 {card.groom.familyAddress}
                </p>
              </div>
            </GentlePortraitCard>

            {/* Bride Character Card + Persistent Theme Character Sticker Pinned at Corner */}
            <GentlePortraitCard
              side="right"
              delay={0.28}
              bidirectional={bidirectionalMotion}
              className={`relative ${styleSurfaceClass} ${cardPadClass} text-left`}
            >
              <StyleCardDecor visualStyle={visualStyle} variant="family" />
              {stickerPack?.bodySticker && (
                <img loading="lazy" decoding="async"
                  src={stickerPack.bodySticker}
                  alt={stickerPack.label}
                  className="pointer-events-none absolute -bottom-5 -right-4 z-20 h-20 w-20 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.24)] sm:h-24 sm:w-24"
                />
              )}
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 rotate-3 overflow-hidden rounded-2xl border-2 border-[#3B2F2F] bg-white p-0.5 shadow-[4px_4px_0_#EC4899] sm:h-24 sm:w-24">
                  <GentlePortraitPhoto
                    src={card.bride.avatarUrl}
                    data-image-asset="bride-avatar"
                    alt={card.bride.fullName}
                    delay={0.36}
                    bidirectional={bidirectionalMotion}
                    className="h-full w-full rounded-xl object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <EditableSlot
                    slotId="couple-team-bride"
                    label="Nhãn Team Cô Dâu"
                    defaultText="💖 Team Cô Dâu"
                    editableText
                    controls={subElementControls}
                  >
                    {({ text, color, bgColor }) => (
                      <span
                        style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                        className="inline-block rounded-full border border-[#DB2777] bg-[#FCE7F3] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#BE185D]"
                      >
                        {text}
                      </span>
                    )}
                  </EditableSlot>
                  <KineticTextBlock role="bride-name" delay={0.18}>
                    <h3 className={`mt-1.5 font-serif text-xl font-bold ${tokens.headingColor}`}>
                      {card.bride.fullName || card.bride.shortName}
                    </h3>
                  </KineticTextBlock>
                  <p className={`text-[11px] font-semibold ${tokens.mutedColor}`}>
                    {card.bride.roleTitle}
                  </p>
                </div>
              </div>
              <div className="mt-4 rounded-2xl border border-dashed border-current/20 bg-black/[0.025] p-3 pr-14 text-xs">
                <p className={`font-semibold ${tokens.headingColor}`}>{card.bride.fatherName}</p>
                <p className={`font-semibold ${tokens.headingColor}`}>{card.bride.motherName}</p>
                <p className={`mt-1 text-[11px] leading-relaxed ${tokens.mutedColor}`}>
                  📍 {card.bride.familyAddress}
                </p>
              </div>
            </GentlePortraitCard>
          </div>
        </div>
      </section>
    );
  }

  // === LAYOUT D: IMPERIAL ROYAL — Ceremonial Song Hỷ Dual Pillars + 3D Ao Dai Chibi Sticker ===
  if (visualStyle === 'imperial-royal') {
    return (
      <section
        className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
      >
        <div className="mx-auto max-w-4xl">
          <StyleSectionHeader
            visualStyle={visualStyle}
            tokens={tokens}
            eyebrow="Trân Trọng Báo Tin"
            title="Lễ Thành Hôn & Lễ Vu Quy"
            isMobileFrame={isMobileFrame}
            customAccentColor={customDesign?.customAccentColor}
            sectionIndex="01"
          />

          {/* Ceremonial Couple Banner with Persistent 3D Ao Dai Chibi Medallion */}
          {stickerPack?.bodySticker && (
            <BidirectionalRevealBox
              yOffset={18}
              scaleFrom={0.88}
              duration={0.95}
              bidirectional={bidirectionalMotion}
              className="mt-6"
              innerClassName="flex justify-center"
            >
              <img
                loading="lazy"
                decoding="async"
                src={stickerPack.bodySticker}
                alt="Sticker Chibi Áo Dài Cưới"
                className="h-28 w-28 object-contain drop-shadow-[0_12px_20px_rgba(139,30,36,0.22)] sm:h-32 sm:w-32"
              />
            </BidirectionalRevealBox>
          )}

          <div className={`relative mt-6 grid ${twoColClass} gap-5 sm:gap-8`}>
            {!isMobileFrame && (
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 md:flex">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#E2C275] bg-gradient-to-br from-[#8B1E24] to-[#53080F] font-serif text-2xl font-bold text-[#FCE6AA] shadow-xl">
                  囍
                </div>
              </div>
            )}

            {[
              { label: 'NHÀ TRAI', person: card.groom },
              { label: 'NHÀ GÁI', person: card.bride },
            ].map(({ label, person }, pIdx) => (
              <GentlePortraitCard
                key={label}
                side={pIdx === 0 ? 'left' : 'right'}
                delay={pIdx * 0.28}
                bidirectional={bidirectionalMotion}
                className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-center`}
              >
                <StyleCardDecor visualStyle={visualStyle} variant="family" />
                <EditableSlot
                  slotId={`couple-imperial-${label}`}
                  label={`Nhãn ${label}`}
                  defaultText={label}
                  editableText
                  controls={subElementControls}
                >
                  {({ text, color, bgColor }) => (
                    <span
                      style={{ ...(color ? { color } : {}), ...(bgColor ? { backgroundColor: bgColor } : {}) }}
                      className="inline-block rounded-full border border-[#C5A059] bg-[#8B1E24] px-4 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-[#FCE6AA]"
                    >
                      {text}
                    </span>
                  )}
                </EditableSlot>
                <div
                  data-image-asset={pIdx === 0 ? 'groom-avatar' : 'bride-avatar'}
                  className="mx-auto mt-4 inline-block rounded-t-full border-2 border-[#C5A059] bg-[#FAF3E6] p-1.5 shadow-md"
                >
                  <div className="h-24 w-20 overflow-hidden rounded-t-full">
                    <GentlePortraitPhoto
                      src={person.avatarUrl}
                      data-image-asset={pIdx === 0 ? 'groom-avatar' : 'bride-avatar'}
                      alt={person.fullName}
                      delay={0.16 + pIdx * 0.28}
                      bidirectional={bidirectionalMotion}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#9B7426]">
                  {person.roleTitle}
                </p>
                <KineticTextBlock role={pIdx === 0 ? 'groom-name' : 'bride-name'} delay={0.1 + pIdx * 0.1}>
                  <h3 className={`mt-1 font-serif text-2xl font-semibold ${tokens.headingColor}`}>
                    {person.fullName || person.shortName}
                  </h3>
                </KineticTextBlock>
                <div className="mx-auto my-3 h-px w-20 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
                <div className="space-y-1 text-xs">
                  <p className={`font-semibold ${tokens.headingColor}`}>{person.fatherName}</p>
                  <p className={`font-semibold ${tokens.headingColor}`}>{person.motherName}</p>
                  <p className={`pt-1 text-[11px] leading-relaxed ${tokens.mutedColor}`}>
                    {person.familyAddress}
                  </p>
                </div>
              </GentlePortraitCard>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // === LAYOUT E: BOTANICAL GARDEN & ARCHITECTURAL ARCH — Tilted Linen Polaroids + Arch Ribbons ===
  return (
    <section
      className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
    >
      <div className="mx-auto max-w-4xl">
        <StyleSectionHeader
          visualStyle={visualStyle}
          tokens={tokens}
          eyebrow="Trân Trọng Báo Tin"
          title="Chú Rể & Cô Dâu"
          isMobileFrame={isMobileFrame}
          customAccentColor={customDesign?.customAccentColor}
          sectionIndex="01"
        />

        <div className={`mt-9 grid ${twoColClass} gap-6 sm:gap-8`}>
          {[
            { label: 'Nhà Trai', person: card.groom, tilt: '-rotate-2' },
            { label: 'Nhà Gái', person: card.bride, tilt: 'rotate-2' },
          ].map(({ label, person, tilt }, pIdx) => (
            <GentlePortraitCard
              key={label}
              side={pIdx === 0 ? 'left' : 'right'}
              delay={pIdx * 0.28}
              bidirectional={bidirectionalMotion}
              className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-center`}
            >
              <StyleCardDecor visualStyle={visualStyle} variant="family" />
              <div
                data-image-asset={pIdx === 0 ? 'groom-avatar' : 'bride-avatar'}
                className={`mx-auto w-36 ${tilt} border border-[#E5DEC9] bg-white p-2 pb-5 shadow-lg transition duration-500 hover:rotate-0`}
              >
                <div className="aspect-[3/3.4] overflow-hidden">
                  <GentlePortraitPhoto
                    src={person.avatarUrl}
                    data-image-asset={pIdx === 0 ? 'groom-avatar' : 'bride-avatar'}
                    alt={person.fullName}
                    delay={0.16 + pIdx * 0.28}
                    bidirectional={bidirectionalMotion}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-1.5 font-serif text-[11px] italic text-[#6B645C]">{label}</p>
              </div>

              <EditableSlot
                slotId={`couple-botanical-role-${label}`}
                label={`Danh xưng ${label}`}
                defaultText={person.roleTitle}
                editableText
                controls={subElementControls}
                className="mt-5"
              >
                {({ text, color }) => (
                  <p
                    style={color ? { color } : undefined}
                    className={`text-[10px] font-bold uppercase tracking-[0.24em] ${tokens.accentText}`}
                  >
                    {text}
                  </p>
                )}
              </EditableSlot>
              <KineticTextBlock role={pIdx === 0 ? 'groom-name' : 'bride-name'} delay={0.1 + pIdx * 0.1}>
                <h3 className={`mt-1 font-serif italic text-2xl font-semibold ${tokens.headingColor}`}>
                  {person.fullName || person.shortName}
                </h3>
              </KineticTextBlock>
              <div className={`mx-auto my-3.5 h-px w-16 ${tokens.dividerColor}`} />
              <div className="space-y-1 text-xs">
                <p className={`font-medium ${tokens.headingColor}`}>{person.fatherName}</p>
                <p className={`font-medium ${tokens.headingColor}`}>{person.motherName}</p>
                <p className={`pt-1 text-[11px] leading-relaxed ${tokens.mutedColor}`}>
                  {person.familyAddress}
                </p>
              </div>
              {isVipCard && (
                <span
                  className={`mt-4 inline-block ${styleTokens.badgePillClass} ${tokens.badgeBg} ${tokens.badgeText} px-3 py-0.5 text-[10px] font-semibold`}
                >
                  {label}
                </span>
              )}
            </GentlePortraitCard>
          ))}
        </div>
      </div>
    </section>
  );
});

/**
 * 2. DISTINCT POST-OPEN STORY SECTION LAYOUTS
 */
export const CardStorySection: React.FC<SharedBodyProps> = React.memo(({
  card,
  tokens,
  visualStyle,
  styleSurfaceClass,
  stickerPack,
  isVipCard,
  isMobileFrame,
  cardPadClass,
  bidirectionalMotion = true,
  blueprint,
}) => {
  const secondaryPhoto = card.gallery[1] || card.heroPhotoUrl;
  const isCharacterTheme = Boolean(stickerPack && stickerPack.heroFrame !== 'none');
  const storyLayout = blueprint?.storyLayout;

  // Dedicated Blueprint Story Layouts (stationery-letter & pullquote-card)
  if (storyLayout === 'stationery-letter') {
    return (
      <section className={isMobileFrame ? 'px-3 pb-8 pt-2' : 'px-4 pb-12 pt-2'}>
        <BidirectionalRevealBox yOffset={24} scaleFrom={0.97} duration={0.95} bidirectional={bidirectionalMotion} className="mx-auto max-w-3xl">
          <div className={`relative overflow-hidden ${cardPadClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-current/15 pb-3 text-[9.5px] font-semibold uppercase tracking-[0.18em] sm:text-[10px] sm:tracking-[0.24em]">
              <span className={tokens.accentText}>THƯ TAY GỬI BẠN</span>
              <span className={tokens.mutedColor}>{card.weddingDateDisplay}</span>
            </div>
            <KineticTextBlock role="subheading" delay={0.12}>
              <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }} className={`mt-5 italic font-medium ${tokens.headingColor} ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl'}`}>
                {card.loveStoryTitle}
              </h3>
            </KineticTextBlock>
            <p className={`mt-3 text-xs leading-[1.95] sm:text-sm ${tokens.bodyColor}`}>
              {card.loveStoryText}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <span style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }} className={`text-lg italic ${tokens.headingColor}`}>
                — {card.groom.shortName} &amp; {card.bride.shortName}
              </span>
            </div>
          </div>
        </BidirectionalRevealBox>
      </section>
    );
  }

  if (storyLayout === 'pullquote-card') {
    return (
      <section className={isMobileFrame ? 'px-3 pb-8 pt-2' : 'px-4 pb-12 pt-2'}>
        <BidirectionalRevealBox yOffset={24} scaleFrom={0.97} duration={0.95} bidirectional={bidirectionalMotion} className="mx-auto max-w-3xl">
          <div className={`relative overflow-hidden border-l-2 ${tokens.accentBorder} ${cardPadClass} text-left`}>
            <span className={`font-serif text-5xl leading-none opacity-30 ${tokens.accentText}`}>“</span>
            <KineticTextBlock role="subheading" delay={0.12}>
              <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }} className={`-mt-2 font-semibold ${tokens.headingColor} ${isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl'}`}>
                {card.loveStoryTitle}
              </h3>
            </KineticTextBlock>
            <p className={`mt-3 text-xs italic leading-relaxed sm:text-sm ${tokens.bodyColor}`}>
              {card.loveStoryText}
            </p>
            <p className={`mt-4 text-[10px] font-semibold uppercase tracking-[0.28em] ${tokens.accentText}`}>
              {card.groom.shortName} &amp; {card.bride.shortName} · LOVE STORY
            </p>
          </div>
        </BidirectionalRevealBox>
      </section>
    );
  }

  return (
    <section className={isMobileFrame ? 'px-3 pb-8 pt-2' : 'px-4 pb-12 pt-2'}>
      <BidirectionalRevealBox
        yOffset={26}
        scaleFrom={0.97}
        duration={1.0}
        bidirectional={bidirectionalMotion}
        className="mx-auto max-w-4xl"
      >
        {/* A. EDITORIAL MAGAZINE — Modern Couture Feature Story */}
        {storyLayout === 'magazine-columns' || (!storyLayout && visualStyle === 'editorial-newspaper') ? (
          <div className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-left`}>
            <div className="flex items-center justify-between border-b border-current/15 pb-2.5 text-[9.5px] font-semibold uppercase tracking-[0.24em] opacity-75">
              <span>FEATURE STORY</span>
              <span>
                {card.groom.shortName.toUpperCase()} &amp; {card.bride.shortName.toUpperCase()}
              </span>
            </div>
            <KineticTextBlock role="subheading" delay={0.12}>
              <h3
                style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
                className={`mt-4 font-medium tracking-tight ${tokens.headingColor} ${
                  isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                {card.loveStoryTitle}
              </h3>
            </KineticTextBlock>
            <p className={`mt-3 text-xs leading-relaxed ${tokens.bodyColor} first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-4xl first-letter:font-medium first-letter:leading-none sm:columns-2 sm:gap-6 sm:text-sm`}>
              {card.loveStoryText}
            </p>
          </div>
        ) : storyLayout === 'sticker-chat' || (!storyLayout && (isCharacterTheme || visualStyle === 'chibi-kawaii' || visualStyle === 'anime-manga' || visualStyle === 'birthday-party')) ? (
          /* B. SCRAPBOOK / COMIC STORY PANEL + PERSISTENT CHARACTER STICKER */
          <div
            className={`relative ${styleSurfaceClass} ${cardPadClass} text-left ${
              isMobileFrame ? '' : 'sm:grid sm:grid-cols-[1.25fr_0.9fr] sm:items-center sm:gap-6'
            }`}
          >
            <StyleCardDecor visualStyle={visualStyle} variant="story" />

            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-current/25 bg-[#FEF08A]/85 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#3B2F2F]">
                <Sparkles className="h-3 w-3 text-[#E11D48]" />
                <span>{stickerPack?.accentBadge || 'OUR STORY ♡'}</span>
              </span>
              <KineticTextBlock role="subheading" delay={0.12}>
                <h3
                  className={`mt-3 font-serif font-bold ${tokens.headingColor} ${
                    isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {card.loveStoryTitle}
                </h3>
              </KineticTextBlock>
              <p className={`mt-3 text-xs leading-relaxed sm:text-sm ${tokens.mutedColor}`}>
                {card.loveStoryText}
              </p>
            </div>

            <div className="relative mt-6 sm:mt-0">
              <div className="mx-auto max-w-[280px] rotate-2 rounded-2xl border-2 border-[#3B2F2F] bg-white p-2 shadow-[5px_5px_0_rgba(0,0,0,0.16)]">
                <div className="aspect-[3/4] overflow-hidden rounded-xl">
                  <img loading="lazy" decoding="async"
                    src={secondaryPhoto}
                    alt={card.loveStoryTitle}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
              {stickerPack?.primarySticker && (
                <img loading="lazy" decoding="async"
                  src={stickerPack.primarySticker}
                  alt={stickerPack.label}
                  className="pointer-events-none absolute -bottom-5 -left-5 z-20 h-20 w-20 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.28)] sm:h-24 sm:w-24"
                />
              )}
            </div>
          </div>
        ) : storyLayout === 'photo-split' || (!storyLayout && (visualStyle === 'botanical-garden' || visualStyle === 'architectural-arch')) ? (
          /* C. POSTCARD & LOVE LETTER ASYMMETRIC SPLIT */
          <div
            className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-center ${
              isMobileFrame ? '' : 'sm:grid sm:grid-cols-[0.85fr_1.25fr] sm:items-center sm:gap-8 sm:text-left'
            }`}
          >
            <StyleCardDecor visualStyle={visualStyle} variant="story" />
            <div className="relative mx-auto w-full max-w-[240px]">
              <div className="overflow-hidden rounded-t-full rounded-b-2xl border-2 border-[#C5A059]/60 bg-white p-1.5 shadow-lg">
                <div className="aspect-[3/3.6] overflow-hidden rounded-t-full rounded-b-xl">
                  <img loading="lazy" decoding="async"
                    src={secondaryPhoto}
                    alt={card.loveStoryTitle}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              {stickerPack?.bodySticker && (
                <img loading="lazy" decoding="async"
                  src={stickerPack.bodySticker}
                  alt={stickerPack.label}
                  className="pointer-events-none absolute -bottom-4 -right-4 h-20 w-20 object-contain drop-shadow-lg"
                />
              )}
            </div>
            <div className="mt-5 sm:mt-0">
              <p className={`text-[10px] font-bold uppercase tracking-[0.26em] ${tokens.accentText}`}>
                LOVE LETTER • CÂU CHUYỆN CỦA CHÚNG MÌNH
              </p>
              <KineticTextBlock role="subheading" delay={0.12}>
                <h3
                  className={`mt-2 font-serif italic font-semibold ${tokens.headingColor} ${
                    isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {card.loveStoryTitle}
                </h3>
              </KineticTextBlock>
              <p className={`mt-3 text-xs leading-relaxed sm:text-sm ${tokens.mutedColor}`}>
                {card.loveStoryText}
              </p>
            </div>
          </div>
        ) : visualStyle === 'genz-y2k' ? (
          /* D. MODERN PEARL-NOIR STORY EDITORIAL */
          <div className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-center`}>
            <StyleCardDecor visualStyle={visualStyle} variant="story" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E5C68E]">
              OUR LOVE STORY
            </p>
            <KineticTextBlock role="subheading" delay={0.12}>
              <h3
                style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
                className={`mt-2 italic font-medium text-[#FAF4EC] ${
                  isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                {card.loveStoryTitle}
              </h3>
            </KineticTextBlock>
            <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-[#E2D9F3] sm:text-sm">
              {card.loveStoryText}
            </p>
          </div>
        ) : (
          /* E. IMPERIAL ROYAL & GALA CINEMA — Ceremonial / Spotlight Vow Card */
          <div className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-center`}>
            <StyleCardDecor visualStyle={visualStyle} variant="story" />
            {isVipCard && (
              <span className="pointer-events-none select-none font-serif text-6xl leading-none text-[#C5A059]/35">
                “
              </span>
            )}
            <KineticTextBlock role="subheading" delay={0.12}>
              <h3
                className={`${isVipCard ? '-mt-4' : ''} font-serif font-semibold ${tokens.headingColor} ${
                  isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                {card.loveStoryTitle}
              </h3>
            </KineticTextBlock>
            <p className={`mx-auto mt-3 max-w-2xl text-xs leading-relaxed sm:text-sm ${tokens.mutedColor}`}>
              {card.loveStoryText}
            </p>
          </div>
        )}
      </BidirectionalRevealBox>
    </section>
  );
});

/**
 * 3. DISTINCT POST-OPEN EVENTS CARDS (Boarding Pass / Broadsheet / Ceremonial)
 */
export const CardEventsGrid: React.FC<SharedBodyProps> = React.memo(({
  card,
  tokens,
  visualStyle,
  styleSurfaceClass,
  stickerPack,
  isBirthday,
  isMobileFrame,
  cardPadClass,
  bidirectionalMotion = true,
  blueprint,
}) => {
  const eventsLayout = blueprint?.eventsLayout;
  const eventGridClass =
    isMobileFrame || card.events.length <= 1
      ? 'mx-auto max-w-xl grid-cols-1'
      : 'grid-cols-1 md:grid-cols-2';

  const renderCalendarBar = (ev: WeddingEvent, compact = false) => {
    const coupleLabel = isBirthday
      ? `Sinh nhật ${card.groom.shortName}`
      : `Lễ cưới ${card.groom.shortName} & ${card.bride.shortName}`;
    const payload = {
      title: `${ev.title} — ${coupleLabel}`,
      targetIsoDate: card.targetIsoDate,
      eventTime: ev.time || card.weddingTimeDisplay,
      venueName: ev.venueName,
      address: ev.address,
      description: `Trân trọng kính mời Quý khách tới dự ${ev.title} (${coupleLabel}). Địa điểm: ${ev.venueName}, ${ev.address}`,
    };
    const gcalUrl = buildGoogleCalendarUrl(payload);
    return (
      <div className={`flex flex-wrap items-center gap-1.5 ${compact ? 'mt-2.5' : 'mt-3'}`}>
        <a
          href={gcalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border ${tokens.cardBorder} ${tokens.inputBg} px-2.5 py-1.5 text-[10.5px] font-semibold sm:px-3 sm:text-[11px] ${tokens.headingColor} shadow-2xs transition hover:border-[#C5A059] active:scale-95`}
        >
          <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
          <span>Lưu Google Calendar</span>
        </a>
        <button
          type="button"
          onClick={() => downloadIcsFile(payload, `${card.slug}-${ev.id}`)}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border ${tokens.cardBorder} ${tokens.inputBg} px-2.5 py-1.5 text-[10.5px] font-semibold sm:px-3 sm:text-[11px] ${tokens.headingColor} shadow-2xs transition hover:border-[#C5A059] active:scale-95`}
        >
          <Download className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
          <span>Tải lịch (.ics)</span>
        </button>
      </div>
    );
  };

  // DEDICATED EVENTS LAYOUT A: TIMELINE RAIL (Vertical milestone rail!)
  if (eventsLayout === 'timeline-rail') {
    return (
      <div className="relative mx-auto mt-8 max-w-3xl space-y-5 pl-6 before:absolute before:bottom-4 before:left-2 before:top-4 before:w-0.5 before:bg-[#C5A059]/45 sm:mt-10 sm:pl-9">
        {card.events.map((ev, idx) => (
          <BidirectionalRevealBox key={ev.id} delay={idx * 0.1} duration={0.9} yOffset={22} bidirectional={bidirectionalMotion}>
            <div className={`relative rounded-2xl border ${tokens.cardBorder} ${tokens.cardBg} p-5 shadow-sm`}>
              <span className={`absolute -left-[23px] top-6 h-4 w-4 rounded-full border-2 border-white ${tokens.accentBg} shadow sm:-left-[35px]`} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`rounded-full ${tokens.badgeBg} ${tokens.badgeText} px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider`}>
                  {ev.time} • {ev.date}
                </span>
                {ev.lunarDate && <span className={`text-[11px] italic ${tokens.mutedColor}`}>{ev.lunarDate}</span>}
              </div>
              <KineticTextBlock role="subheading" delay={0.08 + idx * 0.06}>
                <h3 className={`mt-2.5 font-serif text-xl font-bold ${tokens.headingColor}`}>{ev.title}</h3>
              </KineticTextBlock>
              <p className={`mt-1 text-xs font-semibold ${tokens.bodyColor}`}>{ev.venueName}</p>
              <p className={`mt-0.5 text-xs ${tokens.mutedColor}`}>{ev.address}</p>
              {renderCalendarBar(ev)}
              {ev.mapUrl && (
                <a
                  href={sanitizeExternalUrl(ev.mapUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-3 inline-flex items-center gap-1.5 text-xs font-bold underline-offset-4 hover:underline ${tokens.accentText}`}
                >
                  <MapPin className="h-3.5 w-3.5" /> Chỉ đường Google Maps <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </BidirectionalRevealBox>
        ))}
      </div>
    );
  }

  // DEDICATED EVENTS LAYOUT B: EDITORIAL ROWS (Crisp Press Schedule Table)
  if (eventsLayout === 'editorial-rows') {
    return (
      <div className={`mx-auto mt-8 max-w-4xl divide-y ${tokens.cardBorder} border-y ${tokens.cardBg} sm:mt-10`}>
        {card.events.map((ev, idx) => (
          <BidirectionalRevealBox key={ev.id} delay={idx * 0.08} duration={0.85} yOffset={18} bidirectional={bidirectionalMotion}>
            {isMobileFrame ? (
              <div className="space-y-2.5 px-2.5 py-5 text-left sm:px-4 sm:py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <p className={`font-serif text-xl font-bold leading-none sm:text-2xl ${tokens.headingColor}`}>{ev.time}</p>
                  <p className={`text-[10px] font-semibold uppercase tracking-widest ${tokens.accentText}`}>{ev.date}</p>
                </div>
                <div className="min-w-0">
                  <KineticTextBlock role="subheading" delay={0.08 + idx * 0.06}>
                    <h3 className={`font-serif text-base font-bold leading-snug sm:text-lg ${tokens.headingColor}`}>{ev.title}</h3>
                  </KineticTextBlock>
                  <p className={`mt-1 text-xs font-semibold leading-snug ${tokens.bodyColor}`}>{ev.venueName}</p>
                  <p className={`mt-0.5 text-xs leading-relaxed ${tokens.mutedColor}`}>{ev.address}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {renderCalendarBar(ev, true)}
                  {ev.mapUrl && (
                    <a
                      href={sanitizeExternalUrl(ev.mapUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-2.5 inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border ${tokens.accentBorder} px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-wider ${tokens.accentText} transition hover:opacity-80`}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" /> Bản đồ
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-4 px-4 py-6 sm:grid-cols-[128px_minmax(0,1fr)_auto] sm:px-5">
                <div className="min-w-0">
                  <p className={`font-serif text-2xl font-bold leading-none ${tokens.headingColor}`}>{ev.time}</p>
                  <p className={`mt-1 text-[10.5px] font-semibold uppercase tracking-widest ${tokens.accentText}`}>{ev.date}</p>
                </div>
                <div className="min-w-0">
                  <KineticTextBlock role="subheading" delay={0.08 + idx * 0.06}>
                    <h3 className={`font-serif text-lg font-bold leading-snug ${tokens.headingColor}`}>{ev.title}</h3>
                  </KineticTextBlock>
                  <p className={`mt-0.5 text-xs font-semibold ${tokens.bodyColor}`}>{ev.venueName}</p>
                  <p className={`text-xs ${tokens.mutedColor}`}>{ev.address}</p>
                  {renderCalendarBar(ev, true)}
                </div>
                {ev.mapUrl && (
                  <a
                    href={sanitizeExternalUrl(ev.mapUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-none border ${tokens.accentBorder} px-4 py-2 text-[11px] font-bold uppercase tracking-wider ${tokens.accentText} transition hover:opacity-80`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" /> Bản đồ
                  </a>
                )}
              </div>
            )}
          </BidirectionalRevealBox>
        ))}
      </div>
    );
  }

  // DEDICATED EVENTS LAYOUT C: FEATURED SPLIT (Primary Highlight Banner + Secondary Grid)
  if (eventsLayout === 'featured-split') {
    return (
      <div className="mx-auto mt-8 max-w-4xl space-y-4 sm:mt-10">
        {card.events.map((ev, idx) => {
          const isPrimary = idx === card.events.length - 1;
          return (
            <BidirectionalRevealBox key={ev.id} delay={idx * 0.1} duration={0.9} yOffset={22} bidirectional={bidirectionalMotion}>
              <div
                className={`rounded-3xl border ${isPrimary ? `${tokens.accentBorder} shadow-lg` : tokens.cardBorder} ${tokens.cardBg} p-6 ${isPrimary ? 'sm:p-8' : ''}`}
              >
                <div className={`flex flex-col justify-between gap-4 ${isMobileFrame ? '' : 'sm:flex-row sm:items-center'}`}>
                  <div>
                    <span className={`inline-block rounded-full ${isPrimary ? `${tokens.accentBg} ${tokens.buttonTextOnAccent}` : `${tokens.badgeBg} ${tokens.badgeText}`} px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest`}>
                      {isPrimary ? '★ SỰ KIỆN CHÍNH' : `SỰ KIỆN 0${idx + 1}`}
                    </span>
                    <KineticTextBlock role="subheading" delay={0.08 + idx * 0.06}>
                      <h3 className={`mt-2 font-serif text-2xl font-bold ${tokens.headingColor}`}>{ev.title}</h3>
                    </KineticTextBlock>
                    <p className={`mt-1 text-xs font-semibold ${tokens.bodyColor}`}>
                      {ev.time} • {ev.date} {ev.lunarDate ? `(${ev.lunarDate})` : ''}
                    </p>
                    <p className={`mt-1.5 text-xs ${tokens.mutedColor}`}>📍 {ev.venueName} — {ev.address}</p>
                    {renderCalendarBar(ev)}
                  </div>
                  {ev.mapUrl && (
                    <a
                      href={sanitizeExternalUrl(ev.mapUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full ${tokens.accentBg} ${tokens.buttonTextOnAccent} px-5 py-2.5 text-xs font-bold shadow transition hover:opacity-90`}
                    >
                      <MapPin className="h-3.5 w-3.5" /> Mở Google Maps
                    </a>
                  )}
                </div>
              </div>
            </BidirectionalRevealBox>
          );
        })}
      </div>
    );
  }

  const isTicketStyle =
    eventsLayout === 'ticket-stubs' ||
    (!eventsLayout &&
      (Boolean(stickerPack && stickerPack.heroFrame !== 'none') ||
        visualStyle === 'chibi-kawaii' ||
        visualStyle === 'anime-manga' ||
        visualStyle === 'birthday-party' ||
        visualStyle === 'botanical-garden'));

  // TICKET / BOARDING-PASS STUB LAYOUT (Distinct horizontal stub per event!)
  if (isTicketStyle) {
    return (
      <div className="mx-auto mt-8 max-w-3xl space-y-4 sm:mt-10">
        {card.events.map((ev, idx) => (
          <BidirectionalRevealBox
            key={ev.id}
            delay={idx * 0.1}
            duration={0.95}
            yOffset={24}
            scaleFrom={0.97}
            bidirectional={bidirectionalMotion}
          >
            <div
              className={`relative overflow-hidden ${styleSurfaceClass} ${
                isMobileFrame ? 'flex flex-col' : 'grid grid-cols-1 sm:grid-cols-[170px_1fr]'
              }`}
            >
            {/* Left Time Stub */}
            <div
              className={`relative flex flex-col items-center justify-center border-b-2 border-dashed border-current/20 px-4 py-5 text-center ${
                isMobileFrame ? '' : 'sm:border-b-0 sm:border-r-2'
              } ${
                visualStyle === 'anime-manga'
                  ? 'bg-[#FCE7F3]/58 text-[#4C1D42]'
                  : visualStyle === 'botanical-garden'
                    ? 'bg-[#EEF3EA]/58 text-[#2F3E2E]'
                    : 'bg-[#FEF9C3]/58 text-[#3B2F2F]'
              }`}
            >
              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-[0.2em] opacity-75">
                <Ticket className="h-3 w-3" />
                <span>{isBirthday ? `PARTY 0${idx + 1}` : `EVENT 0${idx + 1}`}</span>
              </span>
              <p className="mt-1 font-serif text-3xl font-black tracking-tight">{ev.time}</p>
              <p className="mt-1 text-[11px] font-bold">{ev.date || card.weddingDateDisplay}</p>
              <p className="mt-0.5 text-[10px] italic opacity-75">
                {ev.lunarDate || card.lunarDateDisplay}
              </p>
            </div>

            {/* Right Venue & Map Section */}
            <div className="flex flex-col justify-between p-5 text-left">
              <div>
                <KineticTextBlock role="subheading" delay={0.08 + idx * 0.06}>
                  <h3 className={`font-serif text-xl font-bold ${tokens.headingColor}`}>{ev.title}</h3>
                </KineticTextBlock>
                <div className="mt-3 flex items-start gap-2 text-sm">
                  <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${tokens.accentText}`} />
                  <div className="min-w-0">
                    <p className={`font-semibold ${tokens.headingColor}`}>{ev.venueName}</p>
                    <p className={`mt-0.5 text-xs leading-relaxed ${tokens.mutedColor}`}>
                      {ev.address}
                    </p>
                  </div>
                </div>
                {renderCalendarBar(ev)}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-current/10 pt-3">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                  ADMIT ONE • VIP GUEST
                </span>
                <a
                  href={sanitizeExternalUrl(ev.mapUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-full ${tokens.accentBg} ${tokens.buttonTextOnAccent} px-4 py-2 text-xs font-semibold shadow-sm transition hover:opacity-90`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Chỉ đường Google Maps</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
            </div>
          </BidirectionalRevealBox>
        ))}
      </div>
    );
  }

  // EDITORIAL NEWSPAPER — Broadsheet Classified Columns
  if (visualStyle === 'editorial-newspaper') {
    return (
      <div
        className={`mt-8 grid ${eventGridClass} divide-y-2 border-y-2 border-[#111111]/70 bg-[#FAF8F4]/58 text-[#111111] ${
          isMobileFrame || card.events.length <= 1 ? '' : 'md:divide-x-2 md:divide-y-0'
        } divide-[#111111]`}
      >
        {card.events.map((ev, idx) => (
          <div key={ev.id} className="flex flex-col justify-between p-5 text-left">
            <div>
              <div className="flex items-center justify-between border-b border-[#111111]/30 pb-1.5 font-mono text-[10px] font-bold uppercase">
                <span>ITEM 0{idx + 1}</span>
                <span>{ev.time}</span>
              </div>
              <KineticTextBlock role="subheading" delay={0.08 + idx * 0.06}>
                <h3 className="mt-3 font-serif text-xl font-black text-[#111111]">{ev.title}</h3>
              </KineticTextBlock>
              <p className="mt-2 text-xs font-bold text-[#1F1F1F]">
                {ev.date || card.weddingDateDisplay}
              </p>
              <p className="text-[11px] italic text-[#525252]">
                ({ev.lunarDate || card.lunarDateDisplay})
              </p>
              <p className="mt-3 text-xs font-semibold text-[#111111]">{ev.venueName}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#525252]">{ev.address}</p>
              {renderCalendarBar(ev, true)}
            </div>
            <a
              href={sanitizeExternalUrl(ev.mapUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center gap-1.5 border-2 border-[#111111] bg-[#111111] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#111111]"
            >
              <MapPin className="h-3 w-3" />
              <span>Bản đồ</span>
            </a>
          </div>
        ))}
      </div>
    );
  }

  // DEFAULT / IMPERIAL ROYAL / GALA CINEMA / ARCHITECTURAL ARCH
  return (
    <div className={`mt-8 grid ${eventGridClass} gap-4 sm:mt-10 sm:gap-5`}>
      {card.events.map((ev, idx) => (
        <BidirectionalRevealBox
          key={ev.id}
          delay={idx * 0.1}
          duration={0.95}
          yOffset={24}
          scaleFrom={0.97}
          bidirectional={bidirectionalMotion}
          className="h-full"
        >
          <div
            className={`relative flex h-full flex-col justify-between overflow-hidden ${styleSurfaceClass} ${cardPadClass} transition hover:-translate-y-0.5`}
          >
          <StyleCardDecor visualStyle={visualStyle} variant="family" />
          <div>
            <div className="flex items-center justify-between">
              <span
                className={`rounded-full ${tokens.badgeBg} ${tokens.badgeText} px-3 py-1 text-[11px] font-semibold`}
              >
                {isBirthday ? `Hoạt động 0${idx + 1}` : `Nghi lễ 0${idx + 1}`}
              </span>
              <Clock className={`h-4 w-4 ${tokens.accentText}`} />
            </div>

            <KineticTextBlock role="subheading" delay={0.08 + idx * 0.06}>
              <h3 className={`mt-4 font-serif text-xl font-semibold ${tokens.headingColor}`}>
                {ev.title}
              </h3>
            </KineticTextBlock>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className={`mt-0.5 h-4 w-4 shrink-0 ${tokens.accentText}`} />
                <div className="min-w-0">
                  <p className={`font-semibold ${tokens.headingColor}`}>
                    {ev.time || card.weddingTimeDisplay} — {ev.date || card.weddingDateDisplay}
                  </p>
                  <p className={`text-xs ${tokens.mutedColor}`}>
                    ({ev.lunarDate || card.lunarDateDisplay})
                  </p>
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
            {renderCalendarBar(ev)}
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
          </div>
        </BidirectionalRevealBox>
      ))}
    </div>
  );
});

/**
 * 4. GIFT SECTION WITH PERSISTENT THEME CHARACTER STICKER
 */
export const CardGiftBanner: React.FC<{
  card: WeddingCardData;
  coverLayout?: TemplateCoverLayout;
  tokens: ThemeVisualTokens;
  visualStyle: CardVisualStyle;
  styleSurfaceClass: string;
  stickerPack: ThemeStickerPack | null;
  isBirthday: boolean;
  isMobileFrame: boolean;
  sectionPadClass: string;
  onOpenGift: () => void;
}> = React.memo(({
  card,
  coverLayout,
  tokens,
  visualStyle,
  styleSurfaceClass,
  stickerPack,
  isBirthday,
  isMobileFrame,
  sectionPadClass,
  onOpenGift,
}) => {
  const customDesign = card.customDesign;
  const stickerSrc = stickerPack?.giftSticker || stickerPack?.primarySticker;
  const giftSig = resolveTemplateGiftSignature(coverLayout);

  const coupleTitle = isBirthday
    ? card.groom.shortName || card.groom.fullName
    : `${card.groom.shortName || card.groom.fullName} & ${card.bride.shortName || card.bride.fullName}`;

  return (
    <section
      className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
    >
      <div
        className={`relative mx-auto max-w-2xl overflow-visible ${styleSurfaceClass} ${
          isMobileFrame ? 'px-4 py-6' : 'px-5 py-7 sm:px-8 sm:py-9'
        } text-center`}
      >
        <StyleCardDecor visualStyle={visualStyle} variant="gift" />

        {stickerSrc && (
          <img
            loading="lazy"
            decoding="async"
            src={stickerSrc}
            alt={stickerPack?.label || 'Sticker Lì Xì'}
            className="mx-auto -mt-12 mb-1 h-20 w-20 object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.22)] sm:h-24 sm:w-24"
          />
        )}

        <KineticTextBlock role="eyebrow" delay={0.04}>
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#B91C1C]">
            {isBirthday ? 'GỬI LỘC CHÚC MỪNG' : 'GỬI LỘC CHUNG VUI'}
          </p>
        </KineticTextBlock>

        <KineticTextBlock role="heading" sectionSeed="07" delay={0.14}>
          <h2
            className={`mt-1.5 font-serif font-semibold ${tokens.headingColor} ${
              isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {isBirthday ? 'Hộp Quà & Lì Xì Sinh Nhật' : giftSig.titleLabel}
          </h2>
        </KineticTextBlock>
        <p className={`mx-auto mt-2 max-w-md text-xs leading-relaxed ${tokens.mutedColor}`}>
          {stickerPack?.genzGiftNote
            ? stickerPack.genzGiftNote
            : isBirthday
              ? `Nếu bạn ở xa hoặc chưa thể tới dự tiệc trực tiếp, bạn vẫn có thể gửi lời chúc và quà mừng sinh nhật tới ${card.groom.shortName} qua hộp quà bên dưới.`
              : 'Nếu bạn ở xa hoặc chưa thể sắp xếp tham dự trực tiếp, bạn vẫn có thể gửi lời chúc phúc và chút tâm ý mừng cưới đến Cô dâu & Chú rể qua hộp quà bên dưới.'}
        </p>

        <div className="mt-2">
          <LuckyEnvelope3DCard
            coupleTitle={coupleTitle}
            coverLayout={coverLayout}
            isBirthday={isBirthday}
            isMobileFrame={isMobileFrame}
            accentColor={customDesign?.customAccentColor}
            onOpened={onOpenGift}
          />
        </div>
      </div>
    </section>
  );
});
