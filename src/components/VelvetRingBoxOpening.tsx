import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { VelvetAccentPalette } from '../types/wedding';

export interface VelvetPaletteTokens {
  id: VelvetAccentPalette;
  bgTop: string;
  bgBottom: string;
  bgDeep: string;
  lidTop: string;
  lidBottom: string;
  baseTop: string;
  baseBottom: string;
  cushion: string;
  cream: string;
  creamSoft: string;
  ink: string;
  muted: string;
  gold: string;
  goldBright: string;
  bronze: string;
  line: string;
}

export const VELVET_PALETTE_PRESETS: Record<VelvetAccentPalette, VelvetPaletteTokens> = {
  burgundy: {
    id: 'burgundy',
    bgTop: '#4A1220',
    bgBottom: '#260910',
    bgDeep: '#18050A',
    lidTop: '#5E182A',
    lidBottom: '#390C18',
    baseTop: '#46101E',
    baseBottom: '#24070F',
    cushion: '#22060D',
    cream: '#F4ECE1',
    creamSoft: '#FAF5EE',
    ink: '#2B1D1B',
    muted: '#6B5652',
    gold: '#D4AF6A',
    goldBright: '#F1D69C',
    bronze: '#B89352',
    line: 'rgba(212, 175, 106, 0.35)',
  },
  emerald: {
    id: 'emerald',
    bgTop: '#0D241E',
    bgBottom: '#061310',
    bgDeep: '#040B09',
    lidTop: '#14382F',
    lidBottom: '#0A1E19',
    baseTop: '#0F2A23',
    baseBottom: '#06120F',
    cushion: '#06120F',
    cream: '#F4ECE1',
    creamSoft: '#FAF5EE',
    ink: '#1E2723',
    muted: '#586660',
    gold: '#D4AF6A',
    goldBright: '#F1D69C',
    bronze: '#B89352',
    line: 'rgba(212, 175, 106, 0.35)',
  },
  navy: {
    id: 'navy',
    bgTop: '#10233F',
    bgBottom: '#081224',
    bgDeep: '#050B17',
    lidTop: '#18345C',
    lidBottom: '#0C1C34',
    baseTop: '#122847',
    baseBottom: '#081222',
    cushion: '#07101F',
    cream: '#F4ECE1',
    creamSoft: '#FAF5EE',
    ink: '#1E2430',
    muted: '#566070',
    gold: '#D4AF6A',
    goldBright: '#F1D69C',
    bronze: '#B89352',
    line: 'rgba(212, 175, 106, 0.35)',
  },
};

export interface VelvetRingBoxOpeningProps {
  groomShort: string;
  brideShort: string;
  monogram: string;
  dateLabel: string;
  guestName?: string;
  ringImageUrl?: string;
  palette: VelvetPaletteTokens;
  reducedMotion: boolean;
  onSyncStartAudio: () => void;
  onCompleteOpen: () => void;
  isMobileFrame?: boolean;
}

type RingBoxStage = 'idle' | 'clasp' | 'hinge' | 'levitate' | 'bloom' | 'done';

const GOLD_DUST_MOTES = [
  { left: '42%', top: '44%', dx: -26, dy: -54, size: 4, delay: 0 },
  { left: '56%', top: '42%', dx: 28, dy: -62, size: 4.5, delay: 0.06 },
  { left: '48%', top: '38%', dx: -10, dy: -72, size: 3.5, delay: 0.1 },
  { left: '53%', top: '46%', dx: 18, dy: -46, size: 3, delay: 0.14 },
  { left: '45%', top: '48%', dx: -34, dy: -38, size: 3.5, delay: 0.08 },
  { left: '59%', top: '48%', dx: 36, dy: -42, size: 3, delay: 0.12 },
];

