import React from 'react';
import { motion } from 'framer-motion';
import {
  ChevronUp,
  ChevronsLeftRight,
  Crown,
  Gem,
  Heart,
  Music,
  Plane,
  Sparkles,
  Wine,
} from 'lucide-react';
import { Envelope3DArchitectureId } from '../utils/templateEnvelopeSignatures';
import { SmartCoupleNames } from './SmartCoupleNames';

export const FULLSCREEN_ENVELOPE_ARCHITECTURES = new Set<Envelope3DArchitectureId>([
  'fullscreen-silk-veil',
  'fullscreen-horizon-split',
  'fullscreen-atelier-gates',
  'fullscreen-mist-bloom',
]);

export const GRAND_3D_ENVELOPE_ARCHITECTURES = new Set<Envelope3DArchitectureId>([
  'perfume-bottle-cap',
  'jewelry-clamshell',
  'origami-crane-unfold',
  'champagne-cork-pop',
  'pocket-watch-lid',
  'music-box-crank',
  'stained-glass-arch',
  'ribbon-corset-lace',
  'bamboo-blind-roll',
  'magnetic-book-clasp',
  'postage-airmail-tear',
  'mirror-compact-open',
]);

export interface GrandStylePalette {
  backdrop: string;
  ambientGlow: string;
  envBase: string;
  envLeftFlap: string;
  envRightFlap: string;
  envBottomFlap: string;
  envTopFlap: string;
  linerBg: string;
  linerPatternColor: string;
  trimColor: string;
  textOnEnv: string;
  accentText: string;
  waxOuter: string;
  waxInner: string;
  waxText: string;
  waxGlow: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  cardMuted: string;
  btnClass: string;
  isDark: boolean;
}

export interface FullScreenEnvelopeStageProps {
  architecture: Envelope3DArchitectureId;
  phase: 'sealed' | 'unsealing' | 'lifting' | 'finishing';
  palette: GrandStylePalette;
  contained: boolean;
  groomName: string;
  brideName: string;
  coverPhoto: string;
  weddingDateDisplay: string;
  shortDate: string;
  initials: string;
  isBirthday: boolean;
  isVip: boolean;
  guestName?: string;
  dragProgress: number;
  isDragging: boolean;
  hint: string;
  defaultBtn: string;
  showDragHintToast: boolean;
  nudgeCount: number;
  normalizedPasscode?: string;
  pinInput: string;
  pinError: boolean;
  onPinChange: (val: string) => void;
  onTriggerNudge: () => void;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => void;
}

export interface Envelope3DGrandStylesProps {
  architecture: Envelope3DArchitectureId;
  phase: 'sealed' | 'unsealing' | 'lifting' | 'finishing';
  tilt: { rx: number; ry: number };
  palette: GrandStylePalette;
  contained: boolean;
  groomName: string;
  brideName: string;
  coverPhoto: string;
  weddingDateDisplay: string;
  shortDate: string;
  initials: string;
  isBirthday: boolean;
  dragProgress: number;
  isDragging: boolean;
  renderInnerInvitationFace: (compact?: boolean) => React.ReactNode;
  renderSparkleBurst: () => React.ReactNode;
  renderWaxEmblem: () => React.ReactNode;
}

