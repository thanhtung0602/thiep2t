import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QrCode, Sparkles } from 'lucide-react';
import { TemplateCoverLayout } from '../types/wedding';
import {
  GIFT_PALETTES,
  GiftEmblemId,
  GiftMotifId,
  GiftPaletteTokens,
  resolveTemplateGiftSignature,
} from '../utils/templateGiftSignatures';

interface LuckyEnvelope3DCardProps {
  coupleTitle: string;
  coverLayout?: TemplateCoverLayout;
  isBirthday?: boolean;
  isMobileFrame?: boolean;
  accentColor?: string;
  onOpened: () => void;
}

type PacketPhase = 'sealed' | 'unsealing' | 'opening' | 'revealed';

const BURST_PARTICLES = [
  { id: 0, x: -94, y: -80, rotate: -48, scale: 1.05, kind: 'coin' as const, delay: 0.02 },
  { id: 1, x: 96, y: -76, rotate: 52, scale: 1.0, kind: 'coin' as const, delay: 0.05 },
  { id: 2, x: -64, y: -120, rotate: -26, scale: 0.92, kind: 'spark' as const, delay: 0.04 },
  { id: 3, x: 68, y: -118, rotate: 30, scale: 0.92, kind: 'spark' as const, delay: 0.07 },
  { id: 4, x: 0, y: -136, rotate: 0, scale: 1.12, kind: 'coin' as const, delay: 0.01 },
  { id: 5, x: -110, y: -20, rotate: -65, scale: 0.85, kind: 'petal' as const, delay: 0.06 },
  { id: 6, x: 112, y: -22, rotate: 64, scale: 0.85, kind: 'petal' as const, delay: 0.08 },
  { id: 7, x: -36, y: -98, rotate: -18, scale: 0.84, kind: 'petal' as const, delay: 0.03 },
  { id: 8, x: 38, y: -96, rotate: 22, scale: 0.84, kind: 'petal' as const, delay: 0.05 },
  { id: 9, x: -84, y: 24, rotate: -40, scale: 0.78, kind: 'spark' as const, delay: 0.09 },
  { id: 10, x: 86, y: 20, rotate: 44, scale: 0.78, kind: 'spark' as const, delay: 0.1 },
  { id: 11, x: -16, y: -126, rotate: -12, scale: 0.76, kind: 'spark' as const, delay: 0.06 },
];

function getEmblemGlyph(emblem: GiftEmblemId, isBirthday: boolean): string {
  if (isBirthday && emblem === 'song-hy') return '福';
  switch (emblem) {
    case 'song-hy':
      return '囍';
    case 'heart':
      return '♥';
    case 'crown':
      return '♛';
    case 'star':
      return '✦';
    case 'fortune':
      return '福';
  }
}