/** Sculptural Solitaire Diamond Ring SVG fallback (when ringImageUrl is omitted) */
const SolitaireDiamondRingSvg: React.FC<{ shimmering: boolean }> = ({ shimmering }) => (
  <svg
    viewBox="0 0 120 124"
    fill="none"
    className="h-[88px] w-[88px] drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="velvet-ring-band" x1="20%" y1="10%" x2="85%" y2="95%">
        <stop offset="0%" stopColor="#FFF3CF" />
        <stop offset="35%" stopColor="#DFBA73" />
        <stop offset="68%" stopColor="#A98241" />
        <stop offset="100%" stopColor="#F5DC9F" />
      </linearGradient>
      <linearGradient id="velvet-ring-inner" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#7A5A26" />
        <stop offset="50%" stopColor="#D7B26B" />
        <stop offset="100%" stopColor="#5D4219" />
      </linearGradient>
      <linearGradient id="velvet-diamond-crown" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="32%" stopColor="#EEF5FF" />
        <stop offset="65%" stopColor="#D4E3F7" />
        <stop offset="100%" stopColor="#FFFDF8" />
      </linearGradient>
    </defs>

    {/* Sculpted Gold Ring Band */}
    <ellipse cx="60" cy="78" rx="33" ry="31" stroke="url(#velvet-ring-band)" strokeWidth="7.5" />
    <ellipse
      cx="60"
      cy="78"
      rx="29.5"
      ry="27.5"
      stroke="url(#velvet-ring-inner)"
      strokeWidth="1.6"
      opacity="0.72"
    />

    {/* Cathedral Prong Gallery Setting */}
    <path d="M47 46L52 55H68L73 46" stroke="url(#velvet-ring-band)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M52 38L55 53M68 38L65 53" stroke="#F6DFAA" strokeWidth="2.2" strokeLinecap="round" />

    {/* Cushion-Cut Solitaire Diamond */}
    <polygon
      points="60,16 74,26 70,41 50,41 46,26"
      fill="url(#velvet-diamond-crown)"
      stroke="#FFFFFF"
      strokeWidth="1.2"
    />
    {/* Internal Facet Lines */}
    <polygon points="60,20 68,26.5 65,37 55,37 52,26.5" fill="#FFFFFF" fillOpacity="0.65" />
    <path
      d="M60 16V41M46 26H74M52 26.5L60 37L68 26.5"
      stroke="#BFD2EB"
      strokeWidth="0.9"
      opacity="0.85"
    />

    {/* Crisp Facet Starlight Glint */}
    <g
      style={{
        transformOrigin: '69px 23px',
        transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease',
        transform: shimmering ? 'scale(1.38) rotate(32deg)' : 'scale(0.85) rotate(0deg)',
        opacity: shimmering ? 1 : 0.72,
      }}
    >
      <path
        d="M69 11L70.8 21.2L81 23L70.8 24.8L69 35L67.2 24.8L57 23L67.2 21.2L69 11Z"
        fill="#FFFDF5"
      />
    </g>
    <g
      style={{
        transformOrigin: '47px 27px',
        transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease',
        transform: shimmering ? 'scale(1.2) rotate(-25deg)' : 'scale(0.55)',
        opacity: shimmering ? 0.95 : 0.35,
      }}
    >
      <path
        d="M47 21L48 26L53 27L48 28L47 33L46 28L41 27L46 26L47 21Z"
        fill="#FFF7DC"
      />
    </g>
  </svg>
);

/**
 * Phase 0: 3D Velvet Ring Box Opening Experience (~1.85s, pure CSS 3D + GPU transform/opacity).
 * - Fixed 100dvh, overflow: hidden, zero scrollbars
 * - Synchronous audio trigger on tap (iOS Safari / Android compatible)
 * - 4 choreography beats: Clasp glint (0-15%) -> 3D Lid Hinge (15-52%) -> Ring Levitation (52-75%) -> Radial Bloom Handoff (75-100%)
 * - Honors prefers-reduced-motion (~250ms fade)
 */