const SERIF_FONT = { fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif' } as const;
const SILK_EASE = [0.22, 0.82, 0.32, 1] as const;

/**
 * 4 Serene Full-Screen Gentle Opening Styles (25..28)
 * Pure GPU-composited transforms (translate3d / scale / opacity / clip-path) for effortless 60fps opening.
 */
export const FullScreenEnvelopeStage: React.FC<FullScreenEnvelopeStageProps> = ({
  architecture,
  phase,
  palette,
  contained,
  groomName,
  brideName,
  coverPhoto,
  weddingDateDisplay,
  shortDate,
  initials,
  isBirthday,
  isVip,
  guestName,
  dragProgress,
  isDragging,
  hint,
  defaultBtn,
  showDragHintToast,
  nudgeCount,
  normalizedPasscode,
  pinInput,
  pinError,
  onPinChange,
  onTriggerNudge,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}) => {
  const isStarted = phase !== 'sealed';
  const isFinishing = phase === 'finishing';
  const p = isStarted ? 1 : Math.max(0, Math.min(1, dragProgress));
  const dragTrans = { duration: 0.03, ease: 'linear' as const };
  const gentleTrans = { duration: 1.75, ease: SILK_EASE };

  const renderCenterTypography = (darkTone = palette.isDark) => (
    <div className="relative z-20 mx-auto flex max-w-[340px] flex-col items-center px-5 text-center sm:max-w-[420px]">
      {isVip && guestName && guestName.trim().length > 0 && (
        <div
          className={`mb-4 rounded-full border px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] ${
            darkTone
              ? 'border-[#E8CFA0]/45 bg-black/25 text-[#F5DFA9]'
              : 'border-[#8D7650]/35 bg-white/65 text-[#6E5634]'
          }`}
        >
          Trân trọng kính mời · {guestName}
        </div>
      )}

      <span
        style={{ color: darkTone ? '#F2D9A2' : '#8D7650' }}
        className="text-[10px] font-semibold uppercase tracking-[0.34em]"
      >
        {isBirthday ? 'HAPPY BIRTHDAY INVITATION' : 'THE WEDDING INVITATION'}
      </span>

      <div
        className={`mt-3 w-full font-medium leading-[1.12] ${
          contained ? 'text-[1.95rem]' : 'text-[2.25rem] sm:text-[3.2rem]'
        }`}
        style={{ ...SERIF_FONT, color: darkTone ? '#FFFDF8' : '#2B241D' }}
      >
        {isBirthday ? (
          groomName
        ) : (
          <SmartCoupleNames
            left={groomName}
            sep={
              <span
                className="mx-2 font-serif italic font-normal"
                style={{ color: darkTone ? '#E8CFA0' : '#9B7D4E' }}
              >
                &amp;
              </span>
            }
            sepText="&"
            right={brideName}
          />
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span
          className="h-px w-10"
          style={{ backgroundColor: darkTone ? 'rgba(232,207,160,0.55)' : 'rgba(141,118,80,0.45)' }}
        />
        <span
          style={{ color: darkTone ? '#F5E7C8' : '#6A5844' }}
          className="text-[11px] font-medium uppercase tracking-[0.22em]"
        >
          {weddingDateDisplay}
        </span>
        <span
          className="h-px w-10"
          style={{ backgroundColor: darkTone ? 'rgba(232,207,160,0.55)' : 'rgba(141,118,80,0.45)' }}
        />
      </div>

      {normalizedPasscode && (
        <div
          className="mt-5 w-full max-w-[260px]"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <input
            type="password"
            value={pinInput}
            onChange={(e) => onPinChange(e.target.value)}
            placeholder="Nhập mật khẩu thiệp VIP..."
            className={`w-full rounded-full border px-4 py-2 text-center text-xs outline-none ${
              darkTone
                ? 'border-white/30 bg-black/35 text-white placeholder:text-white/55'
                : 'border-[#C6A35B]/50 bg-white/85 text-[#2B241D] placeholder:text-[#8D7650]'
            }`}
          />
          {pinError && (
            <p className="mt-1 text-[10px] font-semibold text-rose-400">
              Mã khóa chưa đúng — vui lòng thử lại.
            </p>
          )}
        </div>
      )}
    </div>
  );

  const renderBottomGestureGuide = (darkTone = palette.isDark, icon?: React.ReactNode) => (
    <motion.div
      key={nudgeCount}
      onClick={onTriggerNudge}
      animate={{
        opacity: isStarted ? 0 : 1 - p * 0.85,
        y: isStarted ? 24 : nudgeCount > 0 ? [0, -6, 0] : 0,
      }}
      transition={{ duration: 0.45, ease: SILK_EASE }}
      className="relative z-30 mt-8 flex flex-col items-center text-center"
    >
      <div
        className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold tracking-wide shadow-sm ${
          darkTone
            ? 'border-[#E8CFA0]/45 bg-white/10 text-[#FAF3E3]'
            : 'border-[#B69B72]/50 bg-white/80 text-[#3B3025]'
        }`}
      >
        {icon || <ChevronUp className="h-4 w-4 animate-bounce" />}
        <span>
          {isDragging && p > 0.04
            ? `Đang mở nhẹ... ${Math.min(100, Math.round((p / 0.56) * 100))}%`
            : defaultBtn}
        </span>
      </div>
      <p
        className={`mt-2 text-[11px] font-medium ${
          showDragHintToast
            ? darkTone
              ? 'font-bold text-[#FDE68A]'
              : 'font-bold text-[#8A5A1A]'
            : darkTone
              ? 'text-white/75'
              : 'text-[#6A5844]'
        }`}
      >
        {hint}
      </p>
    </motion.div>
  );

  // ------------------------------------------------------------------
  // STYLE 25: FULLSCREEN SILK VEIL (Màn Lụa Full Màn Hình Nhẹ Nhàng)
  // ------------------------------------------------------------------
  if (architecture === 'fullscreen-silk-veil') {
    const darkTone = palette.isDark;
    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="relative flex h-full w-full touch-none select-none flex-col items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
      >
        <motion.div
          animate={{
            y: isStarted ? '-106%' : `${-p * 42}%`,
            opacity: isFinishing ? 0 : isStarted ? 0.12 : 1 - p * 0.25,
          }}
          transition={isDragging ? dragTrans : gentleTrans}
          style={{
            willChange: 'transform, opacity',
            background: darkTone
              ? 'linear-gradient(180deg, #131824 0%, #1B2232 62%, #111520 100%)'
              : 'linear-gradient(180deg, #FCF9F3 0%, #F6EFE2 60%, #EDE3D2 100%)',
          }}
          className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Soft atmospheric couple portrait silhouette gently tinted into the silk veil */}
          {coverPhoto && (
            <img
              src={coverPhoto}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] object-cover opacity-[0.18]"
            />
          )}
          <div
            aria-hidden="true"
            style={{
              background: darkTone
                ? 'radial-gradient(circle at 50% 42%, rgba(232,207,160,0.16) 0%, rgba(16,20,30,0.88) 72%)'
                : 'radial-gradient(circle at 50% 42%, rgba(255,253,249,0.72) 0%, rgba(244,236,222,0.92) 74%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Delicate full-screen inner hairline frame */}
          <div
            aria-hidden="true"
            style={{
              borderColor: darkTone ? 'rgba(232,207,160,0.28)' : 'rgba(167,133,85,0.28)',
            }}
            className="pointer-events-none absolute inset-4 rounded-[12px] border sm:inset-7"
          />

          {/* Fine Monogram Emblem */}
          <div
            style={{
              borderColor: darkTone ? 'rgba(232,207,160,0.55)' : 'rgba(167,133,85,0.45)',
              color: darkTone ? '#F5DFA9' : '#7C623D',
            }}
            className="relative z-20 mb-5 flex h-14 w-14 items-center justify-center rounded-full border bg-white/10"
          >
            <span style={SERIF_FONT} className="text-lg font-semibold tracking-wider">
              {initials}
            </span>
          </div>

          {renderCenterTypography(darkTone)}
          {renderBottomGestureGuide(darkTone, <ChevronUp className="h-4 w-4 animate-bounce" />)}

          {/* Soft golden scalloped bottom hem of the lifting silk veil */}
          <div
            aria-hidden="true"
            style={{
              background: darkTone
                ? 'linear-gradient(90deg, transparent, rgba(232,207,160,0.65), transparent)'
                : 'linear-gradient(90deg, transparent, rgba(167,133,85,0.55), transparent)',
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
          />
        </motion.div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // STYLE 26: FULLSCREEN HORIZON SPLIT (Tách Đôi Đường Chân Trời Full Màn Hình)
  // ------------------------------------------------------------------
  if (architecture === 'fullscreen-horizon-split') {
    const darkTone = palette.isDark;
    const panelBg = darkTone
      ? 'linear-gradient(180deg, #161B26 0%, #10141D 100%)'
      : 'linear-gradient(180deg, #FBF8F1 0%, #F2E9D8 100%)';

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="relative flex h-full w-full touch-none select-none flex-col items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
      >
        {/* Top Full-Screen Half */}
        <motion.div
          animate={{
            y: isStarted ? '-104%' : `${-p * 34}%`,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : gentleTrans}
          style={{
            willChange: 'transform, opacity',
            background: panelBg,
            borderColor: darkTone ? 'rgba(232,207,160,0.35)' : 'rgba(167,133,85,0.35)',
          }}
          className="absolute inset-x-0 top-0 z-10 flex h-1/2 flex-col items-center justify-end overflow-hidden border-b pb-9"
        >
          <span
            style={{ color: darkTone ? '#E8CFA0' : '#8D7650' }}
            className="text-[10px] font-semibold uppercase tracking-[0.32em]"
          >
            SAVE THE DATE · {shortDate}
          </span>
          <div
            className={`mt-2 px-6 text-center font-medium ${
              contained ? 'text-[1.85rem]' : 'text-[2.1rem] sm:text-[3rem]'
            }`}
            style={{ ...SERIF_FONT, color: darkTone ? '#FFFDF8' : '#2B241D' }}
          >
            {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
          </div>
        </motion.div>

        {/* Bottom Full-Screen Half */}
        <motion.div
          animate={{
            y: isStarted ? '104%' : `${p * 34}%`,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : gentleTrans}
          style={{
            willChange: 'transform, opacity',
            background: panelBg,
            borderColor: darkTone ? 'rgba(232,207,160,0.35)' : 'rgba(167,133,85,0.35)',
          }}
          className="absolute inset-x-0 bottom-0 z-10 flex h-1/2 flex-col items-center justify-start overflow-hidden border-t pt-10"
        >
          <p
            style={{ color: darkTone ? '#E5DAC8' : '#6A5844' }}
            className="font-serif text-sm italic"
          >
            {weddingDateDisplay}
          </p>
          {renderBottomGestureGuide(darkTone, <ChevronUp className="h-4 w-4 animate-bounce" />)}
        </motion.div>

        {/* Center Horizon Seal Medallion */}
        <motion.div
          animate={{
            scale: isStarted ? 0.55 : 1 - p * 0.25,
            opacity: isStarted ? 0 : 1 - p * 0.8,
          }}
          transition={isDragging ? dragTrans : { duration: 0.45, ease: SILK_EASE }}
          style={{
            willChange: 'transform, opacity',
            background: palette.waxOuter,
            boxShadow: `0 12px 32px ${palette.waxGlow}`,
          }}
          className="pointer-events-none relative z-20 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/60"
        >
          <span style={{ ...SERIF_FONT, color: palette.waxText }} className="text-base font-bold">
            {initials}
          </span>
        </motion.div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // STYLE 27: FULLSCREEN ATELIER GATES (Đôi Cánh Cổng Full Màn Hình Êm Ái)
  // ------------------------------------------------------------------
  if (architecture === 'fullscreen-atelier-gates') {
    const darkTone = palette.isDark;
    const doorBg = darkTone
      ? 'linear-gradient(155deg, #192130 0%, #0F141E 100%)'
      : 'linear-gradient(155deg, #FAF6EE 0%, #EFE6D6 100%)';

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="relative flex h-full w-full touch-none select-none flex-col items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
      >
        {/* Left Full-Screen Gate Panel */}
        <motion.div
          animate={{
            x: isStarted ? '-104%' : `${-p * 42}%`,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : gentleTrans}
          style={{
            willChange: 'transform, opacity',
            background: doorBg,
            borderColor: darkTone ? 'rgba(232,207,160,0.35)' : 'rgba(167,133,85,0.35)',
          }}
          className="absolute inset-y-0 left-0 z-10 w-1/2 border-r shadow-[14px_0_40px_rgba(0,0,0,0.16)]"
        >
          <div
            style={{ borderColor: darkTone ? 'rgba(232,207,160,0.2)' : 'rgba(167,133,85,0.22)' }}
            className="pointer-events-none absolute inset-y-6 left-5 right-3 border border-r-0"
          />
        </motion.div>

        {/* Right Full-Screen Gate Panel */}
        <motion.div
          animate={{
            x: isStarted ? '104%' : `${p * 42}%`,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : gentleTrans}
          style={{
            willChange: 'transform, opacity',
            background: doorBg,
            borderColor: darkTone ? 'rgba(232,207,160,0.35)' : 'rgba(167,133,85,0.35)',
          }}
          className="absolute inset-y-0 right-0 z-10 w-1/2 border-l shadow-[-14px_0_40px_rgba(0,0,0,0.16)]"
        >
          <div
            style={{ borderColor: darkTone ? 'rgba(232,207,160,0.2)' : 'rgba(167,133,85,0.22)' }}
            className="pointer-events-none absolute inset-y-6 left-3 right-5 border border-l-0"
          />
        </motion.div>

        {/* Floating Typography + Seal Centered Over the Twin Doors */}
        <motion.div
          animate={{
            opacity: isStarted ? 0 : 1 - p * 0.72,
            scale: isStarted ? 0.94 : 1 - p * 0.04,
          }}
          transition={isDragging ? dragTrans : { duration: 0.45, ease: SILK_EASE }}
          style={{ willChange: 'transform, opacity' }}
          className="relative z-20 flex flex-col items-center"
        >
          <div
            style={{
              background: palette.waxOuter,
              boxShadow: `0 12px 34px ${palette.waxGlow}`,
            }}
            className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/60"
          >
            <span style={{ ...SERIF_FONT, color: palette.waxText }} className="text-base font-bold">
              {initials}
            </span>
          </div>
          {renderCenterTypography(darkTone)}
          {renderBottomGestureGuide(darkTone, <ChevronsLeftRight className="h-4 w-4" />)}
        </motion.div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // STYLE 28: FULLSCREEN MIST BLOOM (Sương Mờ Lan Tỏa Full Màn Hình)
  // ------------------------------------------------------------------
  const darkTone = palette.isDark;
  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      className="relative flex h-full w-full touch-none select-none flex-col items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
    >
      <motion.div
        animate={{
          scale: isStarted ? 1.18 : 1 + p * 0.08,
          opacity: isFinishing ? 0 : isStarted ? 0 : 1 - p * 0.35,
        }}
        transition={isDragging ? dragTrans : { duration: 1.85, ease: SILK_EASE }}
        style={{
          willChange: 'transform, opacity',
          background: darkTone
            ? 'radial-gradient(circle at 50% 45%, #232A3C 0%, #0E121B 78%)'
            : 'radial-gradient(circle at 50% 45%, #FFFDF9 0%, #EFE7D8 78%)',
        }}
        className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
      >
        {coverPhoto && (
          <img
            src={coverPhoto}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-22"
          />
        )}
        <div
          aria-hidden="true"
          style={{
            background: darkTone
              ? 'radial-gradient(circle at 50% 46%, rgba(232,207,160,0.18) 0%, rgba(12,16,24,0.86) 68%)'
              : 'radial-gradient(circle at 50% 46%, rgba(255,253,249,0.58) 0%, rgba(242,234,220,0.92) 72%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Expanding Luminous Circular Portal Ring */}
        <motion.div
          animate={{
            scale: isStarted ? 2.8 : 1 + p * 0.45,
            opacity: isStarted ? 0 : 0.75,
          }}
          transition={isDragging ? dragTrans : { duration: 1.65, ease: SILK_EASE }}
          style={{
            willChange: 'transform, opacity',
            borderColor: darkTone ? 'rgba(232,207,160,0.45)' : 'rgba(167,133,85,0.4)',
          }}
          className="pointer-events-none absolute h-[290px] w-[290px] rounded-full border sm:h-[360px] sm:w-[360px]"
        />

        {renderCenterTypography(darkTone)}
        {renderBottomGestureGuide(darkTone, <Sparkles className="h-4 w-4" />)}
      </motion.div>
    </div>
  );
};

/**
 * 12 Brand-New Tactile 3D Keepsake & Envelope Opening Architectures (29..40)
 * Strictly GPU-composited (`transform`, `opacity`) with zero snap-back on release!
 */
export const Envelope3DGrandStyles: React.FC<Envelope3DGrandStylesProps> = ({
  architecture,
  phase,
  tilt,
  palette,
  contained,
  groomName,
  brideName,
  weddingDateDisplay,
  shortDate,
  initials,
  isBirthday,
  dragProgress,
  isDragging,
  renderInnerInvitationFace,
  renderSparkleBurst,
  renderWaxEmblem,
}) => {
  const isStarted = phase !== 'sealed';
  const isLifting = phase === 'lifting' || phase === 'finishing';
  const isFinishing = phase === 'finishing';
  const p = isStarted ? 1 : Math.max(0, Math.min(1, dragProgress));
  const dragTrans = { duration: 0.03, ease: 'linear' as const };
  const smoothTrans = { duration: 0.88, ease: SILK_EASE };
  const stageSize = contained
    ? 'h-[268px] max-w-[306px]'
    : 'h-[294px] max-w-[348px] sm:h-[322px] sm:max-w-[382px]';
  const tallSize = contained
    ? 'h-[304px] max-w-[262px]'
    : 'h-[336px] max-w-[296px] sm:h-[366px] sm:max-w-[324px]';

  // --------------------------------------------------------------------
  // STYLE 29: PERFUME BOTTLE CAP (Nước Hoa Pha Lê Rút Nắp 3D)
  // --------------------------------------------------------------------
  if (architecture === 'perfume-bottle-cap') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 2 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.82, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-visible ${tallSize}`}
      >
        {/* Faceted Gold Perfume Cap (Pull upward to uncap!) */}
        <motion.div
          animate={{
            y: isLifting ? -124 : isStarted ? -78 : -p * 58,
            opacity: isLifting ? 0 : 1 - p * 0.25,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            willChange: 'transform, opacity',
            background: 'linear-gradient(145deg, #F8E6B8 0%, #C6A35B 48%, #7E5E24 100%)',
            borderColor: '#FFF3D1',
          }}
          className="absolute left-1/2 top-0 z-30 flex h-16 w-20 -translate-x-1/2 flex-col items-center justify-center rounded-t-[14px] rounded-b-[6px] border shadow-[0_14px_28px_rgba(0,0,0,0.35)]"
        >
          <span style={SERIF_FONT} className="text-xs font-bold tracking-widest text-[#2B1F0B]">
            {initials}
          </span>
        </motion.div>

        {/* Gold Spray Collar Neck */}
        <div
          style={{ background: 'linear-gradient(90deg, #8A6A2F, #E8CFA0, #8A6A2F)' }}
          className="absolute left-1/2 top-14 z-20 h-5 w-12 -translate-x-1/2 rounded-t-sm"
        />

        {/* Crystal Flacon Body */}
        <div
          style={{
            background: palette.isDark
              ? 'linear-gradient(155deg, rgba(255,255,255,0.14), rgba(16,20,30,0.72))'
              : 'linear-gradient(155deg, rgba(255,255,255,0.88), rgba(242,232,216,0.72))',
            borderColor: palette.trimColor,
            boxShadow: `0 28px 64px rgba(0,0,0,0.42), inset 0 0 0 6px rgba(255,255,255,0.28)`,
          }}
          className="absolute inset-x-0 bottom-0 top-[70px] z-10 overflow-hidden rounded-[28px] border-2 p-3.5"
        >
          {/* Floating Invitation Label Rising Inside the Crystal Flacon */}
          <motion.div
            animate={{
              y: isFinishing ? -28 : isLifting ? -16 : -p * 12,
              scale: isLifting ? 1.04 : 0.96 + p * 0.04,
            }}
            transition={isDragging ? dragTrans : smoothTrans}
            style={{
              willChange: 'transform',
              background: palette.cardBg,
              borderColor: palette.cardBorder,
            }}
            className="h-full w-full overflow-hidden rounded-[18px] border shadow-inner"
          >
            {renderInnerInvitationFace(true)}
            {renderSparkleBurst()}
          </motion.div>
        </div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 30: JEWELRY CLAMSHELL (Hộp Nhẫn Cưới Nhung Mở Nắp 3D)
  // --------------------------------------------------------------------
  if (architecture === 'jewelry-clamshell') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 4 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-visible ${stageSize}`}
      >
        {/* Velvet Box Base + Invitation Card Rising from Velvet Cushion */}
        <div
          style={{
            background: palette.envBase,
            borderColor: palette.trimColor,
            boxShadow: '0 30px 68px rgba(0,0,0,0.5)',
          }}
          className="absolute inset-0 z-10 overflow-hidden rounded-[26px] border-2 p-3"
        >
          <motion.div
            animate={{
              y: isLifting ? -20 : isStarted ? -8 : 8 - p * 14,
              scale: isFinishing ? 1.06 : isLifting ? 1.02 : 0.95 + p * 0.04,
            }}
            transition={isDragging ? dragTrans : smoothTrans}
            style={{
              willChange: 'transform',
              background: palette.cardBg,
              borderColor: palette.cardBorder,
            }}
            className="h-full w-full overflow-hidden rounded-[18px] border shadow-xl"
          >
            {renderInnerInvitationFace(true)}
            {renderSparkleBurst()}
          </motion.div>
        </div>

        {/* Hinged Velvet Clamshell Top Lid (Swings upward in 3D!) */}
        <motion.div
          animate={{
            rotateX: isLifting ? 152 : isStarted ? 124 : p * 86,
            opacity: isLifting ? 0.15 : 1,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            transformOrigin: 'top center',
            backfaceVisibility: 'hidden',
            willChange: 'transform, opacity',
            background: palette.envTopFlap,
            borderColor: palette.trimColor,
            boxShadow: '0 22px 48px rgba(0,0,0,0.44)',
          }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-[26px] border-2 px-6 text-center"
        >
          <div
            style={{ borderColor: palette.trimColor }}
            className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed opacity-50"
          />
          <div
            style={{ background: palette.waxOuter, boxShadow: `0 8px 22px ${palette.waxGlow}` }}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50"
          >
            <Gem className="h-5 w-5" style={{ color: palette.waxText }} />
          </div>
          <p
            style={{ color: palette.accentText }}
            className="mt-3 text-[9.5px] font-bold uppercase tracking-[0.28em]"
          >
            VELVET RING KEEPSAKE
          </p>
          <div
            className="mt-1.5 text-xl font-bold sm:text-2xl"
            style={{ ...SERIF_FONT, color: palette.textOnEnv }}
          >
            {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
          </div>
          {/* Brass Clasp Button at Bottom Lip */}
          <span
            style={{ background: palette.trimColor }}
            className="absolute bottom-3 left-1/2 h-2 w-12 -translate-x-1/2 rounded-full opacity-85"
          />
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 31: ORIGAMI CRANE UNFOLD (Hạc Giấy Origami Bung 4 Cánh 3D)
  // --------------------------------------------------------------------
  if (architecture === 'origami-crane-unfold') {
    const cornerWingConfigs = [
      { pos: 'left-0 top-0 rounded-tl-[24px]', x: -1, y: -1, clip: 'polygon(0 0, 100% 0, 0 100%)' },
      { pos: 'right-0 top-0 rounded-tr-[24px]', x: 1, y: -1, clip: 'polygon(0 0, 100% 0, 100% 100%)' },
      { pos: 'left-0 bottom-0 rounded-bl-[24px]', x: -1, y: 1, clip: 'polygon(0 0, 0 100%, 100% 100%)' },
      { pos: 'right-0 bottom-0 rounded-br-[24px]', x: 1, y: 1, clip: 'polygon(100% 0, 0 100%, 100% 100%)' },
    ];

    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 2 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-visible ${stageSize}`}
      >
        {/* Center Revealed Invitation */}
        <motion.div
          animate={{ scale: isFinishing ? 1.06 : isLifting ? 1.02 : 0.94 + p * 0.06 }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            willChange: 'transform',
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            boxShadow: '0 26px 64px rgba(0,0,0,0.42)',
          }}
          className="absolute inset-0 z-10 overflow-hidden rounded-[24px] border-2"
        >
          {renderInnerInvitationFace()}
          {renderSparkleBurst()}
        </motion.div>

        {/* 4 Diagonal Origami Triangular Paper Wings Sliding Outward */}
        {cornerWingConfigs.map((w, idx) => (
          <motion.div
            key={idx}
            animate={{
              x: isLifting ? w.x * 115 : isStarted ? w.x * 78 : w.x * p * 52,
              y: isLifting ? w.y * 92 : isStarted ? w.y * 62 : w.y * p * 42,
              opacity: isLifting ? 0 : 1 - p * 0.3,
            }}
            transition={isDragging ? dragTrans : smoothTrans}
            style={{
              willChange: 'transform, opacity',
              background: idx % 2 === 0 ? palette.envBase : palette.envTopFlap,
              clipPath: w.clip,
            }}
            className={`pointer-events-none absolute inset-0 z-20 ${w.pos}`}
          />
        ))}

        {/* Center Origami Gold Seal */}
        <motion.div
          animate={{
            scale: isStarted ? 0.3 : 1 - p * 0.35,
            opacity: isStarted ? 0 : 1 - p * 0.75,
          }}
          transition={isDragging ? dragTrans : { duration: 0.45 }}
          style={{
            willChange: 'transform, opacity',
            background: palette.waxOuter,
            boxShadow: `0 10px 28px ${palette.waxGlow}`,
          }}
          className="pointer-events-none absolute left-1/2 top-1/2 z-30 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/60"
        >
          <span style={{ color: palette.waxText }}>{renderWaxEmblem()}</span>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 32: CHAMPAGNE CORK POP (Nút Bần Champagne Bật Mở 3D)
  // --------------------------------------------------------------------
  if (architecture === 'champagne-cork-pop') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 2 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-visible ${tallSize}`}
      >
        {/* Gold Foil Champagne Cork Pushing Upward */}
        <motion.div
          animate={{
            y: isLifting ? -155 : isStarted ? -96 : -p * 64,
            rotateZ: isLifting ? 16 : p * 6,
            opacity: isLifting ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            willChange: 'transform, opacity',
            background: 'linear-gradient(160deg, #FFF0C2 0%, #D4AC54 55%, #8A651E 100%)',
          }}
          className="absolute left-1/2 top-0 z-30 flex h-14 w-16 -translate-x-1/2 items-center justify-center rounded-t-[18px] rounded-b-[8px] border border-[#FFF7DE] shadow-xl"
        >
          <Wine className="h-5 w-5 text-[#3B2A0C]" />
        </motion.div>

        {/* Celebration Foil Sleeve Frame */}
        <div
          style={{
            background: palette.envBase,
            borderColor: palette.trimColor,
            boxShadow: '0 28px 66px rgba(0,0,0,0.46)',
          }}
          className="absolute inset-x-0 bottom-0 top-12 z-10 overflow-hidden rounded-[26px] border-2 p-3"
        >
          <motion.div
            animate={{
              y: isLifting ? -22 : isStarted ? -8 : 10 - p * 16,
              scale: isFinishing ? 1.06 : 0.96 + p * 0.04,
            }}
            transition={isDragging ? dragTrans : smoothTrans}
            style={{
              willChange: 'transform',
              background: palette.cardBg,
              borderColor: palette.cardBorder,
            }}
            className="h-full w-full overflow-hidden rounded-[18px] border"
          >
            {renderInnerInvitationFace(true)}
            {renderSparkleBurst()}
          </motion.div>
        </div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 33: POCKET WATCH LID (Đồng Hồ Quả Quýt Bật Nắp 3D)
  // --------------------------------------------------------------------
  if (architecture === 'pocket-watch-lid') {
    const circleSize = contained
      ? 'h-[268px] w-[268px]'
      : 'h-[296px] w-[296px] sm:h-[326px] sm:w-[326px]';
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.08 : 1,
          rotateX: isStarted ? 3 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto overflow-visible ${circleSize}`}
      >
        {/* Top Pocket Watch Crown Stem */}
        <div
          style={{ borderColor: palette.trimColor, background: palette.waxOuter }}
          className="pointer-events-none absolute -top-5 left-1/2 z-0 h-7 w-7 -translate-x-1/2 rounded-full border-2 shadow-md"
        />

        {/* Inner Dial Invitation Face */}
        <div
          style={{
            background: palette.cardBg,
            borderColor: palette.trimColor,
            boxShadow: '0 28px 66px rgba(0,0,0,0.48)',
          }}
          className="absolute inset-0 z-10 overflow-hidden rounded-full border-[5px] p-3"
        >
          <div className="h-full w-full overflow-hidden rounded-full">{renderInnerInvitationFace(true)}</div>
          {renderSparkleBurst()}
        </div>

        {/* Engraved Circular Watch Cover Swinging Open on Left Hinge */}
        <motion.div
          animate={{
            rotateY: isLifting ? -156 : isStarted ? -122 : -p * 78,
            opacity: isLifting ? 0.1 : 1,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            transformOrigin: 'left center',
            backfaceVisibility: 'hidden',
            willChange: 'transform, opacity',
            background: palette.envBase,
            borderColor: palette.trimColor,
            boxShadow: '0 22px 52px rgba(0,0,0,0.44)',
          }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-full border-[5px] px-6 text-center"
        >
          <div
            style={{ borderColor: palette.trimColor }}
            className="pointer-events-none absolute inset-3 rounded-full border border-dashed opacity-60"
          />
          <span
            style={{ color: palette.accentText }}
            className="text-[9px] font-bold uppercase tracking-[0.28em]"
          >
            XII · TIMELESS LOVE
          </span>
          <div
            className="mt-2 text-xl font-bold sm:text-2xl"
            style={{ ...SERIF_FONT, color: palette.textOnEnv }}
          >
            {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
          </div>
          <span style={{ color: palette.accentText }} className="mt-2 text-[10px] tracking-[0.22em]">
            {shortDate}
          </span>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 34: MUSIC BOX CRANK (Hộp Nhạc Cổ Điển Mở Nắp Gỗ 3D)
  // --------------------------------------------------------------------
  if (architecture === 'music-box-crank') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 4 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-visible ${stageSize}`}
      >
        {/* Brass Side Winding Key */}
        <motion.div
          animate={{ rotate: isStarted ? 360 : p * 220 }}
          transition={isDragging ? dragTrans : { duration: 1.85, ease: SILK_EASE }}
          style={{
            willChange: 'transform',
            borderColor: palette.trimColor,
            background: palette.waxOuter,
          }}
          className="pointer-events-none absolute -right-4 top-1/2 z-0 flex h-11 w-6 -translate-y-1/2 items-center justify-center rounded-r-full border-2 shadow-md"
        />

        {/* Heirloom Music Box Chamber */}
        <div
          style={{
            background: palette.cardBg,
            borderColor: palette.trimColor,
            boxShadow: '0 28px 66px rgba(0,0,0,0.48)',
          }}
          className="absolute inset-0 z-10 overflow-hidden rounded-[22px] border-[3px]"
        >
          {renderInnerInvitationFace()}
          {renderSparkleBurst()}
        </div>

        {/* Carved Musical Box Top Lid Lifting Open */}
        <motion.div
          animate={{
            rotateX: isLifting ? 150 : isStarted ? 118 : p * 82,
            opacity: isLifting ? 0.12 : 1,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            transformOrigin: 'top center',
            backfaceVisibility: 'hidden',
            willChange: 'transform, opacity',
            background: palette.envBase,
            borderColor: palette.trimColor,
          }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-[22px] border-[3px] px-6 text-center shadow-2xl"
        >
          <div
            style={{ background: palette.waxOuter }}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 shadow-md"
          >
            <Music className="h-5 w-5" style={{ color: palette.waxText }} />
          </div>
          <p
            style={{ color: palette.accentText }}
            className="mt-3 text-[9.5px] font-bold uppercase tracking-[0.28em]"
          >
            LOVE MELODY MUSIC BOX
          </p>
          <div
            className="mt-1.5 text-xl font-bold sm:text-2xl"
            style={{ ...SERIF_FONT, color: palette.textOnEnv }}
          >
            {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
          </div>
          <p style={{ color: palette.accentText }} className="mt-2 text-[10px] tracking-[0.2em]">
            {weddingDateDisplay}
          </p>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 35: STAINED GLASS ARCH (Vòm Kính Màu Nhà Thờ Mở Đôi 3D)
  // --------------------------------------------------------------------
  if (architecture === 'stained-glass-arch') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 3 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-hidden rounded-t-[160px] rounded-b-[20px] border-2 shadow-[0_30px_70px_rgba(0,0,0,0.48)] ${tallSize}`}
      >
        <div
          style={{ background: palette.cardBg, borderColor: palette.trimColor }}
          className="absolute inset-0 z-10 overflow-hidden rounded-t-[158px] rounded-b-[18px]"
        >
          {renderInnerInvitationFace(true)}
          {renderSparkleBurst()}
        </div>

        {/* Left & Right Arched Cathedral Lattice Doors */}
        <motion.div
          animate={{ rotateY: isLifting ? -135 : isStarted ? -105 : -p * 68 }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            transformOrigin: 'left center',
            willChange: 'transform',
            background: palette.envLeftFlap,
            borderColor: palette.trimColor,
          }}
          className="absolute inset-y-0 left-0 z-20 w-1/2 rounded-tl-[156px] border-r"
        />
        <motion.div
          animate={{ rotateY: isLifting ? 135 : isStarted ? 105 : p * 68 }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            transformOrigin: 'right center',
            willChange: 'transform',
            background: palette.envRightFlap,
            borderColor: palette.trimColor,
          }}
          className="absolute inset-y-0 right-0 z-20 w-1/2 rounded-tr-[156px] border-l"
        />

        {/* Cathedral Rose Emblem Center */}
        <motion.div
          animate={{
            scale: isStarted ? 0.4 : 1 - p * 0.35,
            opacity: isStarted ? 0 : 1 - p * 0.8,
          }}
          transition={isDragging ? dragTrans : { duration: 0.4 }}
          style={{
            willChange: 'transform, opacity',
            background: palette.waxOuter,
            boxShadow: `0 8px 26px ${palette.waxGlow}`,
          }}
          className="pointer-events-none absolute left-1/2 top-[52%] z-30 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/60"
        >
          <span style={{ ...SERIF_FONT, color: palette.waxText }} className="text-base font-bold">
            {initials}
          </span>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 36: RIBBON CORSET LACE (Dây Đan Corset Rút Mở 3D)
  // --------------------------------------------------------------------
  if (architecture === 'ribbon-corset-lace') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 2 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-hidden rounded-[24px] border-2 shadow-[0_28px_66px_rgba(0,0,0,0.46)] ${stageSize}`}
      >
        <div
          style={{ background: palette.cardBg }}
          className="absolute inset-0 z-10 overflow-hidden"
        >
          {renderInnerInvitationFace()}
          {renderSparkleBurst()}
        </div>

        {/* Left & Right Laced Couture Panels */}
        <motion.div
          animate={{ x: isLifting ? '-102%' : isStarted ? '-84%' : `${-p * 55}%` }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{ willChange: 'transform', background: palette.envLeftFlap, borderColor: palette.trimColor }}
          className="absolute inset-y-0 left-0 z-20 w-[49.5%] border-r"
        />
        <motion.div
          animate={{ x: isLifting ? '102%' : isStarted ? '84%' : `${p * 55}%` }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{ willChange: 'transform', background: palette.envRightFlap, borderColor: palette.trimColor }}
          className="absolute inset-y-0 right-0 z-20 w-[49.5%] border-l"
        />

        {/* Criss-Cross Satin Corset Lacing Pulling Downward */}
        <motion.div
          animate={{
            y: isStarted ? 120 : p * 75,
            opacity: isStarted ? 0 : 1 - p * 0.75,
          }}
          transition={isDragging ? dragTrans : { duration: 0.5 }}
          style={{ willChange: 'transform, opacity' }}
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          <svg viewBox="0 0 80 220" className="h-[82%] w-16" fill="none">
            {[28, 72, 116, 160].map((y) => (
              <g key={y}>
                <line x1="16" y1={y} x2="64" y2={y + 32} stroke={palette.trimColor} strokeWidth="2.4" />
                <line x1="64" y1={y} x2="16" y2={y + 32} stroke={palette.trimColor} strokeWidth="2.4" />
                <circle cx="16" cy={y} r="3.5" fill={palette.trimColor} />
                <circle cx="64" cy={y} r="3.5" fill={palette.trimColor} />
              </g>
            ))}
          </svg>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 37: BAMBOO BLIND ROLL (Mành Trúc Hoàng Gia Cuộn Lên 3D)
  // --------------------------------------------------------------------
  if (architecture === 'bamboo-blind-roll') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 2 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-hidden rounded-[22px] border-2 shadow-[0_28px_66px_rgba(0,0,0,0.46)] ${tallSize}`}
      >
        {/* Top Wooden Scroll Rod */}
        <div
          style={{ background: palette.trimColor }}
          className="absolute inset-x-0 top-0 z-30 h-3 shadow-md"
        />

        {/* Invitation Unveiled Behind Rolled Blind */}
        <div
          style={{ background: palette.cardBg }}
          className="absolute inset-0 z-10 overflow-hidden pt-3"
        >
          {renderInnerInvitationFace(true)}
          {renderSparkleBurst()}
        </div>

        {/* Slatted Silk-Bamboo Blind Rolling Smoothly Upward */}
        <motion.div
          animate={{
            y: isLifting ? '-98%' : isStarted ? '-86%' : `${-p * 64}%`,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            willChange: 'transform',
            background: palette.envBase,
            backgroundImage: `repeating-linear-gradient(180deg, transparent 0px, transparent 10px, ${palette.linerPatternColor} 10px, ${palette.linerPatternColor} 12px)`,
            borderColor: palette.trimColor,
          }}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center border-b-4 px-5 text-center shadow-2xl"
        >
          <span
            style={{ color: palette.accentText }}
            className="text-[9.5px] font-bold uppercase tracking-[0.28em]"
          >
            MÀNH TRÚC HỶ SỰ
          </span>
          <div
            className="mt-2 text-xl font-bold sm:text-2xl"
            style={{ ...SERIF_FONT, color: palette.textOnEnv }}
          >
            {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
          </div>
          <p style={{ color: palette.accentText }} className="mt-2 text-[10px] tracking-[0.2em]">
            {shortDate} · KÉO LÊN TRÊN ↑
          </p>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 38: MAGNETIC BOOK CLASP (Khóa Nam Châm Da Cao Cấp Mở Bìa 3D)
  // --------------------------------------------------------------------
  if (architecture === 'magnetic-book-clasp') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 3 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-visible ${stageSize}`}
      >
        <div
          style={{ background: palette.cardBg, borderColor: palette.cardBorder }}
          className="absolute inset-0 z-10 overflow-hidden rounded-[22px] border-2 shadow-2xl"
        >
          {renderInnerInvitationFace()}
          {renderSparkleBurst()}
        </div>

        {/* Leather Portfolio Front Cover Swinging Left */}
        <motion.div
          animate={{
            rotateY: isLifting ? -152 : isStarted ? -122 : -p * 74,
            opacity: isLifting ? 0.12 : 1,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            transformOrigin: 'left center',
            backfaceVisibility: 'hidden',
            willChange: 'transform, opacity',
            background: palette.envBase,
            borderColor: palette.trimColor,
          }}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-[22px] border-2 px-6 text-center shadow-2xl"
        >
          <Crown className="h-5 w-5" style={{ color: palette.accentText }} />
          <p
            style={{ color: palette.accentText }}
            className="mt-2 text-[9px] font-bold uppercase tracking-[0.28em]"
          >
            ATELIER LEATHER PORTFOLIO
          </p>
          <div
            className="mt-1.5 text-xl font-bold sm:text-2xl"
            style={{ ...SERIF_FONT, color: palette.textOnEnv }}
          >
            {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
          </div>
          {/* Right-Edge Gold Magnetic Strap Clasp */}
          <motion.div
            animate={{ x: isStarted ? 48 : p * 30, opacity: isStarted ? 0 : 1 }}
            transition={isDragging ? dragTrans : { duration: 0.45 }}
            style={{ background: palette.waxOuter, borderColor: palette.trimColor }}
            className="absolute -right-2 top-1/2 flex h-12 w-14 -translate-y-1/2 items-center justify-center rounded-l-full border-2 shadow-lg"
          >
            <Heart className="h-4 w-4 fill-current" style={{ color: palette.waxText }} />
          </motion.div>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 39: POSTAGE AIRMAIL TEAR (Thư Hàng Không Xé Tem Viền Đỏ Xanh 3D)
  // --------------------------------------------------------------------
  if (architecture === 'postage-airmail-tear') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 2 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        className={`relative mx-auto w-full overflow-visible ${stageSize}`}
      >
        {/* Inner Invitation Gliding Upward */}
        <motion.div
          animate={{
            y: isFinishing ? -46 : isLifting ? -28 : 10 - p * 22,
            scale: isFinishing ? 1.06 : 0.95 + p * 0.04,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            willChange: 'transform',
            background: palette.cardBg,
            borderColor: palette.cardBorder,
          }}
          className="absolute inset-x-3 bottom-3 top-10 z-10 overflow-hidden rounded-[16px] border shadow-xl"
        >
          {renderInnerInvitationFace(true)}
          {renderSparkleBurst()}
        </motion.div>

        {/* Top Airmail Zip Tear Strip */}
        <motion.div
          animate={{
            x: isLifting ? '112%' : isStarted ? '92%' : `${p * 74}%`,
            opacity: isLifting ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            willChange: 'transform, opacity',
            background:
              'repeating-linear-gradient(135deg, #B91C1C 0px, #B91C1C 10px, #FFFDF8 10px, #FFFDF8 18px, #1D4ED8 18px, #1D4ED8 28px, #FFFDF8 28px, #FFFDF8 36px)',
          }}
          className="absolute inset-x-0 top-0 z-30 flex h-10 items-center justify-between rounded-t-[20px] border-b-2 border-dashed border-[#493C30]/50 px-4 shadow-md"
        >
          <span className="rounded bg-white/92 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#1E3A8A]">
            PAR AVION →
          </span>
          <Plane className="h-4 w-4 text-white drop-shadow" />
        </motion.div>

        {/* Airmail Envelope Lower Body */}
        <motion.div
          animate={{
            y: isLifting ? 52 : isStarted ? 22 : 0,
            opacity: isLifting ? 0.12 : 1,
          }}
          transition={isDragging ? dragTrans : smoothTrans}
          style={{
            willChange: 'transform, opacity',
            background: 'linear-gradient(180deg, #FCF8F0 0%, #F1E8D8 100%)',
            borderColor: '#C9B89B',
          }}
          className="absolute inset-x-0 bottom-0 top-10 z-20 flex flex-col justify-between rounded-b-[20px] border-2 border-t-0 p-5 text-[#2B241D] shadow-2xl"
        >
          <div className="flex items-start justify-between">
            <span className="rounded border border-[#1E3A8A]/40 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-widest text-[#1E3A8A]">
              LOVE AIRMAIL
            </span>
            <div className="flex h-11 w-10 flex-col items-center justify-center border-2 border-dashed border-[#B91C1C]/60 bg-[#FFFDF8] text-[#B91C1C]">
              <Heart className="h-3.5 w-3.5 fill-current" />
              <span className="text-[7px] font-bold">VIP</span>
            </div>
          </div>
          <div className="text-left">
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8D7650]">
              SPECIAL DELIVERY
            </p>
            <div className="mt-1 text-xl font-bold" style={SERIF_FONT}>
              {isBirthday ? groomName : <SmartCoupleNames align="left" left={groomName} right={brideName} />}
            </div>
            <p className="mt-1 text-[10px] font-medium text-[#7A6A58]">{weddingDateDisplay}</p>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 40: MIRROR COMPACT OPEN (Hộp Gương Ngọc Trai Mở Nắp 3D)
  // --------------------------------------------------------------------
  const compactSize = contained
    ? 'h-[268px] w-[268px]'
    : 'h-[296px] w-[296px] sm:h-[326px] sm:w-[326px]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 36, scale: 0.9 }}
      animate={{
        opacity: isFinishing ? 0 : 1,
        scale: isFinishing ? 1.08 : 1,
        rotateX: isStarted ? 4 : tilt.rx,
        rotateY: isStarted ? 0 : tilt.ry,
      }}
      transition={{ duration: phase === 'sealed' ? 0.5 : 0.85, ease: SILK_EASE }}
      style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
      className={`relative mx-auto overflow-visible ${compactSize}`}
    >
      {/* Pearl Compact Base Holding Round Illuminated Invitation */}
      <div
        style={{
          background: palette.cardBg,
          borderColor: '#E8D5B0',
          boxShadow: '0 28px 66px rgba(0,0,0,0.46), inset 0 0 0 4px rgba(255,255,255,0.7)',
        }}
        className="absolute inset-0 z-10 overflow-hidden rounded-full border-[5px] p-3"
      >
        <div className="h-full w-full overflow-hidden rounded-full">{renderInnerInvitationFace(true)}</div>
        {renderSparkleBurst()}
      </div>

      {/* Mother-of-Pearl Round Compact Lid Flipping Upward on Top Hinge */}
      <motion.div
        animate={{
          rotateX: isLifting ? 152 : isStarted ? 122 : p * 82,
          opacity: isLifting ? 0.1 : 1,
        }}
        transition={isDragging ? dragTrans : smoothTrans}
        style={{
          transformOrigin: 'top center',
          backfaceVisibility: 'hidden',
          willChange: 'transform, opacity',
          background:
            'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #F7EFE4 45%, #E7D5BC 100%)',
          borderColor: '#D6B982',
          boxShadow: '0 22px 50px rgba(0,0,0,0.38)',
        }}
        className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-full border-[5px] px-6 text-center text-[#3B3025]"
      >
        <div className="pointer-events-none absolute inset-3 rounded-full border border-[#C6A35B]/45" />
        <Sparkles className="h-5 w-5 text-[#B48A3E]" />
        <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.28em] text-[#8D7650]">
          MOTHER OF PEARL
        </p>
        <div className="mt-1.5 text-xl font-bold sm:text-2xl" style={SERIF_FONT}>
          {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
        </div>
        <p className="mt-2 text-[10px] font-semibold tracking-[0.2em] text-[#8D7650]">
          {shortDate}
        </p>
      </motion.div>
    </motion.div>
  );
};
