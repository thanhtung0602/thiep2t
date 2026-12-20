import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Cake, ChevronUp, Heart, Lock, Sparkles } from 'lucide-react';
import { Envelope3DArchitectureId } from '../utils/templateEnvelopeSignatures';

export type CinemaLuxuryArchitectureId =
  | 'cinema-velvet-doors'
  | 'cinema-botanical-iris'
  | 'cinema-silk-ribbon-unveil'
  | 'cinema-wax-folio-letter'
  | 'cinema-editorial-magazine'
  | 'cinema-paper-envelope';

export const CINEMA_LUXURY_ARCHITECTURES = new Set<Envelope3DArchitectureId>([
  'cinema-velvet-doors',
  'cinema-botanical-iris',
  'cinema-silk-ribbon-unveil',
  'cinema-wax-folio-letter',
  'cinema-editorial-magazine',
  'cinema-paper-envelope',
]);

export interface CinemaLuxuryOpeningStageProps {
  architecture: Envelope3DArchitectureId;
  phase: 'sealed' | 'unsealing' | 'lifting' | 'finishing';
  contained: boolean;
  groomName: string;
  brideName: string;
  coverPhoto: string;
  weddingDateDisplay: string;
  shortDate: string;
  initials: string;
  isBirthday: boolean;
  guestName?: string;
  dragProgress: number;
  isDragging: boolean;
  normalizedPasscode?: string;
  pinInput: string;
  pinError: boolean;
  onPinChange: (val: string) => void;
  onDirectOpen: () => void;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => void;
}

const SILK_EASE = [0.22, 0.84, 0.32, 1] as const;
const PLAYFAIR = {
  fontFamily: '"Playfair Display", "Cormorant Garamond", Georgia, serif',
} as const;
const LORA = {
  fontFamily: '"Lora", "Cormorant Garamond", Georgia, serif',
} as const;

const GOLD_SPARKS = [
  { left: '12%', top: '18%', size: 4, delay: 0.1, dur: 2.8 },
  { left: '84%', top: '16%', size: 5, delay: 0.7, dur: 3.2 },
  { left: '24%', top: '34%', size: 3, delay: 1.2, dur: 2.6 },
  { left: '76%', top: '36%', size: 4, delay: 0.4, dur: 3.1 },
  { left: '16%', top: '64%', size: 5, delay: 1.5, dur: 2.9 },
  { left: '88%', top: '68%', size: 4, delay: 0.9, dur: 3.4 },
  { left: '34%', top: '78%', size: 3, delay: 1.8, dur: 2.7 },
  { left: '68%', top: '82%', size: 4, delay: 0.3, dur: 3.0 },
  { left: '48%', top: '14%', size: 3, delay: 1.1, dur: 2.5 },
  { left: '54%', top: '86%', size: 5, delay: 0.6, dur: 3.3 },
];

const BURST_RAYS = Array.from({ length: 14 }, (_, idx) => {
  const angle = (idx / 14) * Math.PI * 2;
  const dist = idx % 2 === 0 ? 195 : 135;
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist),
    scale: idx % 3 === 0 ? 1.35 : 0.95,
    delay: (idx % 4) * 0.03,
  };
});