export const VelvetRingBoxOpening: React.FC<VelvetRingBoxOpeningProps> = ({
  groomShort,
  brideShort,
  monogram,
  dateLabel,
  guestName,
  ringImageUrl,
  palette,
  reducedMotion,
  onSyncStartAudio,
  onCompleteOpen,
  isMobileFrame = false,
}) => {
  const [stage, setStage] = useState<RingBoxStage>('idle');
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const t of timersRef.current) {
      window.clearTimeout(t);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const handleTriggerOpen = () => {
    if (stage !== 'idle') return;

    // 1. Trigger music SYNCHRONOUSLY inside user gesture for iOS Safari / Android Autoplay
    onSyncStartAudio();

    // 2. Reduced motion path (~250ms graceful fade)
    if (reducedMotion) {
      setStage('bloom');
      const doneId = window.setTimeout(() => {
        setStage('done');
        onCompleteOpen();
      }, 260);
      timersRef.current = [doneId];
      return;
    }

    // 3. Full 4-beat ~3.25s gentle luxury choreography:
    //    0%-15% (0-480ms): Clasp gold flash + gentle box poise
    //    15%-51% (480-1650ms): Lid hinges slowly open 118deg + warm golden aura
    //    51%-76% (1650-2480ms): Ring levitates gracefully +18px + facet sparkle & gold dust
    //    76%-100% (2480-3280ms): Slow radial champagne glow handoff into Hero
    clearAllTimers();
    setStage('clasp');

    timersRef.current.push(
      window.setTimeout(() => setStage('hinge'), 480),
      window.setTimeout(() => setStage('levitate'), 1650),
      window.setTimeout(() => setStage('bloom'), 2480),
      window.setTimeout(() => {
        setStage('done');
        onCompleteOpen();
      }, 3280)
    );
  };

  if (stage === 'done') return null;

  const isLidOpen = stage === 'hinge' || stage === 'levitate' || stage === 'bloom';
  const isRingUp = stage === 'levitate' || stage === 'bloom';
  const isBlooming = stage === 'bloom';

  return (
    <section
      aria-label="Mở thiệp cưới hộp nhẫn nhung 3D"
      data-studio-ignore="true"
      style={{
        height: isMobileFrame ? '100%' : '100dvh',
        background: `radial-gradient(ellipse at 50% 34%, ${palette.bgTop} 0%, ${palette.bgBottom} 68%, ${palette.bgDeep} 100%)`,
        opacity: isBlooming ? 0 : 1,
        pointerEvents: isBlooming ? 'none' : 'auto',
        transition: reducedMotion
          ? 'opacity 250ms ease-out'
          : 'opacity 820ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="velvet-grain-surface absolute inset-0 z-50 flex w-full flex-col items-center justify-between overflow-hidden px-5 py-8 text-center select-none"
    >
      {/* Inline Scoped Keyframes (Pure GPU Transform/Opacity — Zero External Libraries) */}
      <style>{`
        @keyframes velvetClaspShimmer {
          0%, 100% { transform: translateX(-140%) skewX(-20deg); opacity: 0; }
          35% { opacity: 0.9; }
          65% { transform: translateX(220%) skewX(-20deg); opacity: 0; }
        }
        @keyframes velvetDustRise {
          0% { transform: translate3d(0, 0, 0) scale(0.35); opacity: 0; }
          35% { opacity: 0.95; }
          100% { transform: translate3d(var(--vd-dx, 0px), var(--vd-dy, -50px), 0) scale(0.95); opacity: 0; }
        }
        @keyframes velvetPulseGlow {
          0%, 100% { transform: scale(0.96); opacity: 0.42; }
          50% { transform: scale(1.06); opacity: 0.68; }
        }
      `}</style>

      {/* Architectural Gold Hairline Inner Perimeter */}
      <div
        aria-hidden="true"
        style={{ borderColor: palette.line }}
        className="pointer-events-none absolute inset-3.5 rounded-[24px] border sm:inset-4"
      />

      {/* Top Header Crest + Optional Guest Name */}
      <div
        style={{
          opacity: stage === 'idle' || stage === 'clasp' ? 1 : 0,
          transform: stage === 'idle' || stage === 'clasp' ? 'translateY(0)' : 'translateY(-12px)',
          transition: 'opacity 360ms ease, transform 420ms ease',
        }}
        className="relative z-20 mt-2 flex flex-col items-center"
      >
        {guestName ? (
          <div
            style={{
              borderColor: palette.line,
              backgroundColor: 'rgba(20, 6, 10, 0.45)',
            }}
            className="mb-2.5 rounded-full border px-4 py-1 backdrop-blur-xs"
          >
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#E9D4A6]/85">
              Trân trọng kính mời:{' '}
            </span>
            <span
              style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' }}
              className="text-sm font-semibold text-[#F4ECE1]"
            >
              {guestName}
            </span>
          </div>
        ) : (
          <p
            style={{ color: palette.gold }}
            className="text-[10px] font-semibold uppercase tracking-[0.34em]"
          >
            LỄ THÀNH HÔN • SAVE THE DATE
          </p>
        )}

        <h2
          style={{
            fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
            color: palette.cream,
          }}
          className="mt-2 px-2 text-[28px] font-semibold leading-[1.24] tracking-wide sm:text-[32px]"
        >
          {groomShort}{' '}
          <span
            style={{
              fontFamily: '"Dancing Script", "Playfair Display", cursive',
              color: palette.gold,
            }}
            className="mx-1 text-[28px] font-normal"
          >
            &amp;
          </span>{' '}
          {brideShort}
        </h2>
      </div>

      {/* CENTER STAGE: 3D VELVET RING BOX */}
      <div
        onClick={handleTriggerOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTriggerOpen();
          }
        }}
        aria-label="Chạm hộp nhẫn nhung 3D để mở thiệp cưới"
        style={{ perspective: '1150px' }}
        className="group relative z-20 flex cursor-pointer items-center justify-center py-4 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#D4AF6A]"
      >
        {/* Warm Champagne Radial Halo (intensifies dramatically when lid opens & blooms!) */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle, rgba(241,214,156,0.72) 0%, rgba(212,175,106,0.3) 38%, rgba(212,175,106,0) 72%)',
            transform: isBlooming
              ? 'scale(3.4)'
              : isRingUp
                ? 'scale(1.58)'
                : isLidOpen
                  ? 'scale(1.26)'
                  : 'scale(0.92)',
            opacity: isBlooming ? 0.98 : isRingUp ? 0.95 : isLidOpen ? 0.78 : 0.34,
            transition: 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1), opacity 820ms ease',
            animation: stage === 'idle' && !reducedMotion ? 'velvetPulseGlow 4.2s ease-in-out infinite' : undefined,
          }}
          className="pointer-events-none absolute h-[240px] w-[240px] rounded-full"
        />

        {/* Sparse Golden Dust Motes Rising on Levitation */}
        {isRingUp && !reducedMotion && (
          <div className="pointer-events-none absolute inset-0 z-40">
            {GOLD_DUST_MOTES.map((mote, i) => (
              <span
                key={i}
                style={
                  {
                    left: mote.left,
                    top: mote.top,
                    width: mote.size,
                    height: mote.size,
                    '--vd-dx': `${mote.dx}px`,
                    '--vd-dy': `${mote.dy}px`,
                    animation: `velvetDustRise 1450ms cubic-bezier(0.16, 1, 0.3, 1) ${mote.delay}s forwards`,
                  } as React.CSSProperties
                }
                className="absolute rounded-full bg-[#F8E4B2] shadow-[0_0_8px_rgba(241,214,156,0.9)]"
              />
            ))}
          </div>
        )}

        {/* 3D Velvet Box Assembly */}
        <div
          style={{
            transformStyle: 'preserve-3d',
            transform:
              stage === 'clasp'
                ? 'translateY(4px) scale(0.985)'
                : isBlooming
                  ? 'translateY(-10px) scale(1.14)'
                  : 'translateY(0) scale(1)',
            transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative h-[196px] w-[224px] sm:h-[208px] sm:w-[240px]"
        >
          {/* Ground Contact Shadow */}
          <div
            aria-hidden="true"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.68) 0%, transparent 72%)',
              transform: stage === 'clasp' ? 'scale(1.04)' : 'scale(1)',
              transition: 'transform 300ms ease',
            }}
            className="pointer-events-none absolute -bottom-7 left-1/2 h-10 w-[88%] -translate-x-1/2 rounded-full"
          />

          {/* LOWER VELVET BASE CHAMBER */}
          <div
            style={{
              background: `linear-gradient(155deg, ${palette.baseTop} 0%, ${palette.baseBottom} 100%)`,
              boxShadow:
                '0 22px 44px -10px rgba(0,0,0,0.65), inset 0 1px 0 rgba(241,214,156,0.34), inset 0 -10px 18px rgba(0,0,0,0.45)',
              borderColor: palette.line,
            }}
            className="absolute inset-0 rounded-[26px] border"
          >
            {/* Plush Velvet Inner Rim */}
            <div
              style={{
                background: `radial-gradient(circle at 50% 42%, ${palette.bgTop} 0%, ${palette.cushion} 78%)`,
                borderColor: 'rgba(212, 175, 106, 0.42)',
                boxShadow: 'inset 0 12px 24px rgba(0,0,0,0.62)',
              }}
              className="absolute inset-[13px] flex flex-col items-center justify-center overflow-visible rounded-[18px] border"
            >
              {/* Velvet Pillow Ring Slot Groove */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 h-2.5 w-[56%] rounded-full bg-black/55 shadow-[0_1px_0_rgba(212,175,106,0.25)]"
              />

              {/* SOLITAIRE RING (Optional Custom PNG/WebP OR Built-in Sculptural Diamond SVG) */}
              <div
                style={{
                  transform: isRingUp
                    ? 'translate3d(0, -18px, 28px) scale(1.1)'
                    : isLidOpen
                      ? 'translate3d(0, -2px, 14px) scale(1)'
                      : 'translate3d(0, 8px, 0) scale(0.9)',
                  opacity: isLidOpen ? 1 : 0.2,
                  transition:
                    'transform 960ms cubic-bezier(0.22, 1, 0.36, 1), opacity 680ms ease',
                  willChange: 'transform, opacity',
                }}
                className="relative z-20 flex items-center justify-center"
              >
                {ringImageUrl ? (
                  <img
                    src={ringImageUrl}
                    alt="Nhẫn cưới kim cương"
                    className="h-[88px] w-[88px] object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)]"
                  />
                ) : (
                  <SolitaireDiamondRingSvg shimmering={isRingUp} />
                )}
              </div>
            </div>

            {/* FRONT SCULPTED BRONZE CLASP BUTTON (Shimmers before tap, flashes at 0-15%) */}
            <div
              style={{
                background:
                  stage === 'clasp'
                    ? 'linear-gradient(135deg, #FFF7DC 0%, #F1D69C 48%, #D4AF6A 100%)'
                    : 'linear-gradient(145deg, #E8CA88 0%, #B89352 58%, #85632B 100%)',
                boxShadow:
                  stage === 'clasp'
                    ? '0 0 22px 4px rgba(241,214,156,0.9), inset 0 1px 2px #FFFDF7'
                    : '0 4px 12px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,248,225,0.75)',
                transform:
                  stage === 'clasp'
                    ? 'translateX(-50%) scale(1.16)'
                    : isLidOpen
                      ? 'translateX(-50%) scale(0.92)'
                      : 'translateX(-50%) scale(1)',
                transition: 'transform 260ms ease, box-shadow 260ms ease, background 240ms ease',
              }}
              className="absolute -bottom-2.5 left-1/2 z-30 flex h-[22px] w-[54px] items-center justify-center overflow-hidden rounded-full border border-[#F5DFAD]/85"
            >
              <span className="h-[3px] w-6 rounded-full bg-[#3A220B]/40" />
              {stage === 'idle' && !reducedMotion && (
                <span
                  aria-hidden="true"
                  style={{
                    background:
                      'linear-gradient(110deg, transparent 15%, rgba(255,253,245,0.85) 50%, transparent 85%)',
                    animation: 'velvetClaspShimmer 3.2s ease-in-out infinite',
                  }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2"
                />
              )}
            </div>
          </div>

          {/* HINGED 3D UPPER VELVET LID (transform-origin: center top, backface-visibility hidden) */}
          <div
            style={{
              transformOrigin: 'center top',
              transformStyle: 'preserve-3d',
              transform: isLidOpen ? 'rotateX(118deg)' : 'rotateX(0deg)',
              transition: 'transform 1250ms cubic-bezier(0.22, 1.06, 0.36, 1)',
              willChange: 'transform',
            }}
            className="absolute inset-0 z-30 rounded-[26px]"
          >
            {/* OUTER LID FACE (Embossed Monogram + Date in Champagne Gold) */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                background: `linear-gradient(155deg, ${palette.lidTop} 0%, ${palette.lidBottom} 100%)`,
                borderColor: 'rgba(212, 175, 106, 0.48)',
                boxShadow:
                  '0 18px 34px -8px rgba(0,0,0,0.58), inset 0 1.5px 0 rgba(246,225,176,0.45), inset 0 -10px 20px rgba(0,0,0,0.34)',
              }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-[26px] border px-5"
            >
              {/* Double Hairline Gold Lid Frame */}
              <div
                style={{ borderColor: 'rgba(212, 175, 106, 0.38)' }}
                className="pointer-events-none absolute inset-[10px] rounded-[18px] border"
              />
              {/* Delicate Corner Gold Filigree Ticks */}
              <span
                style={{ borderColor: palette.gold }}
                className="pointer-events-none absolute left-4 top-4 h-3 w-3 border-l border-t opacity-75"
              />
              <span
                style={{ borderColor: palette.gold }}
                className="pointer-events-none absolute right-4 top-4 h-3 w-3 border-r border-t opacity-75"
              />
              <span
                style={{ borderColor: palette.gold }}
                className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b border-l opacity-75"
              />
              <span
                style={{ borderColor: palette.gold }}
                className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b border-r opacity-75"
              />

              {/* Subtle Silk Crest Crown */}
              <Sparkles
                style={{ color: palette.gold }}
                className="mb-1.5 h-3.5 w-3.5 opacity-85"
              />

              {/* Gold Embossed Monogram */}
              <span
                style={{
                  fontFamily: '"Dancing Script", "Playfair Display", cursive',
                  color: palette.goldBright,
                  textShadow: '0 2px 10px rgba(0,0,0,0.45)',
                }}
                className="px-2 py-0.5 text-[42px] font-semibold leading-[1.2]"
              >
                {monogram}
              </span>

              {/* Subtle Divider + Wedding Date */}
              <span
                style={{ backgroundColor: palette.gold }}
                className="my-1.5 h-px w-12 opacity-55"
              />
              <span
                style={{
                  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                  color: '#EED9AC',
                }}
                className="text-[11.5px] font-semibold uppercase tracking-[0.26em]"
              >
                {dateLabel}
              </span>
            </div>

            {/* INNER SILK LINING (Visible when lid hinges backward > 90deg) */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateX(180deg)',
                background:
                  'radial-gradient(circle at 50% 45%, #FBF5EA 0%, #EDE0CC 66%, #DAC6A6 100%)',
                borderColor: 'rgba(212, 175, 106, 0.55)',
                boxShadow: 'inset 0 0 24px rgba(138, 98, 42, 0.25)',
              }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-[26px] border px-6"
            >
              <div className="pointer-events-none absolute inset-[10px] rounded-[18px] border border-[#C6A15B]/45" />
              <span
                style={{ fontFamily: '"Dancing Script", "Playfair Display", cursive' }}
                className="px-2 text-[24px] font-semibold leading-[1.3] text-[#8E6728]"
              >
                {monogram}
              </span>
              <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#8A6D43]">
                FOREVER BEGINS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM PRIMARY CTA BUTTON */}
      <div
        style={{
          opacity: stage === 'idle' ? 1 : 0,
          transform: stage === 'idle' ? 'translateY(0)' : 'translateY(14px)',
          transition: 'opacity 320ms ease, transform 380ms ease',
        }}
        className="relative z-20 mb-2 flex flex-col items-center gap-2.5"
      >
        <button
          type="button"
          onClick={handleTriggerOpen}
          style={{
            background: `linear-gradient(135deg, ${palette.goldBright} 0%, ${palette.gold} 52%, ${palette.bronze} 100%)`,
            color: '#251314',
            boxShadow: '0 12px 30px -8px rgba(212, 175, 106, 0.55)',
          }}
          className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full px-8 py-2.5 text-xs font-bold uppercase tracking-[0.22em] transition duration-200 hover:brightness-105 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F1D69C]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Mở thiệp</span>
        </button>
        <p className="text-[11px] font-medium tracking-wide text-[#E8D5B3]/75">
          Chạm vào hộp nhẫn hoặc nút trên để mở thiệp &amp; bật nhạc
        </p>
      </div>
    </section>
  );
};
