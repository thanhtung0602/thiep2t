import React from 'react';
import { Calendar, Clock, ExternalLink, Gift, Heart, MapPin, Sparkles, Ticket } from 'lucide-react';
import { ThemeStickerPack } from '../data/themeStickerPacks';
import { WeddingCardData } from '../types/wedding';
import { CardVisualStyle, StyleTokens } from '../utils/cardDesignSystem';
import { sanitizeExternalUrl } from '../utils/slugify';
import { StyleCardDecor, StyleSectionHeader } from './CardStyleOrnaments';
import { BidirectionalRevealBox, GentlePortraitCard, GentlePortraitPhoto } from './CardMotionReveal';
import { EditableSlot, SubElementControls } from './EditableSlot';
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
}) => {
  const customDesign = card.customDesign;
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
              isMobileFrame ? 'p-5 text-center' : 'p-6 sm:grid sm:grid-cols-[150px_1fr] sm:items-center sm:gap-6 sm:p-7 sm:text-left'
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
              <h3 className={`mt-1 font-serif text-2xl font-bold ${tokens.headingColor}`}>
                {card.groom.fullName}
              </h3>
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

  // === LAYOUT A: EDITORIAL NEWSPAPER — Horizontal Press Dossier ===
  if (visualStyle === 'editorial-newspaper') {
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
            className={`mt-8 grid ${twoColClass} divide-y-2 border-y-2 border-[#111111] bg-[#FAF8F4] text-[#111111] ${
              isMobileFrame ? '' : 'md:divide-x-2 md:divide-y-0'
            } divide-[#111111]`}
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
              <div className="min-w-0 flex-1 text-left">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-[#7A5D24]">
                  GROOM • NHÀ TRAI
                </p>
                <h3 className="mt-1 font-serif text-xl font-black leading-tight text-[#111111] sm:text-2xl">
                  {card.groom.fullName || card.groom.shortName}
                </h3>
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
              <div className="min-w-0 flex-1 text-right">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-[#7A5D24]">
                  BRIDE • NHÀ GÁI
                </p>
                <h3 className="mt-1 font-serif text-xl font-black leading-tight text-[#111111] sm:text-2xl">
                  {card.bride.fullName || card.bride.shortName}
                </h3>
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
                    ? 'border-[#FF3D9A]/60 bg-[#140A29] shadow-[0_0_32px_rgba(255,61,154,0.22)]'
                    : 'border-[#E2C275]/45 bg-[#0D1322] shadow-2xl'
                }`}
              >
                <div
                  data-image-asset={key === 'groom' ? 'groom-avatar' : 'bride-avatar'}
                  className="relative aspect-[4/3.5] w-full overflow-hidden"
                >
                  <GentlePortraitPhoto
                    src={person.avatarUrl}
                    data-image-asset={key === 'groom' ? 'groom-avatar' : 'bride-avatar'}
                    alt={person.fullName}
                    delay={0.16 + pIdx * 0.28}
                    bidirectional={bidirectionalMotion}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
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
                        className={`inline-block rounded-full border px-3 py-1 text-[9px] font-bold uppercase tracking-[0.22em] backdrop-blur-md ${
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
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-white">
                    {person.fullName || person.shortName}
                  </h3>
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
                  <h3 className={`mt-1.5 font-serif text-xl font-bold ${tokens.headingColor}`}>
                    {card.groom.fullName || card.groom.shortName}
                  </h3>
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
                  <h3 className={`mt-1.5 font-serif text-xl font-bold ${tokens.headingColor}`}>
                    {card.bride.fullName || card.bride.shortName}
                  </h3>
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
              className="mt-6 flex justify-center"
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
                <h3 className={`mt-1 font-serif text-2xl font-semibold ${tokens.headingColor}`}>
                  {person.fullName || person.shortName}
                </h3>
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
              <h3 className={`mt-1 font-serif italic text-2xl font-semibold ${tokens.headingColor}`}>
                {person.fullName || person.shortName}
              </h3>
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
}) => {
  const secondaryPhoto = card.gallery[1] || card.heroPhotoUrl;
  const isCharacterTheme = Boolean(stickerPack && stickerPack.heroFrame !== 'none');

  return (
    <section className={isMobileFrame ? 'px-3 pb-8 pt-2' : 'px-4 pb-12 pt-2'}>
      <BidirectionalRevealBox
        yOffset={26}
        scaleFrom={0.97}
        duration={1.0}
        bidirectional={bidirectionalMotion}
        className="mx-auto max-w-4xl"
      >
        {/* A. EDITORIAL NEWSPAPER — Broadsheet Feature Article */}
        {visualStyle === 'editorial-newspaper' ? (
          <div className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-left`}>
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2 text-[9px] font-bold uppercase tracking-[0.22em] text-[#404040]">
              <span>FEATURE STORY</span>
              <span>
                BY {card.groom.shortName.toUpperCase()} &amp; {card.bride.shortName.toUpperCase()}
              </span>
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
          </div>
        ) : isCharacterTheme || visualStyle === 'chibi-kawaii' || visualStyle === 'anime-manga' || visualStyle === 'birthday-party' ? (
          /* B. SCRAPBOOK / COMIC STORY PANEL + PERSISTENT CHARACTER STICKER */
          <div
            className={`relative ${styleSurfaceClass} ${cardPadClass} ${
              isMobileFrame ? 'text-left' : 'sm:grid sm:grid-cols-[1.25fr_0.9fr] sm:items-center sm:gap-6 sm:text-left'
            }`}
          >
            <StyleCardDecor visualStyle={visualStyle} variant="story" />

            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-current/25 bg-[#FEF08A]/85 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#3B2F2F]">
                <Sparkles className="h-3 w-3 text-[#E11D48]" />
                <span>{stickerPack?.accentBadge || 'OUR STORY ♡'}</span>
              </span>
              <h3
                className={`mt-3 font-serif font-bold ${tokens.headingColor} ${
                  isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                {card.loveStoryTitle}
              </h3>
              <p className={`mt-3 text-xs leading-relaxed sm:text-sm ${tokens.mutedColor}`}>
                {card.loveStoryText}
              </p>
            </div>

            <div className="relative mt-6 sm:mt-0">
              <div className="rotate-2 rounded-2xl border-2 border-[#3B2F2F] bg-white p-2 shadow-[5px_5px_0_rgba(0,0,0,0.16)]">
                <div className="aspect-[4/3] overflow-hidden rounded-xl">
                  <img loading="lazy" decoding="async"
                    src={secondaryPhoto}
                    alt={card.loveStoryTitle}
                    className="h-full w-full object-cover"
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
        ) : visualStyle === 'botanical-garden' || visualStyle === 'architectural-arch' ? (
          /* C. POSTCARD & LOVE LETTER ASYMMETRIC SPLIT */
          <div
            className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} ${
              isMobileFrame ? 'text-center' : 'sm:grid sm:grid-cols-[0.85fr_1.25fr] sm:items-center sm:gap-8 sm:text-left'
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
              <h3
                className={`mt-2 font-serif italic font-semibold ${tokens.headingColor} ${
                  isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                {card.loveStoryTitle}
              </h3>
              <p className={`mt-3 text-xs leading-relaxed sm:text-sm ${tokens.mutedColor}`}>
                {card.loveStoryText}
              </p>
            </div>
          </div>
        ) : visualStyle === 'genz-y2k' ? (
          /* D. CYBER Y2K HUD TERMINAL */
          <div className={`relative overflow-hidden ${styleSurfaceClass} ${cardPadClass} text-left`}>
            <StyleCardDecor visualStyle={visualStyle} variant="story" />
            <div className="flex items-center justify-between border-b border-[#22D3EE]/30 pb-2 font-mono text-[10px] font-bold text-[#22D3EE]">
              <span>&gt; LOVE_STORY.TXT // UNLOCKED</span>
              <span className="text-[#FF3D9A]">● LIVE</span>
            </div>
            <h3
              className={`mt-3 font-sans font-black text-[#FDF4FF] ${
                isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {card.loveStoryTitle}
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#E2D9F3] sm:text-sm">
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
            <h3
              className={`${isVipCard ? '-mt-4' : ''} font-serif font-semibold ${tokens.headingColor} ${
                isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {card.loveStoryTitle}
            </h3>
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
  threeColClass,
  bidirectionalMotion = true,
}) => {
  const isTicketStyle =
    Boolean(stickerPack && stickerPack.heroFrame !== 'none') ||
    visualStyle === 'chibi-kawaii' ||
    visualStyle === 'anime-manga' ||
    visualStyle === 'birthday-party' ||
    visualStyle === 'botanical-garden';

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
                  ? 'bg-[#FCE7F3]/75 text-[#4C1D42]'
                  : visualStyle === 'botanical-garden'
                    ? 'bg-[#EEF3EA] text-[#2F3E2E]'
                    : 'bg-[#FEF9C3]/75 text-[#3B2F2F]'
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
                <h3 className={`font-serif text-xl font-bold ${tokens.headingColor}`}>{ev.title}</h3>
                <div className="mt-3 flex items-start gap-2 text-sm">
                  <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${tokens.accentText}`} />
                  <div className="min-w-0">
                    <p className={`font-semibold ${tokens.headingColor}`}>{ev.venueName}</p>
                    <p className={`mt-0.5 text-xs leading-relaxed ${tokens.mutedColor}`}>
                      {ev.address}
                    </p>
                  </div>
                </div>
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
        className={`mt-8 grid ${threeColClass} divide-y-2 border-y-2 border-[#111111] bg-[#FAF8F4] text-[#111111] ${
          isMobileFrame ? '' : 'md:divide-x-2 md:divide-y-0'
        } divide-[#111111]`}
      >
        {card.events.map((ev, idx) => (
          <div key={ev.id} className="flex flex-col justify-between p-5 text-left">
            <div>
              <div className="flex items-center justify-between border-b border-[#111111]/30 pb-1.5 font-mono text-[10px] font-bold uppercase">
                <span>ITEM 0{idx + 1}</span>
                <span>{ev.time}</span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-black text-[#111111]">{ev.title}</h3>
              <p className="mt-2 text-xs font-bold text-[#1F1F1F]">
                {ev.date || card.weddingDateDisplay}
              </p>
              <p className="text-[11px] italic text-[#525252]">
                ({ev.lunarDate || card.lunarDateDisplay})
              </p>
              <p className="mt-3 text-xs font-semibold text-[#111111]">{ev.venueName}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#525252]">{ev.address}</p>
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
    <div className={`mt-8 grid ${threeColClass} gap-4 sm:mt-10 sm:gap-5`}>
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

            <h3 className={`mt-4 font-serif text-xl font-semibold ${tokens.headingColor}`}>
              {ev.title}
            </h3>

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

  return (
    <section
      className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
    >
      <div
        className={`relative mx-auto max-w-2xl ${styleSurfaceClass} ${
          isMobileFrame ? 'p-5' : 'p-6 sm:p-8'
        } text-center`}
      >
        <StyleCardDecor visualStyle={visualStyle} variant="gift" />

        {stickerSrc ? (
          <img loading="lazy" decoding="async"
            src={stickerSrc}
            alt={stickerPack?.label || 'Sticker Quà Mừng'}
            className="mx-auto -mt-12 h-24 w-24 object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.22)] sm:h-28 sm:w-28"
          />
        ) : (
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${tokens.badgeBg} ${tokens.accentText}`}
          >
            <Gift className="h-6 w-6" />
          </div>
        )}

        <h2
          className={`mt-3 font-serif font-semibold ${tokens.headingColor} ${
            isMobileFrame ? 'text-xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          {isBirthday ? 'Gửi Quà Sinh Nhật (VietQR)' : 'Hộp Mừng Cưới Điện Tử'}
        </h2>
        <p className={`mx-auto mt-2 max-w-md text-xs leading-relaxed ${tokens.mutedColor}`}>
          {stickerPack?.genzGiftNote
            ? stickerPack.genzGiftNote
            : isBirthday
              ? `Nếu bạn ở xa hoặc chưa thể tới dự tiệc trực tiếp, bạn vẫn có thể gửi lời chúc và quà sinh nhật tới ${card.groom.shortName} qua mã VietQR bên dưới.`
              : 'Nếu bạn ở xa hoặc chưa thể sắp xếp tham dự trực tiếp, bạn vẫn có thể gửi lời chúc và quà mừng cưới đến Cô dâu & Chú rể qua mã VietQR bên dưới.'}
        </p>
        <button
          type="button"
          onClick={onOpenGift}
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
});