export const CinemaLuxuryOpeningStage: React.FC<CinemaLuxuryOpeningStageProps> = ({
  architecture,
  phase,
  contained,
  groomName,
  brideName,
  coverPhoto,
  weddingDateDisplay,
  shortDate,
  initials,
  isBirthday,
  guestName,
  dragProgress,
  isDragging,
  normalizedPasscode,
  pinInput,
  pinError,
  onPinChange,
  onDirectOpen,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}) => {
  const isStarted = phase !== 'sealed';
  const isFinishing = phase === 'finishing';
  const p = isStarted ? 1 : Math.max(0, Math.min(1, dragProgress));
  const dragTrans = { duration: 0.04, ease: 'linear' as const };
  const openTrans = { duration: 2.35, ease: SILK_EASE };
  const cleanGuest = guestName?.trim() || '';

  const renderPinField = (darkTone: boolean) => {
    if (!normalizedPasscode) return null;
    return (
      <div
        className="mx-auto mb-3 w-full max-w-[240px]"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-center gap-2 rounded-full border px-3.5 py-2 backdrop-blur-md ${
            pinError
              ? 'border-rose-400 bg-rose-950/60 text-white'
              : darkTone
                ? 'border-[#F1D58F]/45 bg-black/35 text-white'
                : 'border-[#C6A35B]/45 bg-white/85 text-[#493C30]'
          }`}
        >
          <Lock
            className={`h-3.5 w-3.5 shrink-0 ${darkTone ? 'text-[#F1D58F]' : 'text-[#8D7650]'}`}
          />
          <input
            type="password"
            value={pinInput}
            onChange={(e) => onPinChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onDirectOpen();
              }
            }}
            placeholder="Nhập mã khóa riêng..."
            className={`w-full bg-transparent text-xs outline-none ${
              darkTone ? 'text-white placeholder:text-white/60' : 'text-[#493C30] placeholder:text-[#8D7650]/70'
            }`}
          />
        </div>
        {pinError && (
          <p className="mt-1 text-center text-[10px] font-semibold text-rose-400">
            Mã khóa chưa đúng, vui lòng thử lại.
          </p>
        )}
      </div>
    );
  };

  const renderAmbientSparks = (color: string) => (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {GOLD_SPARKS.map((s, idx) => (
        <span
          key={idx}
          className="gold-dust-twinkle absolute rounded-full"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            background: `radial-gradient(circle, #FFFFFF 0%, ${color} 55%, transparent 100%)`,
            boxShadow: `0 0 ${s.size * 2.4}px ${color}`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}
    </div>
  );

  const renderGoldBurst = (color: string) => (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
    >
      {isStarted &&
        BURST_RAYS.map((ray, idx) => (
          <motion.span
            key={idx}
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 0.95 }}
            animate={{ x: ray.x, y: ray.y, scale: ray.scale, opacity: 0 }}
            transition={{ duration: 1.35, delay: ray.delay, ease: SILK_EASE }}
            style={{ color }}
            className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 text-xs"
          >
            {idx % 2 === 0 ? '✦' : '✧'}
          </motion.span>
        ))}
    </div>
  );

  // =========================================================================
  // 1. CINEMA VELVET DOORS — Cổng Nhung Đỏ Hoàng Kim Tách Đôi Toàn Màn Hình
  // =========================================================================
  if (architecture === 'cinema-velvet-doors') {
    const doorSlide = isStarted ? 102 : p * 36;
    const doorSwing = isStarted ? 68 : p * 22;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{ perspective: 1400, touchAction: 'none' }}
        className="relative flex h-full w-full select-none items-center justify-center overflow-hidden bg-transparent"
      >
        {/* Warm golden interior glow revealed as doors part */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: isFinishing ? 0 : isStarted ? 0.92 : p * 0.45 }}
          transition={isDragging ? dragTrans : { duration: 1.1, ease: SILK_EASE }}
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(255, 240, 189, 0.85) 0%, rgba(212, 175, 55, 0.35) 38%, rgba(45, 7, 15, 0.1) 76%)',
          }}
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* LEFT VELVET DOOR */}
        <motion.div
          animate={{
            x: `-${doorSlide}%`,
            rotateY: doorSwing,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : openTrans}
          style={{
            transformOrigin: 'left center',
            background:
              'linear-gradient(155deg, #6E1322 0%, #4E0C18 48%, #2E050D 100%)',
            boxShadow: 'inset -18px 0 36px rgba(0,0,0,0.45)',
            willChange: 'transform, opacity',
          }}
          className="absolute inset-y-0 left-0 z-10 w-1/2 overflow-hidden"
        >
          {/* Damask subtle vertical weave */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(244,218,147,0.04) 0px, rgba(244,218,147,0.04) 1px, transparent 1px, transparent 22px)',
            }}
            className="pointer-events-none absolute inset-0"
          />
          {/* Inner gold molding frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-4 right-2 top-5 rounded-l-xl border border-r-0 border-[#E5C169]/35 sm:bottom-8 sm:left-8 sm:top-8"
          />
          {/* Corner crimson-gold botanical spray */}
          <img
            src="/images/covers/floral-crimson-gold.webp"
            alt=""
            aria-hidden="true"
            className="floral-wind-sway pointer-events-none absolute -left-8 -top-6 w-48 opacity-45 mix-blend-screen sm:w-64"
          />
          {/* Right seam gold rail */}
          <div
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(180deg, #8B6914 0%, #FFF0B3 30%, #D4AF37 62%, #8B6914 100%)',
            }}
            className="pointer-events-none absolute inset-y-0 right-0 w-[2px] opacity-85"
          />
        </motion.div>

        {/* RIGHT VELVET DOOR */}
        <motion.div
          animate={{
            x: `${doorSlide}%`,
            rotateY: -doorSwing,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : openTrans}
          style={{
            transformOrigin: 'right center',
            background:
              'linear-gradient(205deg, #6E1322 0%, #4E0C18 48%, #2E050D 100%)',
            boxShadow: 'inset 18px 0 36px rgba(0,0,0,0.45)',
            willChange: 'transform, opacity',
          }}
          className="absolute inset-y-0 right-0 z-10 w-1/2 overflow-hidden"
        >
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(244,218,147,0.04) 0px, rgba(244,218,147,0.04) 1px, transparent 1px, transparent 22px)',
            }}
            className="pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-2 right-4 top-5 rounded-r-xl border border-l-0 border-[#E5C169]/35 sm:bottom-8 sm:right-8 sm:top-8"
          />
          <img
            src="/images/covers/floral-crimson-gold.webp"
            alt=""
            aria-hidden="true"
            className="floral-wind-sway-alt pointer-events-none absolute -bottom-6 -right-8 w-48 rotate-180 opacity-45 mix-blend-screen sm:w-64"
          />
          {/* Left seam gold rail */}
          <div
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(180deg, #8B6914 0%, #FFF0B3 30%, #D4AF37 62%, #8B6914 100%)',
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-[2px] opacity-85"
          />
        </motion.div>

        {renderAmbientSparks('#F7DE98')}
        {renderGoldBurst('#FFE6A3')}

        {/* CENTER ROYAL MEDALLION + TYPOGRAPHY OVERLAY */}
        <motion.div
          animate={
            isStarted
              ? { scale: 1.14, opacity: 0, y: -12 }
              : isDragging
                ? { scale: 1 + p * 0.06, opacity: 1 - p * 0.55 }
                : { scale: 1, opacity: 1, y: 0 }
          }
          transition={isDragging ? dragTrans : { duration: 0.72, ease: SILK_EASE }}
          className="relative z-30 flex max-w-[340px] flex-col items-center px-6 text-center sm:max-w-[420px]"
        >
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#F4D990]/85 sm:text-[11px]">
            {isBirthday ? 'ROYAL CELEBRATION' : 'THIỆP MỜI LỄ THÀNH HÔN'}
          </p>

          <h1
            style={PLAYFAIR}
            className={`metallic-gold-text-light font-semibold leading-tight tracking-wide ${
              contained ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {isBirthday ? groomName : `${groomName} & ${brideName}`}
          </h1>

          <p
            style={LORA}
            className="mt-1.5 text-xs tracking-[0.14em] text-[#F9E7BE]/85 sm:text-sm"
          >
            {weddingDateDisplay}
          </p>

          {/* Sculpted 3D Metallic Gold Song Hỷ Lock Medallion */}
          <motion.button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Mở cổng nhung hoàng kim"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, #FFF4C8 0%, #DFB553 45%, #8D6517 100%)',
              boxShadow:
                '0 14px 36px rgba(0,0,0,0.55), 0 0 32px rgba(244,217,144,0.45), inset 0 2px 3px rgba(255,255,255,0.75)',
            }}
            className="luxury-shimmer-surface group relative my-6 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border-2 border-[#FFF0BF]/75 sm:my-7 sm:h-28 sm:w-28"
          >
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.24, 1.34], opacity: [0.55, 0.2, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute -inset-2 rounded-full border border-[#F5D680]"
            />
            <span
              style={{
                background:
                  'radial-gradient(circle at 35% 30%, #7C1426 0%, #4A0814 100%)',
              }}
              className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border border-[#F4D990]/75 text-[#FCE8B2] shadow-inner sm:h-[88px] sm:w-[88px]"
            >
              {isBirthday ? (
                <Cake className="h-7 w-7 text-[#F9E09E]" />
              ) : (
                <span className="font-serif text-3xl font-bold leading-none sm:text-4xl">囍</span>
              )}
              <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.22em] text-[#F4D990]/90">
                {initials}
              </span>
            </span>
          </motion.button>

          {cleanGuest && (
            <div className="mb-4 rounded-full border border-[#EBC974]/40 bg-[#2E060E]/75 px-4 py-1.5 backdrop-blur-sm">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#F4D990]/80">
                Trân trọng kính mời:{' '}
              </span>
              <span style={LORA} className="text-xs font-semibold text-[#FFF4D6] sm:text-sm">
                {cleanGuest}
              </span>
            </div>
          )}

          {renderPinField(true)}

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            className="metallic-gold-btn luxury-shimmer-surface inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-2.5 text-xs font-bold uppercase tracking-[0.2em] sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mở Cổng Hỷ</span>
          </button>

          <p className="mt-2.5 text-[10px] tracking-[0.14em] text-[#F5D88F]/70">
            Chạm dấu ấn vàng hoặc vuốt sang hai bên
          </p>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 2. CINEMA BOTANICAL IRIS — Vòm Kính Lục Bảo Mở Hào Quang
  // =========================================================================
  if (architecture === 'cinema-botanical-iris') {
    const shutterOffset = isStarted ? 108 : p * 42;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{ touchAction: 'none' }}
        className="relative flex h-full w-full select-none items-center justify-center overflow-hidden bg-transparent"
      >
        {/* Expanding Emerald-Gold Iris Backdrop */}
        <motion.div
          animate={
            isStarted
              ? { scale: 1.38, opacity: isFinishing ? 0 : 0.12 }
              : { scale: 1 + p * 0.08, opacity: 1 - p * 0.2 }
          }
          transition={isDragging ? dragTrans : openTrans}
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #0E513F 0%, #062D22 52%, #021711 100%)',
            willChange: 'transform, opacity',
          }}
          className="absolute inset-0 z-0"
        />

        {/* Left & Right Conservatory Glass Shutters */}
        <motion.div
          aria-hidden="true"
          animate={{ x: `-${shutterOffset}%`, opacity: isFinishing ? 0 : 0.92 }}
          transition={isDragging ? dragTrans : openTrans}
          style={{
            background:
              'linear-gradient(135deg, rgba(6,44,33,0.92) 0%, rgba(3,25,19,0.96) 100%)',
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 border-r border-[#DFC07D]/30"
        >
          <img
            src="/images/covers/floral-sage-garden.webp"
            alt=""
            className="floral-wind-sway absolute -left-10 -top-8 w-52 opacity-40 sm:w-72"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          animate={{ x: `${shutterOffset}%`, opacity: isFinishing ? 0 : 0.92 }}
          transition={isDragging ? dragTrans : openTrans}
          style={{
            background:
              'linear-gradient(225deg, rgba(6,44,33,0.92) 0%, rgba(3,25,19,0.96) 100%)',
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-1/2 border-l border-[#DFC07D]/30"
        >
          <img
            src="/images/covers/floral-sage-garden.webp"
            alt=""
            className="floral-wind-sway-alt absolute -bottom-8 -right-10 w-52 rotate-180 opacity-40 sm:w-72"
          />
        </motion.div>

        {/* Expanding Golden Halo Portal Ring on Open */}
        {isStarted && (
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.7, opacity: 0.95 }}
            animate={{ scale: 3.4, opacity: 0 }}
            transition={{ duration: 1.5, ease: SILK_EASE }}
            style={{
              border: '2px solid #F5D993',
              boxShadow: '0 0 60px rgba(245,217,147,0.65), inset 0 0 40px rgba(245,217,147,0.35)',
            }}
            className="pointer-events-none absolute z-20 h-60 w-60 rounded-full"
          />
        )}

        {renderAmbientSparks('#E8CF8E')}
        {renderGoldBurst('#F4DE9A')}

        {/* CENTER CONSERVATORY ARCH CARD */}
        <motion.div
          animate={
            isStarted
              ? { scale: 1.22, opacity: 0 }
              : isDragging
                ? { scale: 1 + p * 0.08, opacity: 1 - p * 0.45 }
                : { scale: 1, opacity: 1 }
          }
          transition={isDragging ? dragTrans : { duration: 1.05, ease: SILK_EASE }}
          className="relative z-30 flex w-full max-w-[310px] flex-col items-center px-4 text-center sm:max-w-[360px]"
        >
          {/* Arched Portrait Frame with Layered Botanical Sprays */}
          <div className="relative mb-4 overflow-visible">
            <img
              src="/images/covers/floral-sage-garden.webp"
              alt=""
              aria-hidden="true"
              className="floral-wind-sway pointer-events-none absolute -left-8 -top-6 z-20 w-24 opacity-85 sm:w-28"
            />
            <img
              src="/images/covers/floral-sage-garden.webp"
              alt=""
              aria-hidden="true"
              className="floral-wind-sway-alt pointer-events-none absolute -bottom-5 -right-8 z-20 w-24 rotate-180 opacity-85 sm:w-28"
            />
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              className="metallic-bronze-frame colored-shadow-emerald luxury-shimmer-surface relative cursor-pointer overflow-hidden rounded-t-full rounded-b-[24px] p-[3px]"
            >
              <div
                className={`relative overflow-hidden rounded-t-full rounded-b-[21px] bg-[#062C21] ${
                  contained ? 'h-[195px] w-[150px]' : 'h-[230px] w-[176px] sm:h-[260px] sm:w-[196px]'
                }`}
              >
                {coverPhoto ? (
                  <img
                    src={coverPhoto}
                    alt={groomName}
                    className="wedding-photo-vivid h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#F3D892]">
                    <Heart className="h-10 w-10" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 58%, rgba(4,34,25,0.72) 100%)',
                  }}
                  className="pointer-events-none absolute inset-0"
                />
                <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full border border-[#F2D68B]/50 bg-[#05291E]/75 px-3 py-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#F5DD9E]">
                  {shortDate}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D7BE82]/85">
            {isBirthday ? 'EMERALD ATELIER' : 'TRÂN TRỌNG KÍNH MỜI'}
          </p>

          <h1
            style={PLAYFAIR}
            className={`metallic-gold-text-light mt-1 font-semibold leading-tight ${
              contained ? 'text-2xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {isBirthday ? groomName : `${groomName} & ${brideName}`}
          </h1>

          {cleanGuest && (
            <div className="mt-2.5 rounded-full border border-[#E2C275]/35 bg-[#04231A]/80 px-4 py-1">
              <span style={LORA} className="text-xs font-semibold text-[#FAF0D4] sm:text-sm">
                {cleanGuest}
              </span>
            </div>
          )}

          <p style={LORA} className="mt-1.5 text-xs text-[#DFCFA8]/80">
            {weddingDateDisplay}
          </p>

          <div className="mt-4 w-full">
            {renderPinField(true)}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              className="metallic-gold-btn luxury-shimmer-surface inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-2.5 text-xs font-bold uppercase tracking-[0.2em] sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Mở Vòm Ngọc</span>
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 3. CINEMA SILK RIBBON UNVEIL — Dải Lụa Hồng Đào Rút Nơ Vén Màn
  // =========================================================================
  if (architecture === 'cinema-silk-ribbon-unveil') {
    const sheetSlide = isStarted ? 108 : p * 38;
    const ribbonSlide = isStarted ? 115 : p * 48;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{ touchAction: 'none' }}
        className="relative flex h-full w-full select-none items-center justify-center overflow-hidden bg-transparent"
      >
        {/* TOP SILK VELLUM PANEL */}
        <motion.div
          animate={{ y: `-${sheetSlide}%`, opacity: isFinishing ? 0 : 1 }}
          transition={isDragging ? dragTrans : openTrans}
          style={{
            background:
              'linear-gradient(180deg, #FBF0EA 0%, #F7DFD5 78%, #F1CFC1 100%)',
            boxShadow: '0 12px 30px rgba(138, 63, 74, 0.14)',
            willChange: 'transform, opacity',
          }}
          className="absolute inset-x-0 top-0 z-10 h-1/2 overflow-hidden border-b border-[#D7968B]/35"
        >
          <img
            src="/images/covers/floral-blush-peony.webp"
            alt=""
            aria-hidden="true"
            className="floral-wind-sway pointer-events-none absolute -left-8 -top-6 w-48 opacity-65 sm:w-64"
          />
          <img
            src="/images/covers/floral-blush-peony.webp"
            alt=""
            aria-hidden="true"
            className="floral-wind-sway-alt pointer-events-none absolute -right-8 -top-6 w-44 -scale-x-100 opacity-55 sm:w-60"
          />
        </motion.div>

        {/* BOTTOM SILK VELLUM PANEL */}
        <motion.div
          animate={{ y: `${sheetSlide}%`, opacity: isFinishing ? 0 : 1 }}
          transition={isDragging ? dragTrans : openTrans}
          style={{
            background:
              'linear-gradient(0deg, #FBF0EA 0%, #F7DFD5 78%, #F1CFC1 100%)',
            boxShadow: '0 -12px 30px rgba(138, 63, 74, 0.14)',
            willChange: 'transform, opacity',
          }}
          className="absolute inset-x-0 bottom-0 z-10 h-1/2 overflow-hidden border-t border-[#D7968B]/35"
        >
          <img
            src="/images/covers/floral-blush-peony.webp"
            alt=""
            aria-hidden="true"
            className="floral-wind-sway-alt pointer-events-none absolute -bottom-8 -right-8 w-48 rotate-180 opacity-65 sm:w-64"
          />
        </motion.div>

        {/* VERTICAL SATIN ROSE-GOLD RIBBON */}
        <motion.div
          aria-hidden="true"
          animate={{ scaleY: isStarted ? 0 : 1 - p * 0.4, opacity: isStarted ? 0 : 0.92 }}
          transition={isDragging ? dragTrans : { duration: 0.7, ease: SILK_EASE }}
          style={{
            background:
              'linear-gradient(90deg, #A95C61 0%, #E7A9A1 35%, #FCE2DC 52%, #D48C86 76%, #9E5258 100%)',
            boxShadow: '0 0 18px rgba(158, 82, 88, 0.25)',
          }}
          className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-7 -translate-x-1/2 sm:w-9"
        />

        {/* HORIZONTAL SATIN ROSE-GOLD RIBBON (LEFT & RIGHT HALF SLIDE OUT) */}
        <motion.div
          aria-hidden="true"
          animate={{ x: `-${ribbonSlide}%`, opacity: isStarted ? 0 : 0.94 }}
          transition={isDragging ? dragTrans : { duration: 0.85, ease: SILK_EASE }}
          style={{
            background:
              'linear-gradient(180deg, #A95C61 0%, #E7A9A1 34%, #FCE2DC 52%, #D48C86 76%, #9E5258 100%)',
            boxShadow: '0 4px 16px rgba(158, 82, 88, 0.22)',
          }}
          className="pointer-events-none absolute left-0 top-1/2 z-20 h-7 w-1/2 -translate-y-1/2 sm:h-9"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: `${ribbonSlide}%`, opacity: isStarted ? 0 : 0.94 }}
          transition={isDragging ? dragTrans : { duration: 0.85, ease: SILK_EASE }}
          style={{
            background:
              'linear-gradient(180deg, #A95C61 0%, #E7A9A1 34%, #FCE2DC 52%, #D48C86 76%, #9E5258 100%)',
            boxShadow: '0 4px 16px rgba(158, 82, 88, 0.22)',
          }}
          className="pointer-events-none absolute right-0 top-1/2 z-20 h-7 w-1/2 -translate-y-1/2 sm:h-9"
        />

        {renderAmbientSparks('#E8A69E')}
        {renderGoldBurst('#E5989B')}

        {/* CENTER COUTURE RIBBON TAG CARD */}
        <motion.div
          animate={
            isStarted
              ? { y: -42, scale: 0.92, opacity: 0 }
              : isDragging
                ? { y: -(p * 26), scale: 1 + p * 0.04, opacity: 1 - p * 0.4 }
                : { y: 0, scale: 1, opacity: 1 }
          }
          transition={isDragging ? dragTrans : { duration: 0.78, ease: SILK_EASE }}
          className="colored-shadow-peach luxury-shimmer-surface relative z-30 mx-4 w-full max-w-[300px] rounded-[28px] border border-[#E5B0A6]/65 bg-white/95 px-6 py-7 text-center backdrop-blur-md sm:max-w-[350px] sm:px-8 sm:py-8"
        >
          {/* Decorative Ribbon Bow Emblem at Top */}
          <div
            aria-hidden="true"
            className="mx-auto -mt-11 mb-3 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#F3C5BD] via-[#D88B85] to-[#A65359] text-white shadow-[0_8px_20px_rgba(166,83,89,0.35)]"
          >
            {isBirthday ? (
              <Cake className="h-5 w-5" />
            ) : (
              <Heart className="h-5 w-5 fill-current" />
            )}
          </div>

          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#B36A67]">
            {isBirthday ? 'COUTURE INVITATION' : 'TRÂN TRỌNG KÍNH MỜI'}
          </p>

          <h1
            style={PLAYFAIR}
            className={`metallic-rosegold-text mt-1.5 font-semibold leading-tight ${
              contained ? 'text-2xl' : 'text-3xl sm:text-[34px]'
            }`}
          >
            {isBirthday ? groomName : `${groomName} & ${brideName}`}
          </h1>

          <div className="my-2.5 flex items-center justify-center gap-2.5">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#D7958C]" />
            <span className="text-xs text-[#C77D76]">❦</span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#D7958C]" />
          </div>

          <p style={LORA} className="text-xs text-[#8D5956] sm:text-sm">
            {weddingDateDisplay}
          </p>

          {cleanGuest && (
            <div className="mt-3 inline-block rounded-full border border-[#E8B8AE]/60 bg-[#FFF5F2] px-4 py-1">
              <span style={LORA} className="text-xs font-semibold text-[#91474A] sm:text-sm">
                {cleanGuest}
              </span>
            </div>
          )}

          <div className="mt-5">
            {renderPinField(false)}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              style={{
                background:
                  'linear-gradient(135deg, #B55B60 0%, #DA8B82 52%, #A44D54 100%)',
                boxShadow: '0 10px 24px rgba(164, 77, 84, 0.34)',
              }}
              className="luxury-shimmer-surface inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:brightness-105 sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Tháo Dải Lụa</span>
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 4. CINEMA WAX FOLIO LETTER — Phong Thư Giấy Mỹ Thuật Nắp Tam Giác Full-Screen
  // =========================================================================
  if (architecture === 'cinema-wax-folio-letter') {
    const flapRotateX = isStarted ? 172 : p * 95;
    const pocketDrop = isStarted ? 106 : p * 26;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{ perspective: 1500, touchAction: 'none' }}
        className="relative flex h-full w-full select-none flex-col items-center justify-end overflow-hidden bg-transparent"
      >
        {/* Inner Bright Cream Letter Rising Gently Upon Open */}
        <motion.div
          aria-hidden="true"
          animate={{
            y: isStarted ? '0%' : '18%',
            scale: isStarted ? 1.02 : 0.94,
            opacity: isFinishing ? 0 : isStarted ? 1 : p * 0.65,
          }}
          transition={isDragging ? dragTrans : { duration: 1.25, ease: SILK_EASE }}
          style={{
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF6EE 100%)',
          }}
          className="pointer-events-none absolute inset-4 z-0 rounded-2xl border border-[#DFC99B]/45 shadow-2xl"
        />

        {/* MAIN FULL-BLEED COTTON PAPER POCKET BODY */}
        <motion.div
          animate={{
            y: `${pocketDrop}%`,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : { duration: 1.45, delay: isStarted ? 0.25 : 0, ease: SILK_EASE }}
          style={{
            background:
              'linear-gradient(180deg, #FBF8F1 0%, #F3ECE0 58%, #EAE0CE 100%)',
            willChange: 'transform, opacity',
          }}
          className="absolute inset-0 z-10 overflow-hidden"
        >
          {/* Subtle paper diagonal crease lines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
          >
            <line x1="0" y1="100" x2="50" y2="48" stroke="#C8B089" strokeWidth="0.25" />
            <line x1="100" y1="100" x2="50" y2="48" stroke="#C8B089" strokeWidth="0.25" />
          </svg>
        </motion.div>

        {/* TOP HINGED TRIANGULAR ENVELOPE FLAP */}
        <motion.div
          animate={{
            rotateX: flapRotateX,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : { duration: 1.15, ease: SILK_EASE }}
          style={{
            transformOrigin: 'top center',
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[48%] w-full drop-shadow-[0_14px_24px_rgba(73,60,48,0.16)]"
        >
          <div
            style={{
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              background:
                'linear-gradient(180deg, #FFFDF9 0%, #F7F1E5 62%, #EFE5D3 100%)',
            }}
            className="h-full w-full"
          >
            {/* Delicate V-edge double hairline */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="h-full w-full opacity-65"
            >
              <polyline
                points="3,0 50,94 97,0"
                fill="none"
                stroke="#C6A35B"
                strokeWidth="0.45"
              />
            </svg>
          </div>
        </motion.div>

        {/* BOTANICAL SPRIG TUCKED UNDER THE WAX SEAL */}
        <motion.img
          src="/images/covers/floral-sage-garden.webp"
          alt=""
          aria-hidden="true"
          animate={
            isStarted
              ? { y: -32, rotate: -14, opacity: 0 }
              : { y: 0, rotate: -8, opacity: 0.78 }
          }
          transition={{ duration: 0.85, ease: SILK_EASE }}
          className="floral-wind-sway pointer-events-none absolute left-1/2 top-[43%] z-25 w-44 -translate-x-1/2 -translate-y-1/2 sm:w-56"
        />

        {/* SCULPTED 3D ANTIQUE GOLD WAX SEAL AT FLAP APEX */}
        <motion.button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onDirectOpen();
          }}
          animate={
            isStarted
              ? { scale: 1.32, y: -26, rotate: 18, opacity: 0 }
              : isDragging
                ? { scale: 1 + p * 0.14, y: -(p * 18), opacity: 1 - p * 0.3 }
                : { scale: [1, 1.045, 1], opacity: 1 }
          }
          transition={
            isDragging
              ? dragTrans
              : isStarted
                ? { duration: 0.55, ease: SILK_EASE }
                : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
          }
          aria-label="Bẻ dấu sáp mở phong thư"
          style={{
            background:
              'radial-gradient(circle at 30% 28%, #FAF0CE 0%, #CFA653 48%, #85611C 100%)',
            boxShadow:
              '0 12px 28px rgba(73,60,48,0.32), 0 0 24px rgba(198,163,91,0.45), inset 0 2px 4px rgba(255,255,255,0.68)',
          }}
          className="luxury-shimmer-surface absolute left-1/2 top-[46%] z-30 flex h-[78px] w-[78px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#FFF2CA]/80 sm:h-[88px] sm:w-[88px]"
        >
          <span
            style={{
              background:
                'radial-gradient(circle at 35% 30%, #DFBC6A 0%, #A97E2E 75%, #755315 100%)',
            }}
            className="flex h-[60px] w-[60px] flex-col items-center justify-center rounded-full border border-[#FFF4D1]/55 text-[#FFF9E8] shadow-inner sm:h-[68px] sm:w-[68px]"
          >
            <span style={PLAYFAIR} className="text-sm font-bold tracking-wider sm:text-base">
              {initials}
            </span>
          </span>
        </motion.button>

        {renderGoldBurst('#C6A35B')}

        {/* BOTTOM LETTER CONTENT ON CLEAN COTTON PAPER */}
        <motion.div
          animate={
            isStarted
              ? { y: 40, opacity: 0 }
              : isDragging
                ? { y: p * 20, opacity: 1 - p * 0.45 }
                : { y: 0, opacity: 1 }
          }
          transition={isDragging ? dragTrans : { duration: 0.72, ease: SILK_EASE }}
          className="relative z-30 mb-8 flex w-full max-w-[340px] flex-col items-center px-6 text-center sm:mb-12 sm:max-w-[420px]"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8D7650]">
            {isBirthday ? 'INVITATION LETTER' : 'TRÂN TRỌNG KÍNH MỜI'}
          </p>

          <h1
            style={PLAYFAIR}
            className={`metallic-gold-text mt-1.5 font-semibold leading-tight ${
              contained ? 'text-2xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {isBirthday ? groomName : `${groomName} & ${brideName}`}
          </h1>

          <p style={LORA} className="mt-1 text-xs text-[#6B5A47] sm:text-sm">
            {weddingDateDisplay}
          </p>

          {cleanGuest && (
            <div className="mt-2.5 rounded-full border border-[#C6A35B]/40 bg-white/80 px-4 py-1 shadow-xs">
              <span style={LORA} className="text-xs font-semibold text-[#493C30] sm:text-sm">
                {cleanGuest}
              </span>
            </div>
          )}

          <div className="mt-4 w-full">
            {renderPinField(false)}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              className="metallic-gold-btn luxury-shimmer-surface inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-2.5 text-xs font-bold uppercase tracking-[0.18em] sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Mở Phong Thư</span>
            </button>
          </div>

          <p className="mt-2 text-[10px] tracking-[0.12em] text-[#8D7650]/80">
            Chạm con dấu sáp hoặc vuốt lên để mở thư
          </p>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 5. CINEMA PAPER ENVELOPE — Phong Bì Giấy Mộc Dấu Sáp Đỏ (Phong Cách Đơn Giản)
  // =========================================================================
  if (architecture === 'cinema-paper-envelope') {
    const shortGroom = groomName.trim().split(/\s+/).slice(-1)[0] || groomName;
    const shortBride = brideName.trim().split(/\s+/).slice(-1)[0] || brideName;
    const coupleLine = isBirthday ? groomName : `${shortGroom} & ${shortBride}`;
    const dottedDate = shortDate.replace(/\./g, ' · ');
    const sealText = initials.replace(/\s+/g, '');
    const flapRotate = isStarted ? 180 : Math.min(180, p * 180);
    const cardShift = isStarted ? -145 : -(p * 115);
    const sealScale = isStarted ? 0.55 : 1 - p * 0.4;
    const sealAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.4);

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#D3C9B7',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#2A2A24',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-8"
      >
        {/* Subtle Kraft Paper Grain Overlay */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          style={{ mixBlendMode: 'multiply' }}
        >
          <defs>
            <filter id="pdg-env-grain" x="0" y="0" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves={2}
                seed={4}
              />
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0.42  0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0.5 0"
              />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter="url(#pdg-env-grain)" />
        </svg>

        {/* Finishing Fade Veil */}
        {isFinishing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.05, ease: SILK_EASE }}
            style={{ backgroundColor: '#D3C9B7' }}
            className="pointer-events-none absolute inset-0 z-40"
          />
        )}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1.04 }
              : { opacity: 1, scale: 1 }
          }
          transition={{ duration: 1.0, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-6"
        >
          <p
            style={{
              margin: 0,
              fontSize: '12px',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: '#4A4636',
              fontWeight: 600,
            }}
          >
            Bạn có một lời mời
          </p>

          {/* 3D Paper Envelope Assembly */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              position: 'relative',
              width: contained ? '296px' : '340px',
              maxWidth: '100%',
              height: contained ? '202px' : '232px',
              marginTop: contained ? '72px' : '108px',
              perspective: '1000px',
              cursor: 'pointer',
            }}
          >
            {/* Envelope Back */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(135deg, #EFE6D3, #DCCFB6)',
                boxShadow: '0 14px 30px -10px rgba(40,30,20,0.5)',
              }}
            />

            {/* Inner Cream Invitation Card Rising Out */}
            <motion.div
              animate={{ y: cardShift }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.55, delay: isStarted ? 0.85 : 0, ease: SILK_EASE }
              }
              style={{
                position: 'absolute',
                zIndex: 2,
                left: '16px',
                right: '16px',
                top: '12px',
                height: contained ? '182px' : '210px',
                background: '#FBF8F1',
                boxShadow: '0 2px 8px rgba(40,30,20,0.25)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-start',
                paddingTop: '22px',
                textAlign: 'center',
                willChange: 'transform',
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: '10px',
                  letterSpacing: '0.3em',
                  textTransform: 'uppercase',
                  color: '#7A5C1E',
                  fontWeight: 600,
                }}
              >
                {isBirthday ? 'Thiệp mời sinh nhật' : 'Thiệp mời cưới'}
              </p>
              <p
                style={{
                  margin: '6px 0 0',
                  fontFamily: "'Great Vibes', cursive",
                  fontSize: contained ? '30px' : '36px',
                  lineHeight: 1.25,
                  padding: '0 8px',
                  background:
                    'linear-gradient(120deg,#7A5C1E 0%,#C9A24E 28%,#F0DCA0 48%,#B08A38 68%,#7A5C1E 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                {coupleLine}
              </p>
              <p
                style={{
                  margin: '2px 0 0',
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: '18px',
                  letterSpacing: '0.1em',
                  color: '#2A2A24',
                }}
              >
                {dottedDate}
              </p>
            </motion.div>

            {/* Envelope Front Folded Triangles */}
            <svg
              width="340"
              height="232"
              viewBox="0 0 340 232"
              aria-hidden="true"
              style={{
                position: 'absolute',
                zIndex: 3,
                left: 0,
                top: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
            >
              <polygon points="0,0 172,128 0,232" fill="#E2D5BC" />
              <polygon points="340,0 168,128 340,232" fill="#E2D5BC" />
              <polygon points="0,232 170,98 340,232" fill="#EADFC9" />
              <polyline points="0,0 172,128 0,232" fill="none" stroke="#C9B992" strokeWidth="1" />
              <polyline points="340,0 168,128 340,232" fill="none" stroke="#C9B992" strokeWidth="1" />
              <polyline points="0,232 170,98 340,232" fill="none" stroke="#C9B992" strokeWidth="1" />
            </svg>

            <p
              style={{
                position: 'absolute',
                zIndex: 3,
                left: 0,
                right: 0,
                bottom: '18px',
                margin: 0,
                padding: '0 16px',
                textAlign: 'center',
                fontFamily: "'Great Vibes', cursive",
                fontSize: contained ? '21px' : '24px',
                lineHeight: 1.2,
                color: '#4A3B22',
                pointerEvents: 'none',
              }}
            >
              {cleanGuest ? `Kính gửi ${cleanGuest}` : 'Kính gửi quý khách'}
            </p>

            {/* Top Triangular Flap */}
            <motion.div
              animate={{ rotateX: flapRotate }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.3, delay: isStarted ? 0.22 : 0, ease: SILK_EASE }
              }
              style={{
                position: 'absolute',
                zIndex: isStarted || p > 0.45 ? 1 : 4,
                left: 0,
                right: 0,
                top: 0,
                height: '58.6%',
                transformOrigin: '50% 0%',
                filter: 'drop-shadow(0 4px 4px rgba(40,30,20,0.25))',
                pointerEvents: 'none',
                willChange: 'transform',
              }}
            >
              <svg
                width="340"
                height="136"
                viewBox="0 0 340 136"
                aria-hidden="true"
                style={{ display: 'block', width: '100%', height: '100%' }}
              >
                <polygon points="0,0 340,0 170,132" fill="#EFE6D3" stroke="#C9B992" />
              </svg>
            </motion.div>

            {/* Crimson Wax Seal */}
            <motion.div
              animate={{ opacity: sealAlpha, scale: sealScale }}
              transition={isDragging ? dragTrans : { duration: 0.85, ease: SILK_EASE }}
              style={{
                position: 'absolute',
                zIndex: 6,
                left: '50%',
                top: '44.8%',
                width: contained ? '54px' : '62px',
                height: contained ? '54px' : '62px',
                marginLeft: contained ? '-27px' : '-31px',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 38% 32%, #B8434F, #7E1F2B 60%, #561019)',
                boxShadow:
                  '0 3px 6px rgba(0,0,0,0.4), inset 0 0 0 3px rgba(255,255,255,0.08), inset 0 -3px 6px rgba(0,0,0,0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
                fontWeight: 600,
                fontSize: contained ? '19px' : '22px',
                color: '#F2C9CC',
                willChange: 'transform, opacity',
              }}
            >
              {sealText}
            </motion.div>
          </div>

          {/* Optional PIN + Sharp Forest-Green CTA Button */}
          <div className="flex w-full flex-col items-center">
            {renderPinField(false)}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              style={{
                minHeight: '52px',
                padding: '0 32px',
                marginTop: '8px',
                border: '1px solid #26402F',
                background: '#26402F',
                color: '#FBF8F1',
                fontFamily: 'inherit',
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                boxShadow: '0 10px 22px -10px rgba(20,30,22,0.55)',
              }}
              className="transition hover:brightness-110 active:scale-[0.98]"
            >
              Mở thiệp
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 6. CINEMA EDITORIAL MAGAZINE — Bìa Tạp Chí Ảnh Cưới Điện Ảnh Toàn Màn Hình
  // =========================================================================
  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      style={{ touchAction: 'none' }}
      className="relative flex h-full w-full select-none flex-col justify-between overflow-hidden bg-transparent"
    >
      {/* FULL-BLEED WEDDING PORTRAIT WITH SLOW KEN BURNS ZOOM */}
      <motion.div
        animate={
          isStarted
            ? { scale: 1.15, opacity: isFinishing ? 0 : 0.14 }
            : isDragging
              ? { scale: 1.03 + p * 0.08, opacity: 1 - p * 0.35 }
              : { scale: [1.02, 1.08, 1.02], opacity: 1 }
        }
        transition={
          isDragging
            ? dragTrans
            : isStarted
              ? openTrans
              : { duration: 16, repeat: Infinity, ease: 'easeInOut' }
        }
        style={{ willChange: 'transform, opacity' }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        {coverPhoto ? (
          <img
            src={coverPhoto}
            alt={groomName}
            className="wedding-photo-vivid h-full w-full object-cover object-top"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-[#3A2E24] via-[#271F18] to-[#17110C]" />
        )}
        {/* Editorial Champagne-Charcoal Cinema Vignette */}
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(24,18,13,0.44) 0%, rgba(24,18,13,0.12) 34%, rgba(24,18,13,0.34) 64%, rgba(20,14,10,0.86) 100%)',
          }}
          className="absolute inset-0"
        />
      </motion.div>

      {/* Subtle Warm Champagne Veil Blooming on Open */}
      {isStarted && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: isFinishing ? 0 : 0.72 }}
          transition={{ duration: 0.9, ease: SILK_EASE }}
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(255,250,240,0.92) 0%, rgba(244,229,198,0.6) 65%, rgba(244,229,198,0.2) 100%)',
          }}
          className="pointer-events-none absolute inset-0 z-10"
        />
      )}

      {/* Editorial Hairline Champagne Frame */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: isStarted ? 0 : 0.65 }}
        transition={{ duration: 0.6 }}
        className="pointer-events-none absolute inset-3.5 z-10 rounded-xl border border-[#F5E2B8]/40 sm:inset-6"
      />

      {renderAmbientSparks('#FBE7B5')}

      {/* TOP MAGAZINE MASTHEAD */}
      <motion.div
        animate={
          isStarted
            ? { y: -32, opacity: 0 }
            : isDragging
              ? { y: -(p * 18), opacity: 1 - p * 0.45 }
              : { y: 0, opacity: 1 }
        }
        transition={isDragging ? dragTrans : { duration: 0.7, ease: SILK_EASE }}
        className="relative z-20 flex flex-col items-center px-6 pt-8 text-center sm:pt-11"
      >
        <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#FAF0D7]/90">
          <span>{isBirthday ? 'SPECIAL EDITION' : 'THE WEDDING ISSUE'}</span>
          <span className="h-1 w-1 rounded-full bg-[#E9C97C]" />
          <span>{shortDate}</span>
        </div>

        {cleanGuest && (
          <div className="mt-3 rounded-full border border-white/25 bg-black/30 px-4 py-1 backdrop-blur-md">
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#F5DC9B]/90">
              Trân trọng kính mời:{' '}
            </span>
            <span style={LORA} className="text-xs font-semibold text-white sm:text-sm">
              {cleanGuest}
            </span>
          </div>
        )}
      </motion.div>

      {/* BOTTOM EDITORIAL TYPOGRAPHY & FROSTED GLASS CTA */}
      <motion.div
        animate={
          isStarted
            ? { y: 44, opacity: 0 }
            : isDragging
              ? { y: -(p * 24), opacity: 1 - p * 0.4 }
              : { y: 0, opacity: 1 }
        }
        transition={isDragging ? dragTrans : { duration: 0.78, ease: SILK_EASE }}
        className="relative z-20 flex flex-col items-center px-6 pb-8 text-center sm:pb-12"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#F5DDA0]/90">
          {isBirthday ? 'CELEBRATE WITH US' : 'SAVE THE DATE'}
        </p>

        <h1
          style={PLAYFAIR}
          className={`metallic-gold-text-light mt-1.5 font-semibold leading-[1.12] tracking-wide drop-shadow-[0_4px_18px_rgba(0,0,0,0.5)] ${
            contained ? 'text-3xl' : 'text-4xl sm:text-5xl'
          }`}
        >
          {isBirthday ? groomName : `${groomName} & ${brideName}`}
        </h1>

        <p style={LORA} className="mt-2 text-xs tracking-[0.12em] text-white/85 sm:text-sm">
          {weddingDateDisplay}
        </p>

        <div className="mt-5 w-full max-w-[280px]">
          {renderPinField(true)}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            className="luxury-shimmer-surface inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#F5DCA0]/65 bg-white/18 px-7 py-3 text-xs font-bold uppercase tracking-[0.22em] text-white shadow-[0_14px_34px_rgba(0,0,0,0.35)] backdrop-blur-md transition hover:bg-white/26 sm:text-sm"
          >
            <span>Bước Vào Thiệp Cưới</span>
            <ArrowUpRight className="h-4 w-4 text-[#F7DF9E]" />
          </button>
        </div>

        <motion.div
          animate={{ y: [0, -4, 0], opacity: [0.55, 0.95, 0.55] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-3 flex items-center gap-1 text-[10px] tracking-[0.14em] text-white/70"
        >
          <ChevronUp className="h-3.5 w-3.5" />
          <span>Chạm nút hoặc vuốt nhẹ lên trên</span>
        </motion.div>
      </motion.div>
    </div>
  );
};