/** 100% Original Geometric & Floral Vector Line-Art Motifs (Zero third-party art!) */
const OriginalMotifOverlay: React.FC<{
  motif: GiftMotifId;
  stroke: string;
  className?: string;
}> = ({ motif, stroke, className = 'pointer-events-none absolute inset-0 h-full w-full opacity-55' }) => {
  switch (motif) {
    case 'lotus-crest':
      return (
        <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" className={className}>
          <rect x="10" y="10" width="200" height="240" rx="14" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <path d="M110 185 C96 170 96 148 110 134 C124 148 124 170 110 185 Z" stroke={stroke} strokeWidth="1.3" />
          <path d="M110 185 C82 178 72 158 84 142 C96 152 104 168 110 185 Z" stroke={stroke} strokeWidth="1.2" />
          <path d="M110 185 C138 178 148 158 136 142 C124 152 116 168 110 185 Z" stroke={stroke} strokeWidth="1.2" />
          <path d="M62 195 Q110 182 158 195" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case 'cloud-filigree':
      return (
        <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" className={className}>
          <rect x="10" y="10" width="200" height="240" rx="14" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.6" />
          <path d="M20 220 L20 240 L40 240 M200 220 L200 240 L180 240" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M52 222 C60 208 76 208 84 218 C92 204 128 204 136 218 C144 208 160 208 168 222"
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M72 232 C84 224 136 224 148 232"
            stroke={stroke}
            strokeWidth="1"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        </svg>
      );
    case 'art-deco-fan':
      return (
        <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" className={className}>
          <rect x="12" y="12" width="196" height="236" rx="10" stroke={stroke} strokeWidth="1.1" />
          <path d="M110 242 L110 176 M110 242 L76 184 M110 242 L144 184 M110 242 L48 202 M110 242 L172 202" stroke={stroke} strokeWidth="1" strokeOpacity="0.65" />
          <path d="M46 242 A64 64 0 0 1 174 242" stroke={stroke} strokeWidth="1.2" />
          <path d="M68 242 A42 42 0 0 1 152 242" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.7" />
        </svg>
      );
    case 'botanical-sprig':
      return (
        <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" className={className}>
          <rect x="11" y="11" width="198" height="238" rx="14" stroke={stroke} strokeWidth="1" strokeOpacity="0.55" />
          <path d="M40 232 Q110 205 180 232" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="78" cy="218" rx="9" ry="3.5" transform="rotate(-24 78 218)" stroke={stroke} strokeWidth="1.1" />
          <ellipse cx="142" cy="218" rx="9" ry="3.5" transform="rotate(24 142 218)" stroke={stroke} strokeWidth="1.1" />
          <circle cx="110" cy="216" r="3" fill={stroke} />
        </svg>
      );
    case 'celestial-stars':
      return (
        <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" className={className}>
          <circle cx="110" cy="140" r="76" stroke={stroke} strokeWidth="0.9" strokeDasharray="3 5" strokeOpacity="0.55" />
          <path d="M42 64 L45 71 L52 74 L45 77 L42 84 L39 77 L32 74 L39 71 Z" fill={stroke} fillOpacity="0.7" />
          <path d="M178 192 L180 198 L186 200 L180 202 L178 208 L176 202 L170 200 L176 198 Z" fill={stroke} fillOpacity="0.7" />
          <circle cx="176" cy="68" r="2.2" fill={stroke} />
          <circle cx="46" cy="204" r="2" fill={stroke} />
        </svg>
      );
    case 'geometric-frame':
    default:
      return (
        <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" className={className}>
          <rect x="10" y="10" width="200" height="240" rx="12" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.65" />
          <rect x="17" y="17" width="186" height="226" rx="8" stroke={stroke} strokeWidth="0.8" strokeOpacity="0.45" />
          <polygon points="110,214 118,222 110,230 102,222" stroke={stroke} strokeWidth="1.1" />
        </svg>
      );
  }
};

/** Gleaming Inner VietQR Blessing Card that rises smoothly out of every opened 3D vessel */
const EmergingVietQrCard: React.FC<{
  coupleTitle: string;
  isBirthday: boolean;
  isRising: boolean;
  compact?: boolean;
}> = ({ coupleTitle, isBirthday, isRising, compact = false }) => (
  <div
    style={{
      background: 'linear-gradient(160deg, #FFFDF7 0%, #FAF0D7 55%, #F2D897 100%)',
      boxShadow: isRising
        ? '0 22px 44px rgba(107, 8, 17, 0.36), 0 0 30px rgba(245, 196, 81, 0.7)'
        : '0 6px 16px rgba(0, 0, 0, 0.2)',
    }}
    className={`relative flex h-full w-full flex-col items-center justify-start overflow-hidden rounded-2xl border-2 border-[#D4A446] text-center text-[#7A121B] ${
      compact ? 'px-2.5 pt-2.5' : 'px-3 pt-3.5'
    }`}
  >
    <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-[#C59338]/40" />
    <span className="relative z-10 inline-flex items-center gap-1 rounded-full bg-[#9E141E]/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.18em] text-[#9E141E]">
      <Sparkles className="h-2.5 w-2.5 text-[#C58E2A]" />
      {isBirthday ? 'QUÀ SINH NHẬT' : 'LỘC HỶ SỰ'}
    </span>
    <p className="relative z-10 mt-1 max-w-full truncate font-serif text-xs font-bold text-[#6E0D15] sm:text-sm">
      {coupleTitle}
    </p>
    <div
      className={`relative z-10 mt-2 flex items-center justify-center rounded-xl border border-[#C59338]/55 bg-white/95 shadow-inner ${
        compact ? 'h-11 w-11' : 'h-14 w-14'
      }`}
    >
      <QrCode className={compact ? 'h-7 w-7 text-[#8E111B]' : 'h-9 w-9 text-[#8E111B]'} />
    </div>
    <p className="relative z-10 mt-1.5 text-[8.5px] font-semibold tracking-wider text-[#9A6E24]">
      VIETQR 24/7
    </p>
  </div>
);

/** Floating Original Mini Orbiting Charms around the Isometric 3D Gift Cube */
const OrbitingGiftCharms: React.FC<{ trimHex: string; ribbonGrad: string; active: boolean }> = ({
  trimHex,
  ribbonGrad,
  active,
}) => {
  const charms = [
    { top: '6%', left: '8%', size: 28, rot: -14, delay: 0 },
    { top: '8%', right: '8%', size: 26, rot: 16, delay: 0.5 },
    { bottom: '18%', left: '5%', size: 24, rot: 12, delay: 0.9 },
    { bottom: '14%', right: '6%', size: 28, rot: -12, delay: 1.3 },
  ];
  return (
    <>
      {charms.map((c, idx) => (
        <motion.div
          key={idx}
          aria-hidden="true"
          animate={
            active
              ? { y: -28, scale: 1.18, opacity: 0 }
              : { y: [0, -7, 0], rotate: [c.rot, c.rot + 6, c.rot] }
          }
          transition={
            active
              ? { duration: 0.55, ease: 'easeOut' }
              : { duration: 3.2 + idx * 0.4, repeat: Infinity, ease: 'easeInOut', delay: c.delay }
          }
          style={{
            top: c.top,
            bottom: c.bottom,
            left: c.left,
            right: c.right,
            width: `${c.size}px`,
            height: `${c.size}px`,
          }}
          className="pointer-events-none absolute z-10"
        >
          {/* Minimalist Original Mini Gift Charm */}
          <div
            style={{
              borderColor: `${trimHex}90`,
              boxShadow: '0 8px 18px rgba(0,0,0,0.2)',
            }}
            className="relative h-full w-full overflow-hidden rounded-lg border bg-white/90 backdrop-blur-xs"
          >
            <span
              style={{ background: ribbonGrad }}
              className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 opacity-90"
            />
            <span
              style={{ background: ribbonGrad }}
              className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 opacity-90"
            />
          </div>
        </motion.div>
      ))}
    </>
  );
};

/** Helper to render the 3D Emblem Seal Medallion */
const SealMedallion: React.FC<{
  glyph: string;
  trimHex: string;
  isStarted: boolean;
  size?: 'sm' | 'md';
}> = ({ glyph, trimHex, isStarted, size = 'md' }) => (
  <motion.div
    initial={false}
    animate={
      isStarted
        ? { scale: [1, 1.24, 0], rotate: [0, 22, 65], opacity: [1, 1, 0] }
        : { scale: [1, 1.06, 1], rotate: 0, opacity: 1 }
    }
    transition={
      isStarted
        ? { duration: 0.34, ease: 'easeInOut' }
        : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }
    }
    style={{
      background:
        'radial-gradient(circle at 30% 28%, #FFF7D6 0%, #F2C96B 46%, #B47B1B 100%)',
      boxShadow: `0 10px 24px rgba(56, 7, 12, 0.45), 0 0 20px ${trimHex}88`,
    }}
    className={`pointer-events-none flex items-center justify-center rounded-full border-2 border-[#FFF6D6] ${
      size === 'sm' ? 'h-12 w-12' : 'h-14 w-14 sm:h-16 sm:w-16'
    }`}
  >
    <span
      className={`flex flex-col items-center justify-center rounded-full border border-[#8E111B]/35 bg-gradient-to-b from-[#FFEAA7]/50 to-transparent ${
        size === 'sm' ? 'h-9 w-9' : 'h-11 w-11 sm:h-12 sm:w-12'
      }`}
    >
      <span
        className={`font-serif font-black leading-none text-[#8B0E18] ${
          size === 'sm' ? 'text-base' : 'text-lg sm:text-xl'
        }`}
      >
        {glyph}
      </span>
      <span className="mt-0.5 text-[6.5px] font-black uppercase tracking-[0.14em] text-[#7A1018]">
        MỞ
      </span>
    </span>
  </motion.div>
);

export const LuckyEnvelope3DCard: React.FC<LuckyEnvelope3DCardProps> = ({
  coupleTitle,
  coverLayout,
  isBirthday = false,
  isMobileFrame = false,
  accentColor,
  onOpened,
}) => {
  const signature = resolveTemplateGiftSignature(coverLayout);
  const pal: GiftPaletteTokens = GIFT_PALETTES[signature.palette];
  const glyph = getEmblemGlyph(signature.emblem, isBirthday);

  const [phase, setPhase] = useState<PacketPhase>('sealed');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const triggerOpen = () => {
    if (phase !== 'sealed') return;
    clearAllTimers();
    setTilt({ rx: 0, ry: 0 });
    setPhase('unsealing');

    const t1 = window.setTimeout(() => setPhase('opening'), 170);
    const t2 = window.setTimeout(() => setPhase('revealed'), 500);
    const t3 = window.setTimeout(() => onOpened(), 980);
    const t4 = window.setTimeout(() => setPhase('sealed'), 1550);

    timersRef.current = [t1, t2, t3, t4];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'sealed' || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-11, Math.min(11, -ny * 18)),
      ry: Math.max(-13, Math.min(13, nx * 22)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const isStarted = phase !== 'sealed';
  const isFlapOpen = phase === 'opening' || phase === 'revealed';
  const isCardRising = phase === 'revealed';

  const vessel = signature.vessel;
  const packetSizeClass = isMobileFrame
    ? 'w-[198px] h-[268px]'
    : 'w-[202px] h-[274px] sm:w-[228px] sm:h-[306px]';

  return (
    <div className="flex flex-col items-center">
      {/* 3D Interactive Stage */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: '1200px' }}
        className="relative mx-auto flex min-h-[305px] w-full max-w-[360px] items-center justify-center pb-5 pt-10"
      >
        {/* Radiant Ambient Halo */}
        <motion.div
          aria-hidden="true"
          animate={
            isCardRising
              ? { scale: 1.34, opacity: 0.94 }
              : isStarted
                ? { scale: 1.18, opacity: 0.78 }
                : { scale: [0.95, 1.06, 0.95], opacity: [0.46, 0.72, 0.46] }
          }
          transition={
            isStarted
              ? { duration: 0.55, ease: 'easeOut' }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{
            background: `radial-gradient(circle, ${pal.glowRgba} 0%, transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-64 w-64 -translate-y-1/2 rounded-full blur-2xl"
        />

        {/* Orbiting Original Mini Gift Charms for Isometric 3D Gift Cubes & Cylindrical Hatboxes */}
        {(vessel === 'isometric-gift-cube' || vessel === 'cylindrical-hatbox') && (
          <OrbitingGiftCharms
            trimHex={pal.trimHex}
            ribbonGrad={pal.ribbonGrad}
            active={isStarted}
          />
        )}

        {/* Celebratory Burst Particles on Unseal */}
        <AnimatePresence>
          {isStarted && (
            <div className="pointer-events-none absolute left-1/2 top-[40%] z-50 -translate-x-1/2 -translate-y-1/2">
              {BURST_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
                  animate={{
                    x: p.x,
                    y: p.y,
                    scale: [0.2, p.scale, p.scale * 0.75],
                    opacity: [0, 1, 1, 0],
                    rotate: p.rotate,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.92,
                    delay: p.delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2"
                >
                  {p.kind === 'coin' ? (
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 32% 30%, #FFF7D1 0%, #F3C969 48%, #B47B1B 100%)',
                        boxShadow: '0 4px 12px rgba(180,123,27,0.55)',
                      }}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-[#FFF3BF] text-[9px] font-black text-[#7C141B]"
                    >
                      {glyph}
                    </span>
                  ) : p.kind === 'petal' ? (
                    <span
                      style={{ background: pal.ribbonGrad }}
                      className="block h-3.5 w-2.5 rounded-full opacity-90 shadow-sm"
                    />
                  ) : (
                    <span
                      style={{ color: pal.trimHex }}
                      className="block text-sm font-bold drop-shadow-[0_0_8px_rgba(245,196,81,0.85)]"
                    >
                      ✦
                    </span>
                  )}
                </motion.span>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* =====================================================================
            VESSEL 1: ORIGINAL 3D ISOMETRIC RIBBON GIFT CUBE (Hộp Quà 3D Nơ Lụa)
            ===================================================================== */}
        {vessel === 'isometric-gift-cube' && (
          <motion.div
            role="button"
            tabIndex={0}
            aria-label={signature.ctaLabel}
            onClick={triggerOpen}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerOpen();
              }
            }}
            animate={
              isCardRising
                ? { y: 12, scale: 1.02, rotateX: 6, rotateY: 0 }
                : isFlapOpen
                  ? { y: 4, scale: 1.04, rotateX: 8, rotateY: 0 }
                  : { y: [0, -7, 0], rotateX: tilt.rx, rotateY: tilt.ry, scale: 1 }
            }
            whileTap={phase === 'sealed' ? { scale: 0.96 } : undefined}
            transition={
              isStarted
                ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                : {
                    y: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' },
                    rotateX: { type: 'spring', stiffness: 200, damping: 18 },
                    rotateY: { type: 'spring', stiffness: 200, damping: 18 },
                  }
            }
            style={{ transformStyle: 'preserve-3d' }}
            className={`relative h-[220px] w-[220px] select-none sm:h-[246px] sm:w-[246px] ${
              phase === 'sealed' ? 'cursor-pointer' : 'pointer-events-none'
            }`}
          >
            {/* Soft Isometric Floor Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 left-1/2 h-6 w-[74%] -translate-x-1/2 rounded-full bg-black/28 blur-md"
            />

            {/* Rising Golden VietQR Card emerging straight out of the Gift Cube! */}
            <motion.div
              initial={false}
              animate={
                isCardRising
                  ? { y: -92, scale: 1.04, opacity: 1 }
                  : isFlapOpen
                    ? { y: -32, scale: 0.92, opacity: 0.95 }
                    : { y: 20, scale: 0.72, opacity: 0 }
              }
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-6 top-6 z-20 h-[168px]"
            >
              <EmergingVietQrCard
                coupleTitle={coupleTitle}
                isBirthday={isBirthday}
                isRising={isCardRising}
                compact
              />
            </motion.div>

            {/* Isometric Lower Gift Box Body (Original 2-Plane Faceted 3D Cube Geometry!) */}
            <div className="pointer-events-none absolute inset-x-4 bottom-2 top-[56px] z-30 flex">
              {/* Left Angled Cube Face */}
              <div
                style={{
                  background: pal.primaryGrad,
                  borderColor: `${pal.trimHex}85`,
                  transform: 'skewY(12deg)',
                  transformOrigin: 'right center',
                  boxShadow: '-12px 18px 34px rgba(0,0,0,0.28)',
                }}
                className="relative h-full w-1/2 overflow-hidden rounded-bl-xl border border-r-0"
              >
                <OriginalMotifOverlay motif={signature.motif} stroke={pal.trimHex} />
                {/* Vertical Satin Ribbon on Left Face */}
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 shadow-sm"
                />
              </div>

              {/* Right Angled Cube Face (slightly deeper shaded for 3D realism) */}
              <div
                style={{
                  background: pal.secondaryGrad,
                  borderColor: `${pal.trimHex}75`,
                  transform: 'skewY(-12deg)',
                  transformOrigin: 'left center',
                  boxShadow: '12px 18px 34px rgba(0,0,0,0.32)',
                }}
                className="relative h-full w-1/2 overflow-hidden rounded-br-xl border border-l-0"
              >
                <OriginalMotifOverlay motif={signature.motif} stroke={pal.trimHex} />
                {/* Vertical Satin Ribbon on Right Face */}
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 shadow-sm"
                />
              </div>
            </div>

            {/* Removable 3D Isometric Lid + Sculpted Satin Bow (Pops skyward & tilts open!) */}
            <motion.div
              initial={false}
              animate={
                isFlapOpen
                  ? { y: -118, rotateZ: -12, scale: 0.94, opacity: 0 }
                  : isStarted
                    ? { y: -14, rotateZ: -2, scale: 1.03, opacity: 1 }
                    : { y: 0, rotateZ: 0, scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-x-2 top-[18px] z-40 h-[56px]"
            >
              {/* Sculpted 3D Satin Ribbon Bow Sitting on Top of Lid */}
              <div className="absolute -top-6 left-1/2 z-20 flex -translate-x-1/2 items-end justify-center">
                {/* Flowing Bow Tails */}
                <span
                  style={{
                    background: pal.ribbonGrad,
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
                  }}
                  className="absolute -bottom-6 left-2 h-8 w-4 -rotate-[20deg] shadow"
                />
                <span
                  style={{
                    background: pal.ribbonGrad,
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
                  }}
                  className="absolute -bottom-6 right-2 h-8 w-4 rotate-[20deg] shadow"
                />
                {/* Left Satin Bow Loop */}
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="-mr-2 h-9 w-12 -rotate-[24deg] rounded-full border border-white/50 shadow-lg"
                />
                {/* Right Satin Bow Loop */}
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="-ml-2 h-9 w-12 rotate-[24deg] rounded-full border border-white/50 shadow-lg"
                />
                {/* Center Ribbon Knot */}
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="absolute bottom-0.5 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full border border-white/60 font-serif text-xs font-black text-white shadow-md"
                >
                  {glyph}
                </span>
              </div>

              {/* Left & Right Angled Isometric Lid Rim */}
              <div className="flex h-full w-full pt-3">
                <div
                  style={{
                    background: pal.lidGrad,
                    borderColor: `${pal.trimHex}95`,
                    transform: 'skewY(12deg)',
                    transformOrigin: 'right center',
                  }}
                  className="relative h-full w-1/2 overflow-hidden rounded-tl-lg rounded-bl-md border border-r-0 shadow-md"
                >
                  <span
                    style={{ background: pal.ribbonGrad }}
                    className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2"
                  />
                </div>
                <div
                  style={{
                    background: pal.lidGrad,
                    borderColor: `${pal.trimHex}85`,
                    transform: 'skewY(-12deg)',
                    transformOrigin: 'left center',
                  }}
                  className="relative h-full w-1/2 overflow-hidden rounded-tr-lg rounded-br-md border border-l-0 shadow-md"
                >
                  <span
                    style={{ background: pal.ribbonGrad }}
                    className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2"
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* =====================================================================
            VESSEL 2 & 3: 3D RED PACKET (Curved Scalloped Flap OR Sharp Diamond Flap)
            ===================================================================== */}
        {(vessel === 'red-packet-curved' || vessel === 'red-packet-diamond') && (
          <motion.div
            role="button"
            tabIndex={0}
            aria-label={signature.ctaLabel}
            onClick={triggerOpen}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerOpen();
              }
            }}
            animate={
              isCardRising
                ? { rotateX: 8, rotateY: 0, y: 12, scale: 1.02 }
                : isFlapOpen
                  ? { rotateX: 11, rotateY: 0, y: 4, scale: 1.03 }
                  : isStarted
                    ? { rotateX: 5, rotateY: 0, y: -4, scale: 1.04 }
                    : { rotateX: tilt.rx, rotateY: tilt.ry, y: [0, -6, 0], scale: 1 }
            }
            whileTap={phase === 'sealed' ? { scale: 0.97 } : undefined}
            transition={
              isStarted
                ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                : {
                    y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                    rotateX: { type: 'spring', stiffness: 210, damping: 18 },
                    rotateY: { type: 'spring', stiffness: 210, damping: 18 },
                  }
            }
            style={{ transformStyle: 'preserve-3d' }}
            className={`relative select-none ${packetSizeClass} ${
              phase === 'sealed' ? 'cursor-pointer' : 'pointer-events-none'
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 left-1/2 h-5 w-[78%] -translate-x-1/2 rounded-full bg-black/28 blur-md"
            />

            {/* Back Wall */}
            <div
              style={{
                background: pal.secondaryGrad,
                borderColor: `${pal.trimHex}90`,
                boxShadow: '0 22px 44px -10px rgba(0,0,0,0.42)',
              }}
              className="absolute inset-0 z-10 rounded-[22px] border"
            />

            {/* Emerging Golden VietQR Card */}
            <motion.div
              initial={false}
              animate={
                isCardRising
                  ? { y: -88, scale: 1.04, opacity: 1 }
                  : isFlapOpen
                    ? { y: -26, scale: 0.98, opacity: 1 }
                    : { y: 14, scale: 0.92, opacity: 0.95 }
              }
              transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-3.5 bottom-6 top-6 z-20"
            >
              <EmergingVietQrCard
                coupleTitle={coupleTitle}
                isBirthday={isBirthday}
                isRising={isCardRising}
              />
            </motion.div>

            {/* Front Lower Silk Pocket */}
            <div
              style={{
                background: pal.primaryGrad,
                borderColor: `${pal.trimHex}85`,
                clipPath:
                  vessel === 'red-packet-diamond'
                    ? 'polygon(0 24%, 50% 44%, 100% 24%, 100% 100%, 0 100%)'
                    : 'polygon(0 28%, 50% 42%, 100% 28%, 100% 100%, 0 100%)',
              }}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[22px] border"
            >
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-140%', '220%'] }}
                transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <OriginalMotifOverlay motif={signature.motif} stroke={pal.trimHex} />
              <div className="absolute inset-x-4 bottom-7 z-10 text-center">
                <p
                  style={{ color: pal.subTextHex }}
                  className="text-[9px] font-bold uppercase tracking-[0.24em]"
                >
                  {isBirthday ? 'CHÚC MỪNG TUỔI MỚI' : 'TRĂM NĂM HẠNH PHÚC'}
                </p>
                <p
                  style={{ color: pal.textHex }}
                  className="mt-1 font-serif text-sm font-bold leading-snug sm:text-base"
                >
                  {signature.titleLabel}
                </p>
                <div
                  style={{ color: pal.subTextHex }}
                  className="mx-auto mt-1.5 flex items-center justify-center gap-1.5 text-[9.5px] font-medium"
                >
                  <span style={{ backgroundColor: pal.trimHex }} className="h-px w-4 opacity-60" />
                  <span className="max-w-[136px] truncate">{coupleTitle}</span>
                  <span style={{ backgroundColor: pal.trimHex }} className="h-px w-4 opacity-60" />
                </div>
              </div>
            </div>

            {/* Hinged 3D Top Flap (Curved OR Angular Diamond) */}
            <motion.div
              initial={false}
              animate={{ rotateX: isFlapOpen ? 175 : 0 }}
              transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                zIndex: isCardRising ? 15 : 40,
              }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
            >
              <div
                style={{
                  background: pal.lidGrad,
                  borderColor: `${pal.trimHex}90`,
                  ...(vessel === 'red-packet-diamond'
                    ? { clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }
                    : {
                        borderBottomLeftRadius: '52% 48%',
                        borderBottomRightRadius: '52% 48%',
                        borderTopLeftRadius: '22px',
                        borderTopRightRadius: '22px',
                      }),
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  boxShadow: '0 8px 18px rgba(0, 0, 0, 0.3)',
                }}
                className="absolute inset-0 border border-b-2"
              />
              <div
                style={{
                  background: pal.innerGrad,
                  ...(vessel === 'red-packet-diamond'
                    ? { clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }
                    : {
                        borderBottomLeftRadius: '52% 48%',
                        borderBottomRightRadius: '52% 48%',
                        borderTopLeftRadius: '22px',
                        borderTopRightRadius: '22px',
                      }),
                  transform: 'rotateX(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0"
              />
            </motion.div>

            {/* Center Seal Medallion */}
            <div className="pointer-events-none absolute left-1/2 top-[41%] z-50 -translate-x-1/2 -translate-y-1/2">
              <SealMedallion glyph={glyph} trimHex={pal.trimHex} isStarted={isStarted} />
            </div>

            {/* Swaying Silk Tassel */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: [-3, 3, -3] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: 'top center' }}
              className="pointer-events-none absolute -bottom-7 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center"
            >
              <span
                style={{ background: pal.innerGrad }}
                className="h-2.5 w-2.5 rounded-full border border-white/70 shadow"
              />
              <span
                style={{ background: pal.ribbonGrad }}
                className="h-5 w-2 rounded-b-full shadow-sm"
              />
            </motion.div>
          </motion.div>
        )}

        {/* =====================================================================
            VESSEL 4: DOUBLE-GATE 3D KEEPSAKE BOX (Tráp Quà Cưới Mở Đôi 2 Cánh)
            ===================================================================== */}
        {vessel === 'double-gate-keepsake' && (
          <motion.div
            role="button"
            tabIndex={0}
            aria-label={signature.ctaLabel}
            onClick={triggerOpen}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerOpen();
              }
            }}
            animate={
              isStarted
                ? { y: 0, rotateX: 4, rotateY: 0, scale: 1.03 }
                : { y: [0, -6, 0], rotateX: tilt.rx, rotateY: tilt.ry, scale: 1 }
            }
            transition={
              isStarted
                ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                : {
                    y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                    rotateX: { type: 'spring', stiffness: 200, damping: 18 },
                    rotateY: { type: 'spring', stiffness: 200, damping: 18 },
                  }
            }
            style={{ transformStyle: 'preserve-3d' }}
            className={`relative h-[232px] w-[248px] select-none sm:h-[252px] sm:w-[276px] ${
              phase === 'sealed' ? 'cursor-pointer' : 'pointer-events-none'
            }`}
          >
            {/* Inner Keepsake Tray holding the VietQR Card */}
            <div
              style={{
                background: pal.secondaryGrad,
                borderColor: `${pal.trimHex}90`,
                boxShadow: '0 22px 46px rgba(0,0,0,0.42)',
              }}
              className="absolute inset-0 z-10 rounded-2xl border-2 p-3"
            >
              <motion.div
                animate={isCardRising ? { scale: 1.04, y: -12 } : { scale: 0.94, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full"
              >
                <EmergingVietQrCard
                  coupleTitle={coupleTitle}
                  isBirthday={isBirthday}
                  isRising={isCardRising}
                  compact
                />
              </motion.div>
            </div>

            {/* LEFT 3D DOOR WING */}
            <motion.div
              initial={false}
              animate={{ rotateY: isFlapOpen ? -152 : 0 }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
              className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2"
            >
              <div
                style={{
                  background: pal.primaryGrad,
                  borderColor: `${pal.trimHex}90`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 overflow-hidden rounded-l-2xl border-2 border-r"
              >
                <OriginalMotifOverlay motif={signature.motif} stroke={pal.trimHex} />
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 opacity-90"
                />
              </div>
              <div
                style={{
                  background: pal.innerGrad,
                  transform: 'rotateY(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 rounded-l-2xl"
              />
            </motion.div>

            {/* RIGHT 3D DOOR WING */}
            <motion.div
              initial={false}
              animate={{ rotateY: isFlapOpen ? 152 : 0 }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
              className="pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2"
            >
              <div
                style={{
                  background: pal.primaryGrad,
                  borderColor: `${pal.trimHex}90`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 overflow-hidden rounded-r-2xl border-2 border-l"
              >
                <OriginalMotifOverlay motif={signature.motif} stroke={pal.trimHex} />
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 opacity-90"
                />
              </div>
              <div
                style={{
                  background: pal.innerGrad,
                  transform: 'rotateY(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 rounded-r-2xl"
              />
            </motion.div>

            {/* Center Fastener Medallion */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2">
              <SealMedallion glyph={glyph} trimHex={pal.trimHex} isStarted={isStarted} />
            </div>
          </motion.div>
        )}

        {/* =====================================================================
            VESSEL 5: SLIDING BOUTIQUE DRAWER BOX (Hộp Quà Trượt Ngăn Kéo 3D)
            ===================================================================== */}
        {vessel === 'sliding-drawer-box' && (
          <motion.div
            role="button"
            tabIndex={0}
            aria-label={signature.ctaLabel}
            onClick={triggerOpen}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerOpen();
              }
            }}
            animate={
              isStarted
                ? { y: 0, rotateX: 3, rotateY: 0, scale: 1.02 }
                : { y: [0, -5, 0], rotateX: tilt.rx, rotateY: tilt.ry, scale: 1 }
            }
            transition={
              isStarted
                ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                : {
                    y: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' },
                    rotateX: { type: 'spring', stiffness: 200, damping: 18 },
                    rotateY: { type: 'spring', stiffness: 200, damping: 18 },
                  }
            }
            className={`relative h-[206px] w-[262px] select-none sm:h-[222px] sm:w-[292px] ${
              phase === 'sealed' ? 'cursor-pointer' : 'pointer-events-none'
            }`}
          >
            {/* Inner Gold Drawer Tray (Slides right cleanly!) */}
            <motion.div
              initial={false}
              animate={{
                x: isCardRising ? 58 : isFlapOpen ? 36 : 8,
                scale: isCardRising ? 1.03 : 0.96,
              }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-y-2.5 inset-x-3 z-20"
            >
              <EmergingVietQrCard
                coupleTitle={coupleTitle}
                isBirthday={isBirthday}
                isRising={isCardRising}
                compact
              />
            </motion.div>

            {/* Outer Satin Sleeve (Glides smoothly left to reveal tray!) */}
            <motion.div
              initial={false}
              animate={{
                x: isCardRising ? -66 : isFlapOpen ? -42 : 0,
                opacity: isCardRising ? 0.82 : 1,
              }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: pal.primaryGrad,
                borderColor: `${pal.trimHex}90`,
                boxShadow: '0 22px 46px rgba(0,0,0,0.36)',
              }}
              className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between overflow-hidden rounded-[22px] border-2 p-4 text-left"
            >
              <OriginalMotifOverlay motif={signature.motif} stroke={pal.trimHex} />
              <div className="relative z-10 flex items-center justify-between">
                <span
                  style={{ color: pal.subTextHex }}
                  className="text-[9px] font-bold uppercase tracking-[0.22em]"
                >
                  BOUTIQUE GIFT BOX
                </span>
                <span
                  style={{ background: pal.innerGrad }}
                  className="flex h-7 w-7 items-center justify-center rounded-full font-serif text-xs font-black text-[#6E0D15] shadow"
                >
                  {glyph}
                </span>
              </div>
              <div className="relative z-10">
                <p style={{ color: pal.textHex }} className="font-serif text-lg font-bold leading-snug">
                  {signature.titleLabel}
                </p>
                <p style={{ color: pal.subTextHex }} className="mt-0.5 truncate text-[11px] font-medium">
                  {coupleTitle}
                </p>
              </div>
              <div
                style={{ color: pal.subTextHex, borderColor: `${pal.trimHex}40` }}
                className="relative z-10 flex items-center justify-between border-t pt-2 text-[9px] font-bold uppercase tracking-widest"
              >
                <span>← TRƯỢT MỞ HỘP →</span>
                <span>VIETQR</span>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* =====================================================================
            VESSEL 6: PARISIAN CYLINDRICAL HATBOX 3D (Hộp Quà Tròn Nơ Ruy-Băng)
            ===================================================================== */}
        {vessel === 'cylindrical-hatbox' && (
          <motion.div
            role="button"
            tabIndex={0}
            aria-label={signature.ctaLabel}
            onClick={triggerOpen}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerOpen();
              }
            }}
            animate={
              isStarted
                ? { y: 8, scale: 1.03, rotateX: 5, rotateY: 0 }
                : { y: [0, -7, 0], rotateX: tilt.rx, rotateY: tilt.ry, scale: 1 }
            }
            transition={
              isStarted
                ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                : {
                    y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                    rotateX: { type: 'spring', stiffness: 200, damping: 18 },
                    rotateY: { type: 'spring', stiffness: 200, damping: 18 },
                  }
            }
            className={`relative h-[228px] w-[224px] select-none sm:h-[246px] sm:w-[244px] ${
              phase === 'sealed' ? 'cursor-pointer' : 'pointer-events-none'
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 left-1/2 h-5 w-[74%] -translate-x-1/2 rounded-full bg-black/26 blur-md"
            />

            {/* Rising Golden VietQR Card blooming from Hatbox */}
            <motion.div
              initial={false}
              animate={
                isCardRising
                  ? { y: -88, scale: 1.04, opacity: 1 }
                  : isFlapOpen
                    ? { y: -32, scale: 0.92, opacity: 0.96 }
                    : { y: 18, scale: 0.72, opacity: 0 }
              }
              transition={{ duration: 0.64, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-7 top-6 z-20 h-[165px]"
            >
              <EmergingVietQrCard
                coupleTitle={coupleTitle}
                isBirthday={isBirthday}
                isRising={isCardRising}
                compact
              />
            </motion.div>

            {/* Cylindrical Hatbox Body */}
            <div
              style={{
                background: pal.primaryGrad,
                borderColor: `${pal.trimHex}85`,
                boxShadow: '0 22px 46px rgba(0,0,0,0.34)',
              }}
              className="pointer-events-none absolute inset-x-4 bottom-2 top-[58px] z-30 overflow-hidden rounded-b-[44px] rounded-t-xl border-2"
            >
              <OriginalMotifOverlay motif={signature.motif} stroke={pal.trimHex} />
              {/* Wrap-around Satin Ribbon */}
              <div
                style={{ background: pal.ribbonGrad }}
                className="absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 opacity-90 shadow-sm"
              />
              <div className="absolute inset-x-3 bottom-4 z-10 text-center">
                <p
                  style={{ color: pal.textHex }}
                  className="font-serif text-xs font-bold tracking-wide sm:text-sm"
                >
                  {coupleTitle}
                </p>
              </div>
            </div>

            {/* Domed Hatbox Lid + Bow (Lifts smoothly upward!) */}
            <motion.div
              initial={false}
              animate={
                isFlapOpen
                  ? { y: -116, rotateZ: 10, scale: 0.94, opacity: 0 }
                  : isStarted
                    ? { y: -12, rotateZ: 2, scale: 1.03, opacity: 1 }
                    : { y: 0, rotateZ: 0, scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: pal.lidGrad,
                borderColor: `${pal.trimHex}95`,
                boxShadow: '0 12px 24px rgba(0,0,0,0.28)',
              }}
              className="pointer-events-none absolute inset-x-1.5 top-[22px] z-40 h-[44px] rounded-[24px] border-2"
            >
              {/* Sculpted Top Pearl Ribbon Bow */}
              <div className="absolute -top-6 left-1/2 flex -translate-x-1/2 items-end justify-center">
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="-mr-2 h-8 w-11 -rotate-[22deg] rounded-full border border-white/55 shadow-md"
                />
                <span
                  style={{ background: pal.ribbonGrad }}
                  className="-ml-2 h-8 w-11 rotate-[22deg] rounded-full border border-white/55 shadow-md"
                />
                <span
                  style={{ background: pal.innerGrad }}
                  className="absolute bottom-0.5 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full border border-white/75 font-serif text-xs font-black text-[#6E0D15] shadow"
                >
                  {glyph}
                </span>
              </div>
              <span
                style={{ background: pal.ribbonGrad }}
                className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 opacity-90"
              />
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Interactive CTA Button tailored to each template's palette & vessel */}
      <motion.button
        type="button"
        disabled={phase !== 'sealed'}
        onClick={triggerOpen}
        whileHover={phase === 'sealed' ? { scale: 1.03 } : undefined}
        whileTap={phase === 'sealed' ? { scale: 0.97 } : undefined}
        style={
          accentColor
            ? {
                background: `linear-gradient(135deg, ${accentColor} 0%, #9E0E1A 100%)`,
                color: '#FFFFFF',
                borderColor: `${pal.trimHex}90`,
              }
            : {
                background: pal.ctaGrad,
                color: pal.ctaTextHex,
                borderColor: `${pal.trimHex}90`,
              }
        }
        className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border px-6 py-3 text-xs font-bold tracking-wide shadow-lg transition hover:brightness-110 disabled:cursor-wait disabled:opacity-85 sm:px-7 sm:text-sm"
      >
        <span
          style={{ borderColor: `${pal.trimHex}85` }}
          className="flex h-5 w-5 items-center justify-center rounded-full border bg-white/15 font-serif text-xs font-bold"
        >
          {glyph}
        </span>
        <span>
          {phase !== 'sealed'
            ? 'Đang mở quà...'
            : isBirthday
              ? 'Mở Hộp Quà & Lì Xì Sinh Nhật (VietQR)'
              : `${signature.ctaLabel} (VietQR)`}
        </span>
      </motion.button>
      <p className="mt-2 text-[11px] font-medium opacity-70">
        Nhấn vào {vessel.startsWith('red-packet') ? 'bao lì xì' : 'hộp quà'} hoặc nút bên trên để mở mã VietQR
      </p>
    </div>
  );
};
