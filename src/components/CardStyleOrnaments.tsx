import React from 'react';
import { Cake, Crown, Sparkles, Star } from 'lucide-react';
import { CardVisualStyle } from '../utils/cardDesignSystem';
import { KineticTextBlock } from './KineticTextMotion';
import { ThemeVisualTokens } from './ThemeTokens';

interface StyleSectionHeaderProps {
  visualStyle: CardVisualStyle;
  tokens: ThemeVisualTokens;
  eyebrow: string;
  title: string;
  subtitle?: string;
  isMobileFrame?: boolean;
  customAccentColor?: string;
  sectionIndex?: string;
}

export const StyleSectionHeader: React.FC<StyleSectionHeaderProps> = ({
  visualStyle,
  tokens,
  eyebrow,
  title,
  subtitle,
  isMobileFrame = false,
  customAccentColor,
  sectionIndex = '02',
}) => {
  const accentStyle = customAccentColor ? { color: customAccentColor } : undefined;
  const headingSize = isMobileFrame ? 'text-2xl' : 'text-2xl sm:text-4xl';

  // 1. EDITORIAL NEWSPAPER — Broadsheet masthead with double black horizontal rules
  if (visualStyle === 'editorial-newspaper') {
    return (
      <div className="mb-2 text-center">
        <KineticTextBlock role="eyebrow" delay={0.04}>
          <div className="flex items-center justify-between border-t-2 border-b border-current/75 py-1 text-[9px] font-bold uppercase tracking-[0.24em] opacity-80">
            <span>SECTION {sectionIndex}</span>
            <span>{eyebrow}</span>
            <span>2027</span>
          </div>
        </KineticTextBlock>
        <KineticTextBlock role="heading" sectionSeed={sectionIndex} delay={0.14}>
          <h2
            className={`mt-3 font-serif font-black uppercase tracking-tight ${tokens.headingColor} ${headingSize}`}
          >
            {title}
          </h2>
        </KineticTextBlock>
        {subtitle && (
          <KineticTextBlock role="detail" delay={0.22}>
            <p className={`mt-1.5 text-xs italic ${tokens.mutedColor}`}>{subtitle}</p>
          </KineticTextBlock>
        )}
      </div>
    );
  }

  // 2. IMPERIAL ROYAL — Song Hy Gold Filigree Divider
  if (visualStyle === 'imperial-royal') {
    return (
      <div className="text-center">
        <div className="mb-2 flex items-center justify-center gap-2.5 text-[#C5A059]">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C5A059]" />
          <span className="thiep-emblem-pulse flex h-6 w-6 items-center justify-center rounded-full border border-[#C5A059] bg-[#8B1E24] font-serif text-xs font-bold text-[#F9E5A9] shadow-xs">
            囍
          </span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C5A059]" />
        </div>
        <KineticTextBlock role="eyebrow" delay={0.04}>
          <p
            style={accentStyle}
            className={`text-[10px] font-bold uppercase tracking-[0.3em] ${tokens.accentText}`}
          >
            {eyebrow}
          </p>
        </KineticTextBlock>
        <KineticTextBlock role="heading" sectionSeed={sectionIndex} delay={0.14}>
          <h2 className={`mt-1.5 font-serif font-semibold ${tokens.headingColor} ${headingSize}`}>
            {title}
          </h2>
        </KineticTextBlock>
        {subtitle && (
          <KineticTextBlock role="detail" delay={0.22}>
            <p className={`mt-2 text-xs ${tokens.mutedColor}`}>{subtitle}</p>
          </KineticTextBlock>
        )}
      </div>
    );
  }

  // 3. BOTANICAL GARDEN — Delicate SVG Olive Leaf Sprig Crown
  if (visualStyle === 'botanical-garden') {
    return (
      <div className="text-center">
        <svg viewBox="0 0 120 26" className="thiep-ornament-sway mx-auto mb-1.5 h-6 w-28" fill="none">
          <path d="M12 16 Q60 6 108 16" stroke="#7A8F6B" strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="44" cy="11" rx="8" ry="3.2" transform="rotate(-22 44 11)" fill="#84A98C" />
          <ellipse cx="76" cy="11" rx="8" ry="3.2" transform="rotate(22 76 11)" fill="#84A98C" />
          <circle cx="60" cy="11" r="3" fill="#C5A059" />
        </svg>
        <KineticTextBlock role="eyebrow" delay={0.04}>
          <p
            style={accentStyle}
            className={`text-[10px] font-semibold uppercase tracking-[0.26em] ${tokens.accentText}`}
          >
            {eyebrow}
          </p>
        </KineticTextBlock>
        <KineticTextBlock role="heading" sectionSeed={sectionIndex} delay={0.14}>
          <h2 className={`mt-1.5 font-serif italic font-semibold ${tokens.headingColor} ${headingSize}`}>
            {title}
          </h2>
        </KineticTextBlock>
        {subtitle && (
          <KineticTextBlock role="detail" delay={0.22}>
            <p className={`mt-1.5 text-xs ${tokens.mutedColor}`}>{subtitle}</p>
          </KineticTextBlock>
        )}
      </div>
    );
  }

  // 4. CHIBI KAWAII & BIRTHDAY PARTY — Playful Tactile Sticker Pill
  if (visualStyle === 'chibi-kawaii' || visualStyle === 'birthday-party') {
    const isBdayStyle = visualStyle === 'birthday-party';
    return (
      <div className="text-center">
        <KineticTextBlock role="eyebrow" delay={0.04} inline>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#3B2F2F] bg-[#FEF08A] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#3B2F2F] shadow-[3px_3px_0_#3B2F2F]">
            {isBdayStyle ? <Cake className="h-3 w-3 text-[#E11D48]" /> : <Sparkles className="h-3 w-3 text-[#E11D48]" />}
            <span>{eyebrow}</span>
          </span>
        </KineticTextBlock>
        <KineticTextBlock role="heading" sectionSeed={sectionIndex} delay={0.14}>
          <h2 className={`mt-3 font-sans font-extrabold tracking-tight ${tokens.headingColor} ${headingSize}`}>
            {title}
          </h2>
        </KineticTextBlock>
        {subtitle && (
          <KineticTextBlock role="detail" delay={0.22}>
            <p className={`mt-1.5 text-xs ${tokens.mutedColor}`}>{subtitle}</p>
          </KineticTextBlock>
        )}
      </div>
    );
  }

  // 5. ANIME & MANGA — Chapter Ribbon Tag
  if (visualStyle === 'anime-manga') {
    return (
      <div className="text-center">
        <KineticTextBlock role="eyebrow" delay={0.04} inline>
          <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#4C1D42] bg-white px-3 py-0.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#DB2777] shadow-[3px_3px_0_#EC4899]">
            <span>CHAPTER {sectionIndex}</span>
            <span>•</span>
            <span>{eyebrow}</span>
          </span>
        </KineticTextBlock>
        <KineticTextBlock role="heading" sectionSeed={sectionIndex} delay={0.14}>
          <h2 className={`mt-3 font-serif font-bold ${tokens.headingColor} ${headingSize}`}>
            {title}
          </h2>
        </KineticTextBlock>
        {subtitle && (
          <KineticTextBlock role="detail" delay={0.22}>
            <p className={`mt-1.5 text-xs ${tokens.mutedColor}`}>{subtitle}</p>
          </KineticTextBlock>
        )}
      </div>
    );
  }

  // 6. GEN Z Y2K — Cyber HUD Header
  if (visualStyle === 'genz-y2k') {
    return (
      <div className="text-center">
        <KineticTextBlock role="eyebrow" delay={0.04} inline>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/55 bg-[#22D3EE]/12 px-3.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#22D3EE]">
            <span>[ {sectionIndex} // {eyebrow} ]</span>
          </span>
        </KineticTextBlock>
        <KineticTextBlock role="heading" sectionSeed={sectionIndex} delay={0.14}>
          <h2 className={`mt-2.5 font-sans font-black tracking-tight text-[#FDF4FF] ${headingSize}`}>
            {title}
          </h2>
        </KineticTextBlock>
        {subtitle && (
          <KineticTextBlock role="detail" delay={0.22}>
            <p className="mt-1.5 text-xs text-[#C4B5FD]">{subtitle}</p>
          </KineticTextBlock>
        )}
      </div>
    );
  }

  // 7. GALA CINEMA & BIRTHDAY LUXURY — Art Deco Starlight Diamond
  if (visualStyle === 'gala-cinema' || visualStyle === 'birthday-luxury') {
    return (
      <div className="text-center">
        <div className="mb-2 flex items-center justify-center gap-2.5 text-[#E5C158]">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#E5C158]" />
          <span className="thiep-emblem-pulse inline-flex">
            {visualStyle === 'birthday-luxury' ? (
              <Crown className="h-3.5 w-3.5" />
            ) : (
              <Star className="h-3 w-3 fill-current" />
            )}
          </span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#E5C158]" />
        </div>
        <KineticTextBlock role="eyebrow" delay={0.04}>
          <p
            style={accentStyle}
            className={`text-[10px] font-bold uppercase tracking-[0.3em] ${tokens.accentText}`}
          >
            {eyebrow}
          </p>
        </KineticTextBlock>
        <KineticTextBlock role="heading" sectionSeed={sectionIndex} delay={0.14}>
          <h2 className={`mt-1.5 font-serif font-semibold ${tokens.headingColor} ${headingSize}`}>
            {title}
          </h2>
        </KineticTextBlock>
        {subtitle && (
          <KineticTextBlock role="detail" delay={0.22}>
            <p className={`mt-1.5 text-xs ${tokens.mutedColor}`}>{subtitle}</p>
          </KineticTextBlock>
        )}
      </div>
    );
  }

  // 8. ARCHITECTURAL ARCH — Minimalist Champagne Hairline
  return (
    <div className="text-center">
      <KineticTextBlock role="eyebrow" delay={0.04}>
        <p
          style={accentStyle}
          className={`text-[10px] font-bold uppercase tracking-[0.28em] ${tokens.accentText}`}
        >
          {eyebrow}
        </p>
      </KineticTextBlock>
      <KineticTextBlock role="heading" sectionSeed={sectionIndex} delay={0.14}>
        <h2 className={`mt-2 font-serif italic font-semibold ${tokens.headingColor} ${headingSize}`}>
          {title}
        </h2>
      </KineticTextBlock>
      <div className="mx-auto mt-3 flex items-center justify-center gap-2">
        <span className="h-px w-8 bg-[#C5A059]/60" />
        <span className="thiep-emblem-pulse h-1.5 w-1.5 rotate-45 bg-[#C5A059]" />
        <span className="h-px w-8 bg-[#C5A059]/60" />
      </div>
      {subtitle && (
        <KineticTextBlock role="detail" delay={0.22}>
          <p className={`mt-2 text-xs ${tokens.mutedColor}`}>{subtitle}</p>
        </KineticTextBlock>
      )}
    </div>
  );
};

interface StyleCardDecorProps {
  visualStyle: CardVisualStyle;
  variant?: 'story' | 'family' | 'gift';
}

/**
 * Built-in decorative stickers & architectural accents placed inside body cards
 * so each wedding/birthday style looks genuinely distinct and crafted.
 */
export const StyleCardDecor: React.FC<StyleCardDecorProps> = ({
  visualStyle,
  variant = 'story',
}) => {
  const wrapDecor = (node: React.ReactNode) => (
    <div
      aria-hidden="true"
      data-style-card-decor="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {node}
    </div>
  );

  const glassSheen = (
    <span
      aria-hidden="true"
      className="thiep-glass-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
    />
  );

  if (visualStyle === 'imperial-royal') {
    return wrapDecor(
      <>
        {glassSheen}
        <span className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 border-l-2 border-t-2 border-[#C5A059]/75" />
        <span className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 border-r-2 border-t-2 border-[#C5A059]/75" />
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 border-b-2 border-l-2 border-[#C5A059]/75" />
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-4 w-4 border-b-2 border-r-2 border-[#C5A059]/75" />
        {variant === 'story' && (
          <span className="thiep-emblem-pulse pointer-events-none absolute right-5 top-3 select-none font-serif text-6xl font-bold text-[#8B1E24]/[0.09]">
            囍
          </span>
        )}
      </>
    );
  }

  if (visualStyle === 'botanical-garden') {
    return wrapDecor(
      <>
        {glassSheen}
        <svg
          viewBox="0 0 80 80"
          className="thiep-ornament-sway pointer-events-none absolute -left-1 -top-1 h-14 w-14 opacity-40"
          fill="none"
        >
          <path d="M4 4 C28 8 44 24 50 52 C28 42 12 24 4 4 Z" fill="#5F6F52" />
          <path d="M12 40 C28 38 42 48 52 66 C34 64 20 54 12 40 Z" fill="#84A98C" />
        </svg>
        <svg
          viewBox="0 0 80 80"
          className="animate-float-gentle-alt pointer-events-none absolute -bottom-1 -right-1 h-14 w-14 rotate-180 opacity-35"
          fill="none"
        >
          <path d="M4 4 C28 8 44 24 50 52 C28 42 12 24 4 4 Z" fill="#C5A059" />
        </svg>
      </>
    );
  }

  if (visualStyle === 'chibi-kawaii' || visualStyle === 'birthday-party') {
    return wrapDecor(
      <>
        {glassSheen}
        <span className="animate-float-gentle pointer-events-none absolute -left-3 -top-2 h-4 w-14 -rotate-12 rounded-sm bg-[#FDA4AF]/80" />
        <span className="animate-float-gentle-alt pointer-events-none absolute -right-3 -top-2 h-4 w-14 rotate-12 bg-[#FDE047]/85" />
      </>
    );
  }

  if (visualStyle === 'anime-manga') {
    return wrapDecor(
      <>
        {glassSheen}
        <svg
          viewBox="0 0 120 40"
          className="animate-float-gentle pointer-events-none absolute right-2 top-2 h-8 w-24 opacity-80"
          fill="none"
        >
          <ellipse cx="26" cy="16" rx="6" ry="3" fill="#F9A8D4" transform="rotate(24 26 16)" />
          <ellipse cx="66" cy="12" rx="5" ry="2.5" fill="#F472B6" transform="rotate(-18 66 12)" />
          <ellipse cx="98" cy="22" rx="6" ry="3" fill="#FBCFE8" transform="rotate(32 98 22)" />
        </svg>
      </>
    );
  }

  if (visualStyle === 'gala-cinema' || visualStyle === 'birthday-luxury') {
    return wrapDecor(
      <>
        {glassSheen}
        <span className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 border-l border-t border-[#E5C158]/75" />
        <span className="pointer-events-none absolute right-3 top-3 h-3.5 w-3.5 border-r border-t border-[#E5C158]/75" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-3.5 w-3.5 border-b border-l border-[#E5C158]/75" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-3.5 w-3.5 border-b border-r border-[#E5C158]/75" />
      </>
    );
  }

  if (visualStyle === 'genz-y2k') {
    return wrapDecor(
      <>
        {glassSheen}
        <span className="thiep-emblem-pulse pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 border-l-2 border-t-2 border-[#22D3EE]" />
        <span className="thiep-emblem-pulse pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b-2 border-r-2 border-[#FF3D9A]" />
      </>
    );
  }

  return wrapDecor(
    <>
      {glassSheen}
      <span
        aria-hidden="true"
        className="thiep-emblem-pulse pointer-events-none absolute right-3 top-3 text-[10px] text-[#C5A059]/65"
      >
        ✦
      </span>
    </>
  );
};

export function getStyleSurfaceClass(
  visualStyle: CardVisualStyle,
  tokens: ThemeVisualTokens,
  translucent = false
): string {
  switch (visualStyle) {
    case 'editorial-newspaper':
      return translucent
        ? 'rounded-none border-2 border-[#111111]/70 bg-[#FAF8F4]/58 text-[#111111] shadow-sm'
        : 'rounded-none border-2 border-[#111111]/70 bg-[#FAF8F4]/68 text-[#111111] shadow-none';
    case 'imperial-royal':
      return translucent
        ? 'rounded-t-[36px] rounded-b-2xl border border-[#C5A059]/55 bg-gradient-to-b from-[#FFFDF9]/58 to-[#FFFDF9]/46 shadow-[0_12px_30px_-14px_rgba(139,30,36,0.18)]'
        : 'rounded-t-[36px] rounded-b-2xl border border-[#C5A059]/50 bg-[#FFFDF9]/66 shadow-[0_12px_30px_-14px_rgba(139,30,36,0.16)]';
    case 'botanical-garden':
      return translucent
        ? 'rounded-[28px] border border-[#C6D1BC]/70 bg-gradient-to-b from-[#FCFBF7]/58 to-[#FCFBF7]/46 shadow-[0_12px_28px_-14px_rgba(95,111,82,0.18)]'
        : 'rounded-[28px] border border-[#C6D1BC]/65 bg-[#FCFBF7]/66 shadow-[0_12px_28px_-14px_rgba(95,111,82,0.16)]';
    case 'chibi-kawaii':
    case 'birthday-party':
      return translucent
        ? 'rounded-[26px] border-2 border-[#3B2F2F]/75 bg-white/58 shadow-[4px_4px_0_rgba(59,47,47,0.55)]'
        : 'rounded-[26px] border-2 border-[#3B2F2F]/75 bg-white/68 shadow-[4px_4px_0_rgba(59,47,47,0.55)]';
    case 'anime-manga':
      return translucent
        ? 'rounded-2xl border-2 border-[#4C1D42]/75 bg-white/58 shadow-[4px_4px_0_rgba(236,72,153,0.55)]'
        : 'rounded-2xl border-2 border-[#4C1D42]/75 bg-white/68 shadow-[4px_4px_0_rgba(236,72,153,0.55)]';
    case 'genz-y2k':
      return 'rounded-2xl border border-[#FF3D9A]/50 bg-[#1B1035]/64 text-[#FDF4FF] shadow-[0_0_24px_rgba(255,61,154,0.2)]';
    case 'gala-cinema':
    case 'birthday-luxury':
      return tokens.isDark
        ? 'rounded-2xl border border-[#E2C275]/45 bg-[#12192A]/62 shadow-[0_14px_36px_rgba(0,0,0,0.32)]'
        : 'rounded-2xl border border-[#C5A059]/45 bg-gradient-to-b from-white/58 to-white/46 shadow-[0_12px_30px_-14px_rgba(197,160,89,0.18)]';
    default:
      return `rounded-t-[42px] rounded-b-3xl border ${tokens.cardBorder} ${tokens.cardBg} shadow-sm`;
  }
}
