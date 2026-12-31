import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Cake, Disc3, Heart, Lock, Plane, Scissors } from 'lucide-react';
import { Envelope3DArchitectureId } from '../utils/templateEnvelopeSignatures';
import {
  GoldSilkTassel,
  PearlWaxSeal,
  VintageWeddingCarOverhead,
} from './FlatLayStationeryProps';

export type CinemaLuxuryArchitectureId =
  | 'cinema-velvet-doors'
  | 'cinema-botanical-iris'
  | 'cinema-silk-ribbon-unveil'
  | 'cinema-wax-folio-letter'
  | 'cinema-editorial-magazine'
  | 'cinema-paper-envelope'
  | 'cinema-film-cassette'
  | 'cinema-boarding-sleeve'
  | 'cinema-vinyl-sleeve'
  | 'cinema-acrylic-locket'
  | 'cinema-atelier-window'
  | 'cinema-fan-unfold'
  | 'cinema-starlight-seal'
  | 'cinema-cottage-door'
  | 'cinema-swan-mirror'
  | 'cinema-rose-velvet-clasp'
  | 'cinema-bamboo-butterfly-scroll'
  | 'cinema-watercolor-stitched-pocket'
  | 'cinema-tuscan-arch-shutters'
  | 'cinema-sky-garden-arbor'
  | 'cinema-silk-chiffon-wax'
  | 'cinema-flatlay-pearl-envelope';

export const CINEMA_LUXURY_ARCHITECTURES = new Set<Envelope3DArchitectureId>([
  'cinema-velvet-doors',
  'cinema-botanical-iris',
  'cinema-silk-ribbon-unveil',
  'cinema-wax-folio-letter',
  'cinema-editorial-magazine',
  'cinema-paper-envelope',
  'cinema-film-cassette',
  'cinema-boarding-sleeve',
  'cinema-vinyl-sleeve',
  'cinema-acrylic-locket',
  'cinema-atelier-window',
  'cinema-fan-unfold',
  'cinema-starlight-seal',
  'cinema-cottage-door',
  'cinema-swan-mirror',
  'cinema-rose-velvet-clasp',
  'cinema-bamboo-butterfly-scroll',
  'cinema-watercolor-stitched-pocket',
  'cinema-tuscan-arch-shutters',
  'cinema-sky-garden-arbor',
  'cinema-silk-chiffon-wax',
  'cinema-flatlay-pearl-envelope',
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

const SILK_EASE = [0.37, 0.04, 0.22, 1] as const;
const PLAYFAIR = {
  fontFamily: '"Playfair Display", "Cormorant Garamond", Georgia, serif',
} as const;
const CORMORANT = {
  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
} as const;
const GREAT_VIBES = {
  fontFamily: '"Great Vibes", cursive',
} as const;
const LORA = {
  fontFamily: '"Lora", "Cormorant Garamond", Georgia, serif',
} as const;

const GOLD_SPARKS = [
  { left: '14%', top: '18%', size: 4, delay: 0.2, dur: 3.1 },
  { left: '84%', top: '16%', size: 5, delay: 0.8, dur: 3.4 },
  { left: '22%', top: '76%', size: 4, delay: 1.3, dur: 2.9 },
  { left: '78%', top: '78%', size: 4, delay: 0.5, dur: 3.3 },
  { left: '50%', top: '12%', size: 3, delay: 1.1, dur: 2.8 },
  { left: '88%', top: '48%', size: 3, delay: 1.6, dur: 3.2 },
];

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
  const prefersReducedMotion = useReducedMotion();
  const isStarted = phase !== 'sealed';
  const isFinishing = phase === 'finishing';
  const p = isStarted ? 1 : Math.max(0, Math.min(1, dragProgress));
  const dragTrans = { duration: 0.04, ease: 'linear' as const };
  const cleanGuest = guestName?.trim() || '';

  if (prefersReducedMotion && isStarted) {
    return (
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="relative flex h-full w-full items-center justify-center bg-[#FAF6F0]/90"
      />
    );
  }

  const shortGroom = groomName.trim().split(/\s+/).slice(-1)[0] || groomName;
  const shortBride = brideName.trim().split(/\s+/).slice(-1)[0] || brideName;
  const coupleLine = isBirthday ? groomName : `${shortGroom} & ${shortBride}`;
  const fullCoupleLine = isBirthday ? groomName : `${groomName} & ${brideName}`;
  const dottedDate = (shortDate || weddingDateDisplay).replace(/\./g, ' · ');
  const sealText = initials.replace(/\s+/g, '');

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
              darkTone
                ? 'text-white placeholder:text-white/60'
                : 'text-[#493C30] placeholder:text-[#8D7650]/70'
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

  // =========================================================================
  // 1. T2T-001 (GIỮ NGUYÊN 100%) — CINEMA PAPER ENVELOPE
  //    Phong Bì Giấy Mộc Dấu Sáp Đỏ (Phong Cách Đơn Giản)
  // =========================================================================
  if (architecture === 'cinema-paper-envelope') {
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
        {/* Lightweight Zero-Filter Kraft Paper Grain Texture (replaces expensive live SVG feTurbulence) */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(rgba(96,78,52,0.13) 0.75px, transparent 0.75px), radial-gradient(rgba(255,250,240,0.22) 0.75px, transparent 0.75px)',
            backgroundSize: '14px 14px',
            backgroundPosition: '0 0, 7px 7px',
          }}
          className="pointer-events-none absolute inset-0 opacity-70"
        />

        {/* Graceful Float & Dissolve Out directly into the Invitation Sheet (no solid veil flash) */}
        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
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
              perspective: '1150px',
              cursor: 'pointer',
            }}
          >
            {/* Realistic Soft Tabletop Contact Shadow Beneath Envelope */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '4%',
                right: '4%',
                bottom: '-14px',
                height: '26px',
                borderRadius: '50%',
                background:
                  'radial-gradient(ellipse at center, rgba(36, 26, 16, 0.44) 0%, rgba(36, 26, 16, 0.16) 52%, transparent 76%)',
                filter: 'blur(6px)',
                transform: isStarted ? 'scaleX(1.06) translateY(3px)' : 'scaleX(1)',
                transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)',
                pointerEvents: 'none',
              }}
            />

            {/* Envelope Back & Recessed Inner Paper Pocket Shadow */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(155deg, #EDE3CE 0%, #DFD2B8 55%, #D2C2A4 100%)',
                boxShadow:
                  '0 2px 5px rgba(40,30,20,0.22), 0 18px 34px -10px rgba(40,30,20,0.44), 0 32px 56px -18px rgba(32,22,12,0.34), inset 0 22px 28px -12px rgba(58,42,24,0.34)',
              }}
            />

            {/* Inner Cream 350gsm Cotton Invitation Card Rising Out */}
            <motion.div
              animate={{ y: cardShift }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.95 : 0, ease: SILK_EASE }
              }
              style={{
                position: 'absolute',
                zIndex: 2,
                left: '16px',
                right: '16px',
                top: '12px',
                height: contained ? '182px' : '210px',
                background: 'linear-gradient(180deg, #FFFDF8 0%, #FAF5EA 100%)',
                border: '1px solid rgba(196, 178, 142, 0.55)',
                boxShadow: isStarted
                  ? '0 18px 32px -10px rgba(38,28,18,0.34), 0 4px 10px rgba(38,28,18,0.16), inset 0 1px 0 rgba(255,255,255,0.92)'
                  : '0 2px 8px rgba(40,30,20,0.24), inset 0 1px 0 rgba(255,255,255,0.88)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-start',
                paddingTop: '22px',
                textAlign: 'center',
                willChange: 'transform',
              }}
            >
              {/* Delicate Letterpress Inner Border Line on Rising Cotton Card */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: '7px',
                  border: '1px solid rgba(186, 158, 102, 0.32)',
                  pointerEvents: 'none',
                }}
              />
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

            {/* Envelope Front Folded Triangles with Realistic Directional Paper Shading */}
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
              <defs>
                <linearGradient id="pdg-left-flap" x1="0%" y1="0%" x2="100%" y2="55%">
                  <stop offset="0%" stopColor="#EBE0C9" />
                  <stop offset="100%" stopColor="#D7C7AA" />
                </linearGradient>
                <linearGradient id="pdg-right-flap" x1="100%" y1="0%" x2="0%" y2="55%">
                  <stop offset="0%" stopColor="#E4D7BE" />
                  <stop offset="100%" stopColor="#CEBC9C" />
                </linearGradient>
                <linearGradient id="pdg-bottom-flap" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#F2E9D6" />
                  <stop offset="20%" stopColor="#EADFC9" />
                  <stop offset="100%" stopColor="#DECFA8" />
                </linearGradient>
              </defs>
              <polygon points="0,0 172,128 0,232" fill="url(#pdg-left-flap)" />
              <polygon points="340,0 168,128 340,232" fill="url(#pdg-right-flap)" />
              {/* Subtle Paper Fold Drop Shadow Under Bottom Flap */}
              <polygon points="0,232 170,94 340,232" fill="rgba(46,34,20,0.12)" />
              <polygon points="0,232 170,98 340,232" fill="url(#pdg-bottom-flap)" />
              {/* Crisp Paper Fold Catchlights & Seam Lines */}
              <polyline points="0,0 172,128 0,232" fill="none" stroke="rgba(164,142,106,0.65)" strokeWidth="1" />
              <polyline points="340,0 168,128 340,232" fill="none" stroke="rgba(164,142,106,0.65)" strokeWidth="1" />
              <polyline points="0,232 170,98 340,232" fill="none" stroke="rgba(255,252,244,0.72)" strokeWidth="1.2" />
              <polyline points="0,232 170,99 340,232" fill="none" stroke="rgba(176,154,114,0.58)" strokeWidth="0.9" />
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
                textShadow: '0 1px 0 rgba(255,252,244,0.55)',
                pointerEvents: 'none',
              }}
            >
              {cleanGuest ? `Kính gửi ${cleanGuest}` : 'Kính gửi quý khách'}
            </p>

            {/* Top Triangular Flap with Realistic Underside Drop Shadow & Crease Highlight */}
            <motion.div
              animate={{
                rotateX: flapRotate,
                zIndex: isStarted || p > 0.5 ? 1 : 4,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : {
                      rotateX: { duration: 1.55, delay: isStarted ? 0.2 : 0, ease: SILK_EASE },
                      zIndex: { delay: isStarted ? 0.78 : 0, duration: 0.01 },
                    }
              }
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                height: '58.6%',
                transformOrigin: '50% 0%',
                backfaceVisibility: 'visible',
                WebkitBackfaceVisibility: 'visible',
                filter:
                  'drop-shadow(0 6px 8px rgba(40,30,20,0.28)) drop-shadow(0 2px 3px rgba(40,30,20,0.18))',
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
                <defs>
                  <linearGradient id="pdg-top-flap" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#F5EEE0" />
                    <stop offset="65%" stopColor="#EDE2CC" />
                    <stop offset="100%" stopColor="#DFD0B4" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 340,0 170,132" fill="url(#pdg-top-flap)" stroke="#C6B48F" strokeWidth="1" />
                <line x1="2" y1="1" x2="338" y2="1" stroke="rgba(255,255,255,0.75)" strokeWidth="1.5" />
              </svg>
            </motion.div>

            {/* 8-Stop Hand-Pressed Embossed Crimson Wax Seal */}
            <motion.div
              animate={{ opacity: sealAlpha, scale: sealScale }}
              transition={isDragging ? dragTrans : { duration: 0.95, ease: SILK_EASE }}
              style={{
                position: 'absolute',
                zIndex: 6,
                left: '50%',
                top: '44.8%',
                width: contained ? '56px' : '64px',
                height: contained ? '56px' : '64px',
                marginLeft: contained ? '-28px' : '-32px',
                borderRadius: '48% 52% 49% 51% / 51% 48% 52% 49%',
                background:
                  'radial-gradient(circle at 32% 26%, #D86A76 0%, #B43B48 26%, #8C212F 55%, #65121D 80%, #440911 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
                fontWeight: 600,
                fontSize: contained ? '19px' : '22px',
                color: '#F8D7DA',
                textShadow: '0 1px 2px rgba(42, 6, 12, 0.72), 0 -1px 0 rgba(255, 224, 228, 0.25)',
                willChange: 'transform, opacity',
              }}
              className="physical-wax-seal-3d"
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
  // 2. T2T-002 (THIẾT KẾ LẠI HOÀN TOÀN) — SỔ THIỆP GẬP ĐÔI LỤC BẢO & ĐAI GIẤY CAN ÁNH KIM
  //    French Château Emerald Linen Gatefold + Frosted Vellum Belly-Band + Antique Gold Wax Seal
  // =========================================================================
  if (architecture === 'cinema-wax-folio-letter') {
    const bandSlide = isStarted ? 122 : p * 56;
    const doorSwing = isStarted ? 138 : Math.min(98, p * 94);
    const sealAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const innerScale = isStarted ? 1.04 : 0.96 + p * 0.04;
    const folioW = contained ? 258 : 306;
    const folioH = contained ? 324 : 386;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 50% 34%, #EDE8DC 0%, #DDD5C4 54%, #C9BFA9 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#1B3B2E',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-5"
      >
        {/* Subtle Architectural Cotton-Parchment Tabletop Texture */}
        <div
          aria-hidden="true"
          className="physical-paper-grain pointer-events-none absolute inset-0 opacity-85"
        />

        {renderAmbientSparks('#E8C980')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-4"
        >
          <div className="flex items-center gap-2.5">
            <span className="h-px w-6 bg-[#9E7B3A]/60" />
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.34em] text-[#224637]">
              {isBirthday ? 'Château Botanical Edition' : 'Trân Trọng Kính Mời'}
            </p>
            <span className="h-px w-6 bg-[#9E7B3A]/60" />
          </div>

          {/* 3D French Château Emerald Linen Gatefold Folio */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${folioW}px`,
              height: `${folioH}px`,
              perspective: '1400px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Realistic Multi-Layer Tabletop Contact Shadow */}
            <div
              aria-hidden="true"
              style={{
                boxShadow:
                  '0 6px 14px rgba(18, 36, 28, 0.28), 0 28px 54px -16px rgba(14, 30, 22, 0.5)',
              }}
              className="pointer-events-none absolute inset-0.5 rounded-[5px]"
            />

            {/* RECESSED INNER 380GSM ALABASTER-IVORY ARCHED INVITATION CARD */}
            <motion.div
              animate={{
                scale: innerScale,
                y: isStarted ? -6 : 0,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.85, delay: isStarted ? 0.8 : 0, ease: SILK_EASE }
              }
              style={{
                background: 'linear-gradient(180deg, #FFFDF8 0%, #F7F2E7 100%)',
                border: '1px solid #C8B282',
                boxShadow: 'inset 0 0 24px rgba(180, 152, 96, 0.14)',
                willChange: 'transform',
              }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-between overflow-hidden rounded-[5px] px-5 py-5 text-center"
            >
              {/* Engraved Double Hairline Architectural Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 border border-[#1B3B2E]/30"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3.5 border border-[#C49D52]/55"
              />

              <div className="relative z-10 mt-1">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.3em] text-[#8E6D2F]">
                  {isBirthday ? 'Château Celebration' : 'Lễ Thành Hôn'}
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-3 w-[84px] overflow-hidden rounded-t-[44px] rounded-b-[4px] border-[1.5px] border-[#C49D52] bg-[#1B3B2E] p-1 shadow-md sm:w-[96px]">
                    <div className="aspect-[3/3.6] w-full overflow-hidden rounded-t-[40px] rounded-b-[2px]">
                      <img
                        src={coverPhoto}
                        alt={fullCoupleLine}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                )}
                <h2
                  style={{
                    ...CORMORANT,
                    color: '#173327',
                  }}
                  className={`px-1 font-semibold leading-tight tracking-tight ${
                    contained ? 'text-[22px]' : 'text-[27px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <div className="my-2 flex items-center gap-2">
                  <span className="h-px w-7 bg-[#C49D52]" />
                  <span className="text-[9px] text-[#B0883C]">❖</span>
                  <span className="h-px w-7 bg-[#C49D52]" />
                </div>
                <p
                  style={CORMORANT}
                  className="text-sm font-bold tracking-[0.18em] text-[#254A3A] sm:text-base"
                >
                  {dottedDate}
                </p>
              </div>

              <div className="relative z-10 mb-1">
                <p style={LORA} className="text-[11px] italic text-[#4D6357]">
                  {cleanGuest ? `Kính mời ${cleanGuest}` : 'Hân hạnh đón tiếp quý khách'}
                </p>
              </div>
            </motion.div>

            {/* LEFT DEEP FOREST-EMERALD LINEN GATEFOLD DOOR */}
            <motion.div
              animate={{ rotateY: -doorSwing }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.45 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: 'left center',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background:
                  'linear-gradient(142deg, #254E3E 0%, #1B3B2E 54%, #11271E 100%)',
                borderRight: '1px solid rgba(212, 176, 102, 0.55)',
                boxShadow:
                  'inset 0 1px 0 rgba(255,244,214,0.28), inset -10px 0 22px rgba(6, 16, 12, 0.36)',
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden rounded-l-[5px]"
            >
              <div className="physical-paper-grain-dark absolute inset-0 opacity-75" />
              <div className="absolute bottom-3 left-3 right-1.5 top-3 border border-r-0 border-[#D9B76B]/55" />
              <div className="absolute bottom-4.5 left-4.5 right-2 top-4.5 border border-r-0 border-[#D9B76B]/25" />
              {/* Fine Engraved Gold Laurel Corner Ornament */}
              <svg
                viewBox="0 0 60 60"
                aria-hidden="true"
                className="absolute left-3.5 top-3.5 h-10 w-10 text-[#E2C27B]/65"
                fill="none"
              >
                <path d="M4 32 V4 H32" stroke="currentColor" strokeWidth="1.2" />
                <path d="M9 22 C11 13, 15 10, 24 9" stroke="currentColor" strokeWidth="0.9" />
                <circle cx="9" cy="9" r="2" fill="currentColor" />
              </svg>
            </motion.div>

            {/* RIGHT DEEP FOREST-EMERALD LINEN GATEFOLD DOOR */}
            <motion.div
              animate={{ rotateY: doorSwing }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.45 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: 'right center',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background:
                  'linear-gradient(218deg, #254E3E 0%, #1B3B2E 54%, #11271E 100%)',
                borderLeft: '1px solid rgba(212, 176, 102, 0.55)',
                boxShadow:
                  'inset 0 1px 0 rgba(255,244,214,0.28), inset 10px 0 22px rgba(6, 16, 12, 0.36)',
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 overflow-hidden rounded-r-[5px]"
            >
              <div className="physical-paper-grain-dark absolute inset-0 opacity-75" />
              <div className="absolute bottom-3 left-1.5 right-3 top-3 border border-l-0 border-[#D9B76B]/55" />
              <div className="absolute bottom-4.5 left-2 right-4.5 top-4.5 border border-l-0 border-[#D9B76B]/25" />
              <svg
                viewBox="0 0 60 60"
                aria-hidden="true"
                className="absolute bottom-3.5 right-3.5 h-10 w-10 rotate-180 text-[#E2C27B]/65"
                fill="none"
              >
                <path d="M4 32 V4 H32" stroke="currentColor" strokeWidth="1.2" />
                <path d="M9 22 C11 13, 15 10, 24 9" stroke="currentColor" strokeWidth="0.9" />
                <circle cx="9" cy="9" r="2" fill="currentColor" />
              </svg>
            </motion.div>

            {/* TOP FOIL MONOGRAM HEADER ON CLOSED EMERALD COVER */}
            <motion.div
              animate={{ opacity: isStarted ? 0 : Math.max(0, 1 - p * 1.45) }}
              transition={isDragging ? dragTrans : { duration: 0.7, ease: SILK_EASE }}
              className="pointer-events-none absolute inset-x-5 top-7 z-30 text-center"
            >
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.32em] text-[#E6C77E]/85">
                {isBirthday ? 'Invitation' : 'The Wedding Of'}
              </p>
              <p
                style={CORMORANT}
                className="mt-1 truncate text-lg font-semibold tracking-wide text-[#FCF5E3] sm:text-xl"
              >
                {coupleLine}
              </p>
            </motion.div>

            {/* TRANSLUCENT FROSTED VELLUM BELLY-BAND WITH GOLD HAIRLINES */}
            <motion.div
              aria-hidden="true"
              animate={{ x: `-${bandSlide}%`, opacity: isStarted ? 0 : 1 - p * 0.45 }}
              transition={isDragging ? dragTrans : { duration: 1.15, ease: SILK_EASE }}
              style={{
                background:
                  'linear-gradient(90deg, rgba(252,248,238,0.82) 0%, rgba(255,253,248,0.92) 100%)',
                borderTop: '1.5px solid #D4B062',
                borderBottom: '1.5px solid #D4B062',
                boxShadow: '0 6px 16px rgba(8, 18, 12, 0.28)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute left-0 top-1/2 z-30 h-14 w-1/2 -translate-y-1/2 backdrop-blur-[3px]"
            />
            <motion.div
              aria-hidden="true"
              animate={{ x: `${bandSlide}%`, opacity: isStarted ? 0 : 1 - p * 0.45 }}
              transition={isDragging ? dragTrans : { duration: 1.15, ease: SILK_EASE }}
              style={{
                background:
                  'linear-gradient(270deg, rgba(252,248,238,0.82) 0%, rgba(255,253,248,0.92) 100%)',
                borderTop: '1.5px solid #D4B062',
                borderBottom: '1.5px solid #D4B062',
                boxShadow: '0 6px 16px rgba(8, 18, 12, 0.28)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute right-0 top-1/2 z-30 h-14 w-1/2 -translate-y-1/2 backdrop-blur-[3px]"
            />

            {/* GUEST NAME PRINTED ON LOWER EMERALD FOLIO */}
            <motion.div
              animate={{ opacity: isStarted ? 0 : Math.max(0, 1 - p * 1.4) }}
              transition={isDragging ? dragTrans : { duration: 0.75, ease: SILK_EASE }}
              className="pointer-events-none absolute inset-x-4 bottom-6 z-30 text-center"
            >
              <p className="text-[8.5px] uppercase tracking-[0.28em] text-[#DFC078]/85">
                {cleanGuest ? 'Kính gửi' : dottedDate}
              </p>
              <p
                style={CORMORANT}
                className="mt-0.5 truncate text-base font-semibold text-[#FFF8E8] sm:text-lg"
              >
                {cleanGuest || 'Hân hạnh đón tiếp'}
              </p>
            </motion.div>

            {/* CENTER 8-STOP HAND-PRESSED ANTIQUE CHAMPAGNE-GOLD WAX SEAL */}
            <motion.div
              animate={{
                opacity: sealAlpha,
                scale: isStarted ? 0.62 : 1 - p * 0.3,
              }}
              transition={isDragging ? dragTrans : { duration: 0.9, ease: SILK_EASE }}
              style={{
                borderRadius: '48% 52% 49% 51% / 51% 48% 52% 49%',
                background:
                  'radial-gradient(circle at 31% 25%, #F7DF9E 0%, #D9B058 28%, #AF822E 58%, #7F5A18 84%, #573A0B 100%)',
                willChange: 'transform, opacity',
              }}
              className="physical-wax-seal-3d pointer-events-none absolute left-1/2 top-1/2 z-40 flex h-[64px] w-[64px] -translate-x-1/2 -translate-y-1/2 items-center justify-center sm:h-[70px] sm:w-[70px]"
            >
              <span
                style={{
                  ...CORMORANT,
                  textShadow: '0 1px 2px rgba(68, 42, 8, 0.75), 0 -1px 0 rgba(255, 246, 214, 0.4)',
                }}
                className="text-lg font-bold italic tracking-wider text-[#FFF8E6] sm:text-xl"
              >
                {sealText}
              </span>
            </motion.div>
          </div>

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
                minHeight: '48px',
                padding: '0 32px',
                border: '1px solid #C8A252',
                background: 'linear-gradient(135deg, #1E4435 0%, #142F24 100%)',
                color: '#FAF3E1',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                boxShadow: '0 12px 26px -10px rgba(18, 40, 30, 0.58)',
              }}
              className="cursor-pointer transition hover:brightness-110 active:scale-[0.98]"
            >
              Mở sổ thiệp
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 3. T2T-012 (PHONG CÁCH CỔ ĐIỂN 02 — NẮNG SỚM CHAMPAGNE)
  //    Photorealistic Flat-Lay Frosted Vellum Jacket, Champagne Silk Bow,
  //    Tucked Cream Garden Rose Sprig & Antique Gold Botanical Wax Seal
  //    (100% genuine tactile flat-lay — ZERO artificial 3D CSS boxes/hinges!)
  // =========================================================================
  if (architecture === 'cinema-editorial-magazine') {
    const isUnsealing = isStarted;
    const isVellumParting = isStarted;
    const cardW = contained ? 286 : 332;
    const cardH = contained ? 372 : 426;

    const releasePetals = [
      { dx: -92, dy: -64, rot: -42, w: 9, h: 6, color: '#F5E4C8', delay: 0.02 },
      { dx: 96, dy: -56, rot: 48, w: 8, h: 5, color: '#E8C98E', delay: 0.05 },
      { dx: -110, dy: 12, rot: -65, w: 7, h: 5, color: '#FAF0DC', delay: 0.08 },
      { dx: 108, dy: 24, rot: 58, w: 9, h: 6, color: '#DEC08A', delay: 0.06 },
      { dx: -64, dy: 78, rot: -28, w: 6, h: 4, color: '#F6E7CC', delay: 0.1 },
      { dx: 72, dy: 82, rot: 36, w: 7, h: 5, color: '#D9B573', delay: 0.12 },
      { dx: -28, dy: -92, rot: -18, w: 6, h: 4, color: '#FFF7E8', delay: 0.04 },
      { dx: 34, dy: -88, rot: 26, w: 6, h: 4, color: '#E9CA92', delay: 0.09 },
    ];

    const ribbonDragOut = p * 26;
    const vellumDragOut = p * 22;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#EFE6D8',
          backgroundImage: 'url("/images/champagne-classic/sunlit-cotton-paper.webp")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#46331C',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-5"
      >
        {/* Warm Morning Window Sunbeam Glow (Subtle, Organic, Zero Glare) */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 78% 62% at 50% 42%, rgba(255,252,244,0.42) 0%, rgba(242,228,202,0.12) 55%, rgba(154,124,78,0.16) 100%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Whisper-Fine Morning Sunlit Dust Motes */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {GOLD_SPARKS.map((sp, i) => (
            <motion.span
              key={i}
              animate={{
                opacity: [0.15, 0.65, 0.15],
                y: [0, -10, 0],
              }}
              transition={{
                duration: sp.dur + 1.2,
                delay: sp.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                backgroundColor: '#D6B067',
                boxShadow: '0 0 8px rgba(214, 176, 103, 0.55)',
              }}
              className="absolute rounded-full"
            />
          ))}
        </div>

        <motion.div
          animate={isFinishing ? { opacity: 0 } : { opacity: 1 }}
          transition={{ duration: 0.72, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[390px] flex-col items-center gap-4 sm:gap-5"
        >
          {/* Minimal Editorial Top Eyebrow Directly on Sunlit Cotton Paper */}
          <motion.div
            animate={
              isUnsealing
                ? { opacity: 0, y: -8 }
                : { opacity: 1, y: 0 }
            }
            transition={{ duration: 0.45, ease: SILK_EASE }}
            className="flex flex-col items-center text-center"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#8B6A37]">
              {isBirthday ? 'Thiệp Mời Kỷ Niệm' : 'The Wedding Invitation'}
            </p>
            {cleanGuest && (
              <p
                style={CORMORANT}
                className="mt-1 text-[16px] font-semibold italic text-[#523A1F]"
              >
                Trân trọng kính mời {cleanGuest}
              </p>
            )}
          </motion.div>

          {/* ===============================================================
              FLAT-LAY HANDMADE COTTON CARD + FROSTED VELLUM WRAP + SILK BOW
             =============================================================== */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Chạm vào dấu sáp vàng để tháo nơ lụa Champagne và mở thiệp cưới"
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onDirectOpen();
              }
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
            }}
            className="group relative cursor-pointer focus:outline-none"
          >
            {/* LAYER 1: REAL HANDMADE COTTON LETTERPRESS INVITATION CARD UNDERNEATH */}
            <motion.div
              animate={{
                y: isVellumParting ? -6 : 0,
                boxShadow: isVellumParting
                  ? '0 26px 52px -18px rgba(68, 48, 22, 0.34), 0 6px 16px rgba(68, 48, 22, 0.12)'
                  : '0 20px 42px -16px rgba(68, 48, 22, 0.28), 0 4px 12px rgba(68, 48, 22, 0.10)',
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 0.92, delay: isVellumParting ? 0.38 : 0, ease: SILK_EASE }
              }
              style={{
                backgroundColor: '#FCF8F0',
                backgroundImage: 'url("/images/champagne-classic/sunlit-cotton-paper.webp")',
                backgroundSize: 'cover',
                border: '1px solid rgba(196, 165, 110, 0.55)',
                willChange: 'transform',
              }}
              className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[4px] px-5 py-6 text-center"
            >
              {/* Soft Warm Paper Inner Luminance */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#FFFDF8]/52"
              />
              {/* Debossed Double Antique-Gold Letterpress Hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-[2px] border border-[#C6A25E]/55"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[14px] rounded-[1px] border border-[#D8BE8B]/40"
              />

              {/* Inner Card Header */}
              <div className="relative z-10 flex flex-col items-center pt-1">
                <span className="text-[8.5px] font-semibold uppercase tracking-[0.32em] text-[#9A763B]">
                  {isBirthday ? 'Celebration' : 'Save The Date'}
                </span>
                <p
                  style={CORMORANT}
                  className="mt-1 text-[11px] font-semibold tracking-[0.26em] text-[#7D5E2E]"
                >
                  {sealText}
                </p>
              </div>

              {/* Inner Arched Editorial Portrait Revealed Clearly Once Vellum Parts */}
              <div className="relative z-10 my-2 aspect-[3/3.65] w-[60%] overflow-hidden rounded-t-[999px] rounded-b-[4px] border border-[#CFAF72]/75 bg-[#EFE6D6] p-1 shadow-[0_10px_24px_-12px_rgba(74,52,24,0.34)]">
                {coverPhoto ? (
                  <img
                    src={coverPhoto}
                    alt={fullCoupleLine}
                    className="h-full w-full rounded-t-[999px] rounded-b-[2px] object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#A88542]">
                    <Heart className="h-6 w-6" />
                  </div>
                )}
              </div>

              {/* Inner Letterpress Couple Names & Date */}
              <div className="relative z-10 flex w-full flex-col items-center pb-1">
                <h2
                  style={PLAYFAIR}
                  className="w-full text-balance text-[clamp(18px,5vw,23px)] font-semibold leading-[1.2] text-[#4A341B]"
                >
                  {fullCoupleLine}
                </h2>
                <div className="my-2 flex items-center justify-center gap-2.5">
                  <span className="h-px w-8 bg-[#C6A25E]/65" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#B89047]" />
                  <span className="h-px w-8 bg-[#C6A25E]/65" />
                </div>
                <p
                  style={CORMORANT}
                  className="text-[13.5px] font-semibold tracking-[0.22em] text-[#6D522B]"
                >
                  {dottedDate}
                </p>
              </div>

              {/* LAYER 2: TWO TRANSLUCENT FROSTED-VELLUM PAPER JACKET FLAPS
                  (Pure 2D Flat-Lay Glide — Genuine Frosted Tracing Paper Over Letterpress!) */}
              <motion.div
                aria-hidden="true"
                animate={{
                  x: isVellumParting ? '-112%' : `${-vellumDragOut}%`,
                  opacity: isVellumParting ? 0 : 1,
                }}
                transition={
                  isDragging
                    ? dragTrans
                    : { duration: 1.05, delay: isVellumParting ? 0.34 : 0, ease: SILK_EASE }
                }
                style={{
                  background:
                    'linear-gradient(90deg, rgba(252,248,241,0.88) 0%, rgba(250,245,236,0.78) 82%, rgba(242,233,218,0.86) 100%)',
                  backdropFilter: 'blur(5.5px)',
                  WebkitBackdropFilter: 'blur(5.5px)',
                  borderRight: '1px solid rgba(255,255,255,0.85)',
                  boxShadow: '4px 0 18px -6px rgba(82, 62, 34, 0.16)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[51.5%]"
              />

              <motion.div
                aria-hidden="true"
                animate={{
                  x: isVellumParting ? '112%' : `${vellumDragOut}%`,
                  opacity: isVellumParting ? 0 : 1,
                }}
                transition={
                  isDragging
                    ? dragTrans
                    : { duration: 1.05, delay: isVellumParting ? 0.34 : 0, ease: SILK_EASE }
                }
                style={{
                  background:
                    'linear-gradient(270deg, rgba(252,248,241,0.88) 0%, rgba(250,245,236,0.78) 82%, rgba(244,236,222,0.84) 100%)',
                  backdropFilter: 'blur(5.5px)',
                  WebkitBackdropFilter: 'blur(5.5px)',
                  borderLeft: '1px solid rgba(255,255,255,0.82)',
                  boxShadow: '-4px 0 18px -6px rgba(82, 62, 34, 0.14)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[51.5%]"
              />

              {/* Subtle White-Ink Calligraphy Printed Directly on Vellum Jacket Top */}
              <motion.div
                aria-hidden="true"
                animate={{
                  opacity: isUnsealing ? 0 : 0.92,
                  y: isUnsealing ? -6 : 0,
                }}
                transition={isDragging ? dragTrans : { duration: 0.42, ease: SILK_EASE }}
                className="pointer-events-none absolute inset-x-4 top-7 z-30 flex flex-col items-center text-center"
              >
                <p
                  style={GREAT_VIBES}
                  className="text-[30px] leading-none text-[#7E5D2B]/90 drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]"
                >
                  {isBirthday ? 'Happy Birthday' : 'Save the Date'}
                </p>
                <p
                  style={CORMORANT}
                  className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6B4F27]"
                >
                  {dottedDate}
                </p>
              </motion.div>

              {/* Subtle Couple Name Watermark Printed on Lower Vellum Jacket */}
              <motion.div
                aria-hidden="true"
                animate={{
                  opacity: isUnsealing ? 0 : 0.94,
                  y: isUnsealing ? 8 : 0,
                }}
                transition={isDragging ? dragTrans : { duration: 0.42, ease: SILK_EASE }}
                className="pointer-events-none absolute inset-x-4 bottom-7 z-30 flex flex-col items-center text-center"
              >
                <p
                  style={PLAYFAIR}
                  className="text-balance text-[clamp(16px,4.5vw,20px)] font-semibold tracking-[0.06em] text-[#4C361D]"
                >
                  {fullCoupleLine}
                </p>
                <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#9A763B]">
                  {isBirthday ? 'Trân trọng kính mời' : 'Lễ Thành Hôn'}
                </span>
              </motion.div>
            </motion.div>

            {/* LAYER 3: REAL PHOTOGRAPHED FRESH CREAM-CHAMPAGNE GARDEN ROSE SPRIG
                (Tucked naturally behind the silk bow & gold wax seal!) */}
            <motion.img
              src="/images/champagne-classic/champagne-rose-sprig-rgba.webp"
              alt=""
              aria-hidden="true"
              draggable={false}
              animate={{
                x: isUnsealing ? 34 : p * 14,
                y: isUnsealing ? -18 : -(p * 6),
                rotate: isUnsealing ? 18 : 6 + p * 6,
                opacity: isUnsealing ? 0 : 0.96,
              }}
              transition={isDragging ? dragTrans : { duration: 0.78, ease: SILK_EASE }}
              style={{
                filter: 'drop-shadow(0 10px 16px rgba(68, 48, 22, 0.22))',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute left-[46%] top-[18%] z-[32] w-[112px] select-none object-contain sm:w-[126px]"
            />

            {/* LAYER 4: REAL PHOTOGRAPHED CHAMPAGNE SILK SATIN RIBBON BOW (Left & Right Halves)
                Seamlessly joined behind the wax seal while tied, untying gracefully outward! */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-[12px] top-[50%] z-[35] flex -translate-y-1/2 items-center"
            >
              <motion.img
                src="/images/champagne-classic/champagne-silk-left-rgba.webp"
                alt=""
                draggable={false}
                animate={{
                  x: isUnsealing ? '-52%' : `${-ribbonDragOut}%`,
                  rotate: isUnsealing ? -3 : -(p * 1.5),
                  opacity: isUnsealing ? 0 : 1,
                }}
                transition={
                  isDragging ? dragTrans : { duration: 0.84, delay: isUnsealing ? 0.04 : 0, ease: SILK_EASE }
                }
                style={{
                  filter: 'drop-shadow(0 8px 12px rgba(68, 48, 22, 0.20))',
                  willChange: 'transform, opacity',
                }}
                className="w-1/2 select-none object-contain"
              />
              <motion.img
                src="/images/champagne-classic/champagne-silk-right-rgba.webp"
                alt=""
                draggable={false}
                animate={{
                  x: isUnsealing ? '52%' : `${ribbonDragOut}%`,
                  rotate: isUnsealing ? 3 : p * 1.5,
                  opacity: isUnsealing ? 0 : 1,
                }}
                transition={
                  isDragging ? dragTrans : { duration: 0.84, delay: isUnsealing ? 0.04 : 0, ease: SILK_EASE }
                }
                style={{
                  filter: 'drop-shadow(0 8px 12px rgba(68, 48, 22, 0.20))',
                  willChange: 'transform, opacity',
                }}
                className="w-1/2 select-none object-contain"
              />
            </div>

            {/* LAYER 5: REAL PHOTOGRAPHED ANTIQUE CHAMPAGNE-GOLD BOTANICAL WAX SEAL */}
            <motion.div
              aria-hidden="true"
              animate={
                isUnsealing
                  ? { y: -16, scale: 1.07, rotate: 9, opacity: 0 }
                  : { y: 0, scale: 1 + p * 0.04, rotate: p * 5, opacity: 1 }
              }
              transition={isDragging ? dragTrans : { duration: 0.56, ease: SILK_EASE }}
              style={{
                filter: 'drop-shadow(0 8px 16px rgba(66, 46, 18, 0.34))',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute left-1/2 top-[48.5%] z-[40] h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 sm:h-[82px] sm:w-[82px]"
            >
              <img
                src="/images/champagne-classic/champagne-wax-seal-rgba.webp"
                alt=""
                draggable={false}
                className="h-full w-full select-none object-contain transition-transform duration-300 group-hover:scale-[1.06] group-active:scale-95"
              />
            </motion.div>

            {/* LAYER 6: WHISPER-LIGHT GOLDEN PETAL & SUNLIT DUST BURST ON UNSEAL */}
            {isUnsealing && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[48.5%] z-[45] h-0 w-0"
              >
                {releasePetals.map((pt, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0.4, rotate: 0, opacity: 0 }}
                    animate={{
                      x: pt.dx,
                      y: pt.dy,
                      scale: [0.4, 1, 0.72],
                      rotate: pt.rot,
                      opacity: [0, 0.92, 0],
                    }}
                    transition={{
                      duration: 1.15,
                      delay: pt.delay,
                      ease: SILK_EASE,
                    }}
                    style={{
                      width: `${pt.w}px`,
                      height: `${pt.h}px`,
                      backgroundColor: pt.color,
                      borderRadius: '68% 22% 68% 22%',
                      boxShadow: '0 2px 6px rgba(122, 88, 34, 0.18)',
                      willChange: 'transform, opacity',
                    }}
                    className="absolute -left-1 -top-1"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Minimalist Refined CTA Directly on Sunlit Cotton Paper */}
          <motion.div
            animate={
              isUnsealing
                ? { opacity: 0, y: 10 }
                : { opacity: 1, y: 0 }
            }
            transition={{ duration: 0.38, ease: SILK_EASE }}
            className="flex w-full flex-col items-center"
          >
            {renderPinField(false)}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              style={{
                minHeight: '44px',
                padding: '0 28px',
                border: '1px solid rgba(132, 98, 46, 0.55)',
                background: 'linear-gradient(135deg, #6B4E24 0%, #8F6D36 100%)',
                color: '#FFFDF7',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -10px rgba(78, 56, 22, 0.48)',
              }}
              className="cursor-pointer rounded-full transition duration-300 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
            >
              Chạm mở nơ lụa Champagne
            </button>
            <p className="mt-2 text-[9.5px] uppercase tracking-[0.22em] text-[#8E7043]">
              Chạm dấu sáp vàng hoặc vuốt nhẹ để mở thiệp
            </p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 4. T2T-004 (THIẾT KẾ MỚI) — TRÁP SƠN MÀI NHUNG ĐỎ & ẤN SONG HỶ NẮP LẬT 3D
  //    Imperial Crimson Velvet Lacquer Keepsake Box + Vertical 3D Lid Lift
  // =========================================================================
  if (architecture === 'cinema-velvet-doors') {
    const lidLift = isStarted ? 118 : Math.min(82, p * 80);
    const cardRise = isStarted ? -28 : -(p * 16);
    const claspAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const boxW = contained ? 262 : 308;
    const boxH = contained ? 314 : 368;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 50% 35%, #4A0E1A 0%, #2C060E 56%, #180207 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#FCECC8',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Subtle Brocade Silk Lattice */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(236,196,112,0.035) 0px, rgba(236,196,112,0.035) 1px, transparent 1px, transparent 18px), repeating-linear-gradient(-45deg, rgba(236,196,112,0.035) 0px, rgba(236,196,112,0.035) 1px, transparent 1px, transparent 18px)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {renderAmbientSparks('#F4D587')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#EBC878]/85">
            {isBirthday ? 'Hộp nhung hoàng gia' : 'Thiệp hỷ hoàng gia'}
          </p>

          {/* 3D Hinged Crimson Lacquer Keepsake Box */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${boxW}px`,
              height: `${boxH}px`,
              perspective: '1350px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Velvet Box Base Cavity */}
            <div
              style={{
                background: 'linear-gradient(160deg, #3A0812 0%, #220309 100%)',
                border: '1.5px solid rgba(226, 186, 102, 0.55)',
                boxShadow:
                  '0 28px 56px -14px rgba(0, 0, 0, 0.72), inset 0 0 28px rgba(0,0,0,0.65)',
              }}
              className="absolute inset-0 z-0 rounded-[8px]"
            />

            {/* ROYAL CREAM-GOLD INVITATION NESTLED INSIDE (RISES GRACEFULLY) */}
            <motion.div
              animate={{
                y: cardRise,
                scale: isStarted ? 1.04 : 0.95 + p * 0.04,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.85, delay: isStarted ? 0.95 : 0, ease: SILK_EASE }
              }
              style={{
                background: 'linear-gradient(180deg, #FFFBF1 0%, #F7EAD2 100%)',
                border: '1.5px solid #D4A84B',
                boxShadow: '0 14px 32px rgba(0,0,0,0.45)',
                willChange: 'transform',
              }}
              className="absolute inset-3 z-10 flex flex-col items-center justify-center rounded-[5px] px-5 py-6 text-center"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-[3px] border border-[#C69333]/55"
              />
              <span className="font-serif text-2xl font-bold text-[#9E1624]">
                {isBirthday ? '✦' : '囍'}
              </span>
              <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.28em] text-[#8E6520]">
                {isBirthday ? 'Happy Birthday' : 'Lễ Thành Hôn'}
              </p>
              <h2
                style={{
                  ...PLAYFAIR,
                  background:
                    'linear-gradient(125deg, #6E0F1D 0%, #A91B2D 50%, #7C5116 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
                className={`mt-2 font-semibold leading-tight ${
                  contained ? 'text-[23px]' : 'text-[28px]'
                }`}
              >
                {coupleLine}
              </h2>
              <div className="my-2.5 h-px w-12 bg-gradient-to-r from-transparent via-[#C69333] to-transparent" />
              <p
                style={CORMORANT}
                className="text-sm font-semibold tracking-[0.14em] text-[#4C1A20] sm:text-base"
              >
                {dottedDate}
              </p>
              <p style={LORA} className="mt-2 text-[11px] italic text-[#7B4B44]">
                {cleanGuest ? `Trân trọng kính mời ${cleanGuest}` : 'Trân trọng kính mời quý khách'}
              </p>
            </motion.div>

            {/* TOP-HINGED CRIMSON VELVET LACQUER LID (LIFTS UPWARD IN 3D) */}
            <motion.div
              animate={{
                rotateX: lidLift,
                opacity: isStarted ? 0.25 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.05, delay: isStarted ? 0.3 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: 'top center',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background:
                  'linear-gradient(148deg, #8F1B2F 0%, #6B0E1F 34%, #4B0714 70%, #2F030B 100%)',
                border: '1.5px solid #DFB664',
                boxShadow:
                  '0 6px 14px rgba(0,0,0,0.45), 0 24px 44px rgba(0,0,0,0.62), inset 0 1.5px 0 rgba(255,242,202,0.46), inset 0 -2px 8px rgba(0,0,0,0.45)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between overflow-hidden rounded-[8px] px-5 py-7 text-center"
            >
              {/* Ornate Corner Fretwork */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[4px] border border-[#E5BF6D]/45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[18px] rounded-[2px] border border-[#E5BF6D]/22"
              />
              {/* Top Gold Hinge Bar */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 8%, #E6C16E 30%, #FFF0BD 50%, #E6C16E 70%, transparent 92%)',
                }}
                className="absolute inset-x-0 top-0 h-[3px]"
              />

              <div className="relative z-10 mt-1">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#F2D58E]/80">
                  {isBirthday ? 'Royal Suite' : 'Trân Trọng Kính Mời'}
                </p>
                <p
                  style={CORMORANT}
                  className="mt-1 text-lg font-semibold text-[#FFF4D6] sm:text-xl"
                >
                  {coupleLine}
                </p>
              </div>

              {/* Sculpted Gold Song Hỷ Clasp Medallion */}
              <motion.div
                animate={{
                  opacity: claspAlpha,
                  scale: isStarted ? 0.72 : 1 - p * 0.2,
                }}
                transition={isDragging ? dragTrans : { duration: 0.9, ease: SILK_EASE }}
                style={{
                  background:
                    'radial-gradient(circle at 30% 26%, #FFF1BE 0%, #D9AE4E 48%, #8F6417 100%)',
                  boxShadow:
                    '0 10px 26px rgba(0,0,0,0.52), 0 0 24px rgba(242,208,128,0.38)',
                }}
                className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#FFF1C4]/80 sm:h-[88px] sm:w-[88px]"
              >
                <span
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #7C1426 0%, #480713 100%)',
                  }}
                  className="flex h-[62px] w-[62px] flex-col items-center justify-center rounded-full border border-[#F2D388]/75 text-[#FCE8B2] sm:h-[68px] sm:w-[68px]"
                >
                  {isBirthday ? (
                    <Cake className="h-6 w-6" />
                  ) : (
                    <span className="font-serif text-3xl font-bold leading-none">囍</span>
                  )}
                </span>
              </motion.div>

              <div className="relative z-10 mb-1">
                <p style={LORA} className="text-xs font-medium text-[#F6DFAA]/90">
                  {cleanGuest ? `Kính gửi ${cleanGuest}` : dottedDate}
                </p>
              </div>
            </motion.div>
          </div>

          <div className="flex w-full flex-col items-center">
            {renderPinField(true)}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              style={{
                minHeight: '48px',
                padding: '0 30px',
                background:
                  'linear-gradient(135deg, #D9AE4E 0%, #F5DA92 48%, #B5872D 100%)',
                color: '#34060F',
                fontSize: '12.5px',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 26px -8px rgba(226, 182, 86, 0.55)',
              }}
              className="cursor-pointer transition hover:brightness-105 active:scale-[0.98]"
            >
              Mở tráp hỷ
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 5. T2T-005 (THIẾT KẾ MỚI) — CUỐN THƯ LỤA NGỌC LỤC BẢO & TRỤC ĐỒNG CUỘN MỞ
  //    Emerald Silk Imperial Scroll with Twin Sculpted Antique-Bronze Rollers
  // =========================================================================
  if (architecture === 'cinema-botanical-iris') {
    const scrollOpenH = isStarted
      ? contained
        ? 276
        : 332
      : Math.round((contained ? 74 : 88) + p * (contained ? 150 : 180));
    const tieAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const scrollW = contained ? 268 : 316;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 50% 36%, #0F3E30 0%, #07241B 58%, #03130E 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#F4E5C1',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Subtle Botanical Shadow Framing */}
        <img
          src="/images/covers/floral-nordic-sage.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -left-14 -top-12 w-56 opacity-20 sm:w-72"
        />
        <img
          src="/images/covers/floral-nordic-sage.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -right-14 w-56 rotate-180 opacity-20 sm:w-72"
        />

        {renderAmbientSparks('#E8CF8E')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[370px] flex-col items-center gap-6"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#DFC484]/85">
            {isBirthday ? 'Cuốn thư ngọc lục bảo' : 'Cuốn thư hỷ sự'}
          </p>

          {/* TWIN-ROLLER IMPERIAL EMERALD SCROLL ASSEMBLY */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{ width: `${scrollW}px`, cursor: 'pointer' }}
            className="relative flex flex-col items-center"
          >
            {/* TOP SCULPTED ANTIQUE-BRONZE WOOD ROLLER */}
            <div className="relative z-30 flex w-full items-center">
              <div
                style={{
                  background:
                    'linear-gradient(180deg, #F6E0A6 0%, #B88D42 50%, #6D4E1B 100%)',
                }}
                className="h-5 w-4 shrink-0 rounded-l-full border-r border-[#553B11] shadow-md"
              />
              <div
                style={{
                  background:
                    'linear-gradient(180deg, #275F4C 0%, #103A2C 48%, #072219 100%)',
                  boxShadow:
                    '0 8px 18px rgba(0,0,0,0.52), inset 0 2px 3px rgba(240,212,140,0.35)',
                }}
                className="h-6 flex-1 border-y border-[#C7A056]/60"
              />
              <div
                style={{
                  background:
                    'linear-gradient(180deg, #F6E0A6 0%, #B88D42 50%, #6D4E1B 100%)',
                }}
                className="h-5 w-4 shrink-0 rounded-r-full border-l border-[#553B11] shadow-md"
              />
            </div>

            {/* UNROLLING LUMINOUS SILK-PARCHMENT BODY */}
            <motion.div
              animate={{ height: scrollOpenH }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.15, delay: isStarted ? 0.35 : 0, ease: SILK_EASE }
              }
              style={{
                width: '86%',
                background:
                  'linear-gradient(180deg, #EFE5CE 0%, #FBF7EC 18%, #FBF7EC 82%, #EAE0C8 100%)',
                borderLeft: '2px solid #C59F54',
                borderRight: '2px solid #C59F54',
                boxShadow:
                  '0 18px 36px rgba(0,0,0,0.48), inset 0 12px 18px -10px rgba(7,34,25,0.28), inset 0 -12px 18px -10px rgba(7,34,25,0.28)',
                willChange: 'height',
              }}
              className="relative z-10 flex flex-col items-center justify-center overflow-hidden px-5 text-center"
            >
              {/* Inner Emerald-Gold Scroll Border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 border border-[#0E4A38]/28"
              />

              {/* REVEALED INVITATION CONTENT INSIDE SCROLL */}
              <motion.div
                animate={{
                  opacity: isStarted ? 1 : Math.max(0, (p - 0.15) * 1.25),
                  scale: isStarted ? 1 : 0.94 + p * 0.06,
                }}
                transition={
                  isDragging
                    ? dragTrans
                    : { duration: 1.45, delay: isStarted ? 0.75 : 0, ease: SILK_EASE }
                }
                className="relative z-10 flex flex-col items-center py-4"
              >
                <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#175943]">
                  {isBirthday ? 'Emerald Keepsake' : 'Trân Trọng Kính Mời'}
                </p>

                {coverPhoto && (
                  <div className="my-2.5 h-16 w-16 overflow-hidden rounded-full border-2 border-[#C59F54] p-0.5 shadow-sm sm:h-[72px] sm:w-[72px]">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-full object-cover object-top"
                    />
                  </div>
                )}

                <h2
                  style={{
                    ...PLAYFAIR,
                    background:
                      'linear-gradient(125deg, #0D4433 0%, #1F6851 45%, #8D6A27 100%)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                  className={`font-semibold leading-tight ${
                    contained ? 'text-[22px]' : 'text-[26px]'
                  }`}
                >
                  {coupleLine}
                </h2>

                <div className="my-2 flex items-center gap-2">
                  <span className="h-px w-8 bg-[#C59F54]/70" />
                  <span className="text-[10px] text-[#9A742E]">❖</span>
                  <span className="h-px w-8 bg-[#C59F54]/70" />
                </div>

                <p
                  style={CORMORANT}
                  className="text-sm font-semibold tracking-[0.14em] text-[#164234] sm:text-base"
                >
                  {dottedDate}
                </p>
                <p style={LORA} className="mt-1.5 text-[11px] italic text-[#3F6356]">
                  {cleanGuest ? `Kính gửi ${cleanGuest}` : 'Đến chung vui cùng hai gia đình'}
                </p>
              </motion.div>

              {/* SEALED CENTER SILK TIE-BAND & BRONZE MONOGRAM PENDANT (FADES AS SCROLL UNROLLS) */}
              <motion.div
                animate={{ opacity: tieAlpha, scale: isStarted ? 0.7 : 1 - p * 0.25 }}
                transition={isDragging ? dragTrans : { duration: 0.9, ease: SILK_EASE }}
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
              >
                <div
                  style={{
                    background:
                      'linear-gradient(90deg, #0B3A2C 0%, #1B604A 50%, #0B3A2C 100%)',
                    borderTop: '1px solid #DFBE74',
                    borderBottom: '1px solid #DFBE74',
                  }}
                  className="flex h-11 w-full items-center justify-center shadow-md"
                >
                  <div
                    style={{
                      background:
                        'radial-gradient(circle at 30% 28%, #FAF0CE 0%, #C89F4E 54%, #7A581B 100%)',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.42)',
                    }}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FFF4D1]/80"
                  >
                    <span
                      style={CORMORANT}
                      className="text-sm font-bold italic text-[#2B1D07]"
                    >
                      {sealText}
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* BOTTOM SCULPTED ANTIQUE-BRONZE WOOD ROLLER */}
            <div className="relative z-30 flex w-full items-center">
              <div
                style={{
                  background:
                    'linear-gradient(180deg, #F6E0A6 0%, #B88D42 50%, #6D4E1B 100%)',
                }}
                className="h-5 w-4 shrink-0 rounded-l-full border-r border-[#553B11] shadow-md"
              />
              <div
                style={{
                  background:
                    'linear-gradient(180deg, #275F4C 0%, #103A2C 48%, #072219 100%)',
                  boxShadow:
                    '0 10px 22px rgba(0,0,0,0.58), inset 0 2px 3px rgba(240,212,140,0.35)',
                }}
                className="h-6 flex-1 border-y border-[#C7A056]/60"
              />
              <div
                style={{
                  background:
                    'linear-gradient(180deg, #F6E0A6 0%, #B88D42 50%, #6D4E1B 100%)',
                }}
                className="h-5 w-4 shrink-0 rounded-r-full border-l border-[#553B11] shadow-md"
              />
            </div>
          </div>

          <div className="flex w-full flex-col items-center">
            {renderPinField(true)}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              style={{
                minHeight: '48px',
                padding: '0 30px',
                background:
                  'linear-gradient(135deg, #CFA653 0%, #F1D996 50%, #A98033 100%)',
                color: '#06261C',
                fontSize: '12.5px',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -8px rgba(212, 174, 92, 0.45)',
              }}
              className="cursor-pointer transition hover:brightness-105 active:scale-[0.98]"
            >
              Mở cuốn thư
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 7. T2T-007 (HIỆN ĐẠI 01) — XÉ MÉP RĂNG CƯA TÚI PHIM 35MM & RÚT DẢI ẢNH
  //    Tactile Matte Film Keepsake Pouch + Perforated Tear-Strip + Rising 35mm Print
  // =========================================================================
  if (architecture === 'cinema-film-cassette') {
    const tearX = isStarted ? 118 : p * 92;
    const tearRotate = isStarted ? 7 : p * 5;
    const tearOpacity = isStarted ? 0 : Math.max(0, 1 - p * 0.9);
    const filmRise = isStarted ? (contained ? -112 : -134) : -(p * 78);
    const pouchW = contained ? 280 : 326;
    const pouchH = contained ? 210 : 242;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 50% 34%, #EBE4D9 0%, #DDD4C6 58%, #CFC5B5 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#1C1B19',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Subtle 35mm Darkroom Margin Sprockets */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-22"
          fill="none"
        >
          <defs>
            <pattern id="film-stage-rail" width="18" height="32" patternUnits="userSpaceOnUse">
              <rect x="4" y="8" width="8" height="12" rx="1.5" stroke="#8C6D58" strokeWidth="0.9" />
            </pattern>
          </defs>
          <rect x="8" y="0" width="18" height="100%" fill="url(#film-stage-rail)" />
          <rect x="calc(100% - 26px)" y="0" width="18" height="100%" fill="url(#film-stage-rail)" />
        </svg>

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-6"
        >
          <div className="flex items-center gap-2.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#6E5F53]">
            <span>35MM ARCHIVE</span>
            <span className="h-1 w-1 rounded-full bg-[#C85A3A]" />
            <span>{shortDate}</span>
          </div>

          {/* 35mm FILM KEEPSAKE POUCH ASSEMBLY */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${pouchW}px`,
              height: `${pouchH}px`,
              marginTop: contained ? '68px' : '96px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Pouch Back Wall */}
            <div
              style={{
                background: 'linear-gradient(180deg, #252320 0%, #171614 100%)',
                boxShadow: '0 22px 44px -16px rgba(24, 20, 16, 0.56)',
              }}
              className="absolute inset-0 z-0 rounded-b-[10px] rounded-t-[4px]"
            />

            {/* RISING 35MM FILM CONTACT-SHEET INVITATION PRINT */}
            <motion.div
              animate={{ y: filmRise }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.65 : 0, ease: SILK_EASE }
              }
              style={{
                left: '14px',
                right: '14px',
                top: '14px',
                height: contained ? '186px' : '214px',
                background: '#1C1B19',
                border: '1px solid rgba(230, 184, 156, 0.3)',
                boxShadow: '0 10px 26px rgba(0, 0, 0, 0.42)',
                willChange: 'transform',
              }}
              className="absolute z-10 flex items-center gap-3 overflow-hidden rounded-[6px] px-4 py-3 text-left text-[#F7F4EE]"
            >
              {/* Sprocket holes top & bottom of film print */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 top-1.5 flex justify-between opacity-55"
              >
                {Array.from({ length: 10 }).map((_, idx) => (
                  <span key={idx} className="h-1.5 w-2.5 rounded-[1px] bg-[#E5DDD1]/75" />
                ))}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 bottom-1.5 flex justify-between opacity-55"
              >
                {Array.from({ length: 10 }).map((_, idx) => (
                  <span key={idx} className="h-1.5 w-2.5 rounded-[1px] bg-[#E5DDD1]/75" />
                ))}
              </div>

              {/* Photo Frame Inside Film Strip */}
              <div className="relative z-10 h-[126px] w-[92px] shrink-0 overflow-hidden rounded-[3px] border border-white/15 bg-[#2B2825] sm:h-[146px] sm:w-[106px]">
                {coverPhoto ? (
                  <img
                    src={coverPhoto}
                    alt={fullCoupleLine}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#E6B89C]">
                    <Heart className="h-5 w-5" />
                  </div>
                )}
              </div>

              {/* Film Frame Typography */}
              <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-center">
                <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.24em] text-[#E88D6B]">
                  EXP 24A · LOVE
                </span>
                <h2
                  style={CORMORANT}
                  className={`mt-1 font-semibold leading-[1.12] text-[#FAF6EF] ${
                    contained ? 'text-xl' : 'text-2xl'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p className="mt-1.5 font-mono text-[10.5px] tracking-[0.14em] text-[#E6D9C7]">
                  {dottedDate}
                </p>
                <p style={LORA} className="mt-1.5 line-clamp-2 text-[10.5px] italic text-[#C5B9AA]">
                  {cleanGuest ? `Kính mời ${cleanGuest}` : 'Mời bạn đến chung vui'}
                </p>
              </div>
            </motion.div>

            {/* FRONT MATTE CREAM-PAPER POUCH POCKET (STAYS BELOW TEAR LINE) */}
            <div
              style={{
                top: '36px',
                background: 'linear-gradient(180deg, #FBF8F2 0%, #EFE8DC 100%)',
                border: '1px solid #CBBCA6',
                boxShadow: 'inset 0 6px 14px -10px rgba(28, 27, 25, 0.25)',
              }}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col justify-between rounded-b-[10px] px-5 py-4"
            >
              <div className="flex items-center justify-between border-b border-[#1C1B19]/12 pb-2 font-mono text-[8.5px] font-bold uppercase tracking-[0.22em] text-[#7D6E60]">
                <span>KODAK · WEDDING 400</span>
                <span className="text-[#C85A3A]">ISO 400</span>
              </div>

              <div className="my-auto py-2 text-center">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.26em] text-[#8E7F72]">
                  {isBirthday ? 'Birthday Film Pack' : 'Wedding Film Pack'}
                </p>
                <p
                  style={CORMORANT}
                  className="mt-1 truncate text-xl font-semibold text-[#1C1B19] sm:text-2xl"
                >
                  {cleanGuest ? `Kính gửi ${cleanGuest}` : coupleLine}
                </p>
              </div>

              <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.2em] text-[#8E7F72]">
                <span>NO. 001 / 2027</span>
                <span>DEVELOP WITH LOVE</span>
              </div>
            </div>

            {/* TOP PERFORATED TERRACOTTA TEAR-STRIP (ZIPS SMOOTHLY TO THE RIGHT) */}
            <motion.div
              animate={{
                x: `${tearX}%`,
                rotate: tearRotate,
                opacity: tearOpacity,
              }}
              transition={isDragging ? dragTrans : { duration: 1.05, ease: SILK_EASE }}
              style={{
                height: '38px',
                background: 'linear-gradient(135deg, #D26544 0%, #B84A2C 100%)',
                border: '1px solid #9F3E23',
                boxShadow: '0 4px 12px rgba(28, 27, 25, 0.24)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between rounded-t-[6px] px-4 text-[#FFF7F2]"
            >
              <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.22em]">
                <Scissors className="h-3.5 w-3.5" />
                <span>XÉ MỞ TẠI ĐÂY</span>
              </div>
              <span className="font-mono text-[10px] font-bold tracking-[0.2em]">▸▸▸</span>
              {/* Perforated tear dashes along bottom seam */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2 -bottom-[1px] border-b-2 border-dashed border-[#FBF8F2]/85"
              />
            </motion.div>
          </div>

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
                minHeight: '48px',
                padding: '0 30px',
                background: '#1C1B19',
                color: '#FAF6EF',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -10px rgba(28, 27, 25, 0.52)',
              }}
              className="cursor-pointer rounded-full transition hover:bg-[#C85A3A] active:scale-[0.98]"
            >
              Xé mở cuộn phim
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 8. T2T-008 (HIỆN ĐẠI 02) — MỞ BÌA HỘ CHIẾU & RÚT THẺ BOARDING PASS
  //    Cobalt Coastal Passport Folder + 3D Left Hinge + Rising Boarding Pass
  // =========================================================================
  if (architecture === 'cinema-boarding-sleeve') {
    const coverSwing = isStarted ? -136 : -(Math.min(92, p * 92));
    const ticketRise = isStarted ? (contained ? -44 : -56) : -(p * 30);
    const claspAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const folderW = contained ? 252 : 292;
    const folderH = contained ? 314 : 362;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 38% 28%, #E5EFFB 0%, #D2E2F6 58%, #BFD4EE 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#0F234A',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Minimalist Architectural Coastal Wave Contours */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          fill="none"
        >
          {[140, 162, 460, 482, 740, 762].map((y, idx) => (
            <path
              key={idx}
              d={`M-20 ${y} C 160 ${y - 45}, 320 ${y + 45}, 620 ${y - 18}`}
              stroke="#4B80DC"
              strokeWidth={idx % 2 === 0 ? '1.3' : '0.8'}
              strokeOpacity="0.48"
            />
          ))}
        </svg>

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-5"
        >
          <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#28519A]">
            <Plane className="h-3.5 w-3.5" />
            <span>LOVE AIRLINES · BOARDING</span>
          </div>

          {/* 3D COBALT PASSPORT FOLDER & BOARDING PASS ASSEMBLY */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${folderW}px`,
              height: `${folderH}px`,
              perspective: '1350px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Inside Back Folder Spine */}
            <div
              style={{
                background: 'linear-gradient(160deg, #163C8C 0%, #0E2861 100%)',
                boxShadow: '0 26px 50px -18px rgba(15, 35, 74, 0.5)',
              }}
              className="absolute inset-0 z-0 rounded-[12px]"
            />

            {/* RISING CRISP WHITE BOARDING PASS INVITATION TICKET */}
            <motion.div
              animate={{
                y: ticketRise,
                scale: isStarted ? 1.04 : 0.96 + p * 0.04,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.85 : 0, ease: SILK_EASE }
              }
              style={{
                background: '#FFFFFF',
                border: '1px solid #C5DAFA',
                boxShadow: '0 14px 32px -12px rgba(15, 35, 74, 0.34)',
                willChange: 'transform',
              }}
              className="absolute inset-3 z-10 flex flex-col justify-between overflow-hidden rounded-[9px] p-4 text-left"
            >
              {/* Boarding Pass Header Strip */}
              <div className="flex items-center justify-between border-b border-dashed border-[#93C5FD] pb-2.5">
                <div>
                  <p className="font-mono text-[8px] font-bold uppercase tracking-[0.24em] text-[#1E4DB7]">
                    BOARDING PASS
                  </p>
                  <p className="font-mono text-[10px] font-bold text-[#0F234A]">
                    FLT 2027 · SEAT 01A
                  </p>
                </div>
                <Plane className="h-4 w-4 text-[#1E4DB7]" />
              </div>

              {/* Couple Photo + Names */}
              <div className="my-2 flex flex-col items-center text-center">
                {coverPhoto && (
                  <div className="mb-2.5 h-20 w-20 overflow-hidden rounded-full border-2 border-[#BFDBFE] p-0.5 shadow-xs sm:h-24 sm:w-24">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-full object-cover object-top"
                    />
                  </div>
                )}
                <h2
                  style={CORMORANT}
                  className={`font-bold leading-tight text-[#0F234A] ${
                    contained ? 'text-2xl' : 'text-[27px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p className="mt-1 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#1E4DB7]">
                  {dottedDate}
                </p>
                <p style={LORA} className="mt-1 text-[11px] italic text-[#526B94]">
                  {cleanGuest ? `Hành khách: ${cleanGuest}` : 'Hành khách danh dự'}
                </p>
              </div>

              {/* Minimalist Ticket Barcode Footer */}
              <div className="border-t border-dashed border-[#93C5FD] pt-2">
                <div className="flex h-5 items-end justify-between gap-[2px] opacity-75">
                  {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1].map(
                    (w, i) => (
                      <span
                        key={i}
                        style={{ width: `${w * 2}px` }}
                        className="h-full bg-[#0F234A]"
                      />
                    )
                  )}
                </div>
              </div>
            </motion.div>

            {/* INNER DIAGONAL POCKET LIP (HOLDS BOARDING PASS REALISTICALLY) */}
            <div
              aria-hidden="true"
              style={{
                clipPath: 'polygon(0 32%, 100% 0, 100% 100%, 0 100%)',
                background: 'linear-gradient(160deg, #1E4DB7 0%, #143683 100%)',
              }}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-15 h-[36%] rounded-b-[12px] opacity-95"
            />

            {/* FRONT HINGED COBALT PASSPORT COVER (SWINGS OPEN LEFTWARD IN 3D) */}
            <motion.div
              animate={{
                rotateY: coverSwing,
                opacity: isStarted ? 0.16 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.3 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: 'left center',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background: 'linear-gradient(155deg, #1F51BE 0%, #153B8E 56%, #0D2761 100%)',
                border: '1px solid rgba(191, 219, 254, 0.35)',
                boxShadow:
                  '0 18px 34px rgba(13, 39, 97, 0.45), inset 0 1px 0 rgba(255,255,255,0.22)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between rounded-[12px] px-5 py-7 text-center text-white"
            >
              <div className="pointer-events-none absolute inset-3 rounded-[8px] border border-[#BFDBFE]/28" />

              <div className="relative z-10">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.34em] text-[#BFDBFE]">
                  {isBirthday ? 'PARTY PASSPORT' : 'WEDDING PASSPORT'}
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#DBEAFE]/50 bg-white/10 backdrop-blur-xs">
                  <Plane className="h-8 w-8 text-[#F5E6C8]" />
                </div>
                <p
                  style={CORMORANT}
                  className="mt-4 text-2xl font-semibold tracking-wide text-white"
                >
                  {coupleLine}
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.24em] text-[#BFDBFE]">
                  {dottedDate}
                </p>
              </div>

              <div className="relative z-10">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.24em] text-[#BFDBFE]/80">
                  {cleanGuest ? `FOR ${cleanGuest}` : 'FIRST CLASS INVITATION'}
                </p>
              </div>

              {/* Right Magnetic Snap Clasp Tab */}
              <motion.div
                animate={{ opacity: claspAlpha, x: isStarted ? 14 : p * 10 }}
                transition={isDragging ? dragTrans : { duration: 0.75, ease: SILK_EASE }}
                style={{
                  background: 'linear-gradient(180deg, #E5D3B3 0%, #C7A974 100%)',
                  boxShadow: '-3px 4px 12px rgba(0,0,0,0.3)',
                }}
                className="absolute -right-2.5 top-1/2 flex h-11 w-6 -translate-y-1/2 items-center justify-center rounded-r-full text-[9px] font-bold text-[#0F234A]"
              >
                ●
              </motion.div>
            </motion.div>
          </div>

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
                minHeight: '48px',
                padding: '0 30px',
                background: '#1E4DB7',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -10px rgba(30, 77, 183, 0.55)',
              }}
              className="cursor-pointer rounded-full transition hover:bg-[#173D93] active:scale-[0.98]"
            >
              Rút vé lên khoang
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 9. T2T-009 (HIỆN ĐẠI 03) — RÚT & XOAY ĐĨA THAN LP TỪ VỎ ALBUM CƯỚI
  //    Square Indie Vinyl Album Jacket + Spinning Grooved 12-inch LP Disc
  // =========================================================================
  if (architecture === 'cinema-vinyl-sleeve') {
    const discX = isStarted ? (contained ? 92 : 114) : 26 + p * 68;
    const discRotate = isStarted ? 220 : p * 120;
    const jacketX = isStarted ? (contained ? -34 : -44) : -(p * 24);
    const stickerAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const jacketSize = contained ? 214 : 254;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 50% 34%, #ECEAF6 0%, #DDD8EC 58%, #CDC6E2 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#1E1B2E',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Subtle Concentric Vinyl Soundwave Rings on Tabletop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-32"
          fill="none"
        >
          {[110, 175, 240, 305, 370].map((r, i) => (
            <circle
              key={i}
              cx="300"
              cy="430"
              r={r}
              stroke="#7C6FA6"
              strokeWidth="0.9"
              strokeOpacity={0.5 - i * 0.07}
              strokeDasharray={i === 2 ? '6 8' : undefined}
            />
          ))}
        </svg>

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[380px] flex-col items-center gap-6"
        >
          <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#5B4D8E]">
            <Disc3 className="h-3.5 w-3.5" />
            <span>LIMITED LP · SIDE A</span>
          </div>

          {/* VINYL ALBUM JACKET + SLIDING SPINNING 12" RECORD ASSEMBLY */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${jacketSize}px`,
              height: `${jacketSize}px`,
              cursor: 'pointer',
            }}
            className="relative flex items-center justify-center"
          >
            {/* SLIDING & SPINNING GLOSSY GROOVED BLACK VINYL LP DISC */}
            <motion.div
              animate={{
                x: discX,
                rotate: discRotate,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.2, delay: isStarted ? 0.25 : 0, ease: SILK_EASE }
              }
              style={{
                width: `${jacketSize - 10}px`,
                height: `${jacketSize - 10}px`,
                background:
                  'repeating-radial-gradient(circle at 50% 50%, #151320 0px, #151320 2px, #25203A 3px, #12101C 5px)',
                boxShadow: '0 18px 38px rgba(24, 19, 44, 0.45)',
                willChange: 'transform',
              }}
              className="pointer-events-none absolute z-10 flex items-center justify-center rounded-full border border-white/12"
            >
              {/* Glossy Vinyl Light Specular Sheen */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.16) 24deg, transparent 55deg, transparent 180deg, rgba(255,255,255,0.12) 206deg, transparent 240deg)',
                }}
                className="pointer-events-none absolute inset-0 rounded-full"
              />

              {/* Custom Lilac-Gold Center Record Label */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #B9AEE4 0%, #7C6BB5 55%, #4D3F82 100%)',
                }}
                className="relative flex h-[38%] w-[38%] flex-col items-center justify-center rounded-full border-2 border-white/45 text-center text-white shadow-inner"
              >
                <span className="font-mono text-[6.5px] font-bold uppercase tracking-[0.2em] opacity-90">
                  33 RPM
                </span>
                <span style={CORMORANT} className="text-sm font-bold italic leading-none">
                  {sealText}
                </span>
                <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#151320] ring-1 ring-white/40" />
              </div>
            </motion.div>

            {/* FRONT SQUARE MATTE GALLERY ALBUM JACKET */}
            <motion.div
              animate={{
                x: jacketX,
                rotate: isStarted ? -2 : -(p * 1.2),
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.05, delay: isStarted ? 0.25 : 0, ease: SILK_EASE }
              }
              style={{
                background: 'linear-gradient(160deg, #FFFFFF 0%, #F3F0FA 100%)',
                border: '1px solid #C9C0E3',
                boxShadow: '0 22px 44px -16px rgba(30, 27, 46, 0.38)',
                willChange: 'transform',
              }}
              className="relative z-20 flex h-full w-full flex-col justify-between overflow-hidden rounded-[10px] p-3 text-left"
            >
              {/* Album Cover Photo */}
              <div className="relative h-[68%] w-full overflow-hidden rounded-[6px] bg-[#E8E4F3]">
                {coverPhoto ? (
                  <img
                    src={coverPhoto}
                    alt={fullCoupleLine}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#6B5CA5]">
                    <Disc3 className="h-8 w-8" />
                  </div>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-[#1E1B2E]/78 px-2 py-0.5 font-mono text-[7.5px] font-bold uppercase tracking-[0.2em] text-[#EAE4FB] backdrop-blur-xs">
                  TRACK 01 · FOREVER
                </span>
              </div>

              {/* Sleeve Bottom Liner Notes */}
              <div className="pt-2">
                <p
                  style={CORMORANT}
                  className={`truncate font-bold leading-tight text-[#1E1B2E] ${
                    contained ? 'text-lg' : 'text-xl'
                  }`}
                >
                  {coupleLine}
                </p>
                <div className="mt-0.5 flex items-center justify-between font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#6B5CA5]">
                  <span className="truncate pr-2">
                    {cleanGuest ? `FOR ${cleanGuest}` : 'WEDDING EDITION'}
                  </span>
                  <span className="shrink-0 text-[#1E1B2E]">{shortDate}</span>
                </div>
              </div>

              {/* Peelable Right Hype Sticker */}
              <motion.div
                animate={{
                  opacity: stickerAlpha,
                  y: isStarted ? -14 : -(p * 8),
                  rotate: isStarted ? 12 : 4,
                }}
                transition={isDragging ? dragTrans : { duration: 0.85, ease: SILK_EASE }}
                style={{
                  background: 'linear-gradient(135deg, #6B5CA5 0%, #8E7EC7 100%)',
                }}
                className="pointer-events-none absolute right-2 top-2 z-30 rounded-full px-2.5 py-1 font-mono text-[7.5px] font-bold uppercase tracking-[0.18em] text-white shadow-md"
              >
                PLAY ▶
              </motion.div>
            </motion.div>
          </div>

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
                minHeight: '48px',
                padding: '0 30px',
                background: '#1E1B2E',
                color: '#F6F5FA',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -10px rgba(30, 27, 46, 0.5)',
              }}
              className="cursor-pointer rounded-full transition hover:bg-[#6B5CA5] active:scale-[0.98]"
            >
              Rút đĩa than phát nhạc
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 10. T2T-011 (KÍNH MỜ SƯƠNG HỒNG) — HỘP PHA LÊ KÍNH MỜ & KHÓA TRÁI TIM TRƯỢT LÊN
  //     Crystal-Frosted Acrylic Keepsake Case + Rotating Rose-Gold Heart Turn-Clasp
  // =========================================================================
  if (architecture === 'cinema-acrylic-locket') {
    const claspRotate = isStarted ? 90 : p * 90;
    const claspAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.4);
    const glassSlideY = isStarted ? -96 : -(p * 62);
    const glassTiltX = isStarted ? 16 : p * 10;
    const caseW = contained ? 256 : 298;
    const caseH = contained ? 314 : 362;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 46% 32%, #F9ECF0 0%, #EEDCE2 56%, #E2C9D2 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#45242D',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Dreamy Soft-Focus Couple Photo Atmosphere Behind Tabletop */}
        {coverPhoto && (
          <img
            src={coverPhoto}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-22 blur-[6px]"
          />
        )}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(255,250,252,0.58) 0%, rgba(235,212,220,0.82) 80%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {renderAmbientSparks('#F7CBD6')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8E4B5D]">
            {isBirthday ? 'Hộp pha lê kỷ niệm' : 'Hộp kính pha lê sương hồng'}
          </p>

          {/* CRYSTAL ACRYLIC SLIDING DISPLAY CASE */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${caseW}px`,
              height: `${caseH}px`,
              perspective: '1300px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Outer Rose-Gold Brushed Metal Frame Tray */}
            <div
              style={{
                background: 'linear-gradient(155deg, #FFF9FA 0%, #F7E8EC 100%)',
                border: '2px solid rgba(255, 255, 255, 0.85)',
                boxShadow:
                  '0 26px 56px -18px rgba(102, 46, 62, 0.36), inset 0 0 0 1px rgba(196, 132, 148, 0.38)',
              }}
              className="absolute inset-0 z-0 rounded-[20px]"
            />

            {/* RECESSED BLUSH-PEARL INVITATION REVEALED AS CRYSTAL PANE SLIDES UP */}
            <motion.div
              animate={{
                scale: isStarted ? 1.04 : 0.96 + p * 0.04,
                y: isStarted ? -6 : 0,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.75 : 0, ease: SILK_EASE }
              }
              className="absolute inset-3 z-10 flex flex-col items-center justify-between overflow-hidden rounded-[14px] border border-[#E7BAC6]/65 bg-white/92 px-5 py-5 text-center shadow-inner"
            >
              <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#A85568]">
                {isBirthday ? 'Crystal Edition' : 'Save The Date'}
              </span>

              <div className="flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-3 h-24 w-20 overflow-hidden rounded-t-full border-2 border-[#E7BAC6] bg-[#FFF7F8] p-0.5 shadow-sm sm:h-28 sm:w-24">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-t-full object-cover object-top"
                    />
                  </div>
                )}
                <h2
                  style={{
                    ...PLAYFAIR,
                    color: '#45242D',
                  }}
                  className={`italic leading-tight ${contained ? 'text-2xl' : 'text-[27px]'}`}
                >
                  {coupleLine}
                </h2>
                <div className="my-2 flex items-center gap-2">
                  <span className="h-px w-8 bg-[#DDAAB6]" />
                  <span className="text-[10px] text-[#B56576]">✦</span>
                  <span className="h-px w-8 bg-[#DDAAB6]" />
                </div>
                <p
                  style={CORMORANT}
                  className="text-sm font-semibold tracking-[0.16em] text-[#6B3B48] sm:text-base"
                >
                  {dottedDate}
                </p>
              </div>

              <p style={LORA} className="text-[11px] italic text-[#8A5C68]">
                {cleanGuest ? `Trân trọng kính mời ${cleanGuest}` : 'Trân trọng kính mời quý khách'}
              </p>
            </motion.div>

            {/* SLIDING FROSTED CRYSTAL ACRYLIC FRONT PANE (GLIDES UPWARD LIKE A MUSEUM CASE) */}
            <motion.div
              animate={{
                y: `${glassSlideY}%`,
                rotateX: glassTiltX,
                opacity: isStarted ? 0.08 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.05, delay: isStarted ? 0.35 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: 'top center',
                background:
                  'linear-gradient(145deg, rgba(255,255,255,0.72) 0%, rgba(252,238,243,0.62) 52%, rgba(246,225,232,0.74) 100%)',
                border: '1.5px solid rgba(255, 255, 255, 0.9)',
                boxShadow:
                  '0 14px 32px rgba(102, 46, 62, 0.16), inset 0 2px 6px rgba(255,255,255,0.85)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between overflow-hidden rounded-[20px] px-5 py-7 text-center backdrop-blur-[9px]"
            >
              {/* Specular Diagonal Glass Reflection */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.12) 28%, transparent 52%, rgba(255,255,255,0.22) 100%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              <div className="relative z-10">
                <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#9A5164]">
                  {isBirthday ? 'Acrylic Keepsake' : 'Trân Trọng Kính Mời'}
                </p>
                <div className="mx-auto mt-2.5 flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-[#C78596] bg-white/55">
                  <span style={CORMORANT} className="text-base font-semibold italic text-[#7B3B4C]">
                    {sealText}
                  </span>
                </div>
              </div>

              <div className="relative z-10">
                <p
                  style={GREAT_VIBES}
                  className={`text-[#5E2B39] ${contained ? 'text-3xl' : 'text-[34px]'}`}
                >
                  {coupleLine}
                </p>
                <p style={LORA} className="mt-1 text-xs font-medium text-[#8B5261]">
                  {cleanGuest ? `Kính gửi ${cleanGuest}` : dottedDate}
                </p>
              </div>

              {/* Rotating Rose-Gold Heart Turn-Clasp at Bottom of Acrylic Lid */}
              <motion.div
                animate={{
                  rotate: claspRotate,
                  opacity: claspAlpha,
                  scale: isStarted ? 0.65 : 1 - p * 0.2,
                }}
                transition={isDragging ? dragTrans : { duration: 0.9, ease: SILK_EASE }}
                style={{
                  background:
                    'linear-gradient(135deg, #F5CFD7 0%, #C87B8C 52%, #924557 100%)',
                  boxShadow:
                    '0 8px 20px rgba(128, 56, 74, 0.36), inset 0 1px 3px rgba(255,255,255,0.75)',
                }}
                className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/85 text-white"
              >
                <Heart className="h-5 w-5 fill-current" />
              </motion.div>
            </motion.div>
          </div>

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
                minHeight: '48px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #A85568 0%, #C77486 100%)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -8px rgba(168, 85, 104, 0.5)',
              }}
              className="cursor-pointer rounded-full transition hover:brightness-105 active:scale-[0.98]"
            >
              Mở hộp pha lê
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 11. T2T-012 (KÍNH MỜ RỪNG THÔNG) — CỬA SỔ VÒM BIỆT THỰ ĐÀ LẠT MỞ ĐÔI CHỚP KÍNH
  //     French-Villa Arched Conservatory Window + Twin Lattice Glass Shutters + Brass Lever
  // =========================================================================
  if (architecture === 'cinema-atelier-window') {
    const shutterSwing = isStarted ? 130 : Math.min(92, p * 92);
    const leverRotate = isStarted ? -48 : -(p * 42);
    const leverAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.4);
    const winW = contained ? 256 : 298;
    const winH = contained ? 326 : 378;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 50% 28%, #DCE8E0 0%, #C5D7CB 56%, #B1C8B9 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#1A3026',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Subtle Pine-Forest Soft Atmosphere Behind Window Frame */}
        {coverPhoto && (
          <img
            src={coverPhoto}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20 blur-[6px]"
          />
        )}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(240,248,243,0.52) 0%, rgba(188,210,196,0.82) 82%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {renderAmbientSparks('#E8DFB8')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#2F5240]">
            {isBirthday ? 'Cửa sổ vườn thông' : 'Cửa sổ nắng rừng thông'}
          </p>

          {/* ARCHED FRENCH-VILLA CONSERVATORY WINDOW */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${winW}px`,
              height: `${winH}px`,
              perspective: '1350px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Outer Arched Timber Frame Shell */}
            <div
              style={{
                background: 'linear-gradient(160deg, #2E5241 0%, #1C372A 100%)',
                boxShadow:
                  '0 28px 54px -18px rgba(20, 42, 32, 0.52), inset 0 1px 0 rgba(255,255,255,0.22)',
              }}
              className="absolute inset-0 z-0 rounded-t-full rounded-b-[14px] p-[9px]"
            >
              {/* SUNLIT INTERIOR ARCH REVEALED AS BOTH GLASS SHUTTERS SWING OUT */}
              <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden rounded-t-full rounded-b-[8px] bg-[#F5FAF6] text-center">
                {coverPhoto && (
                  <img
                    src={coverPhoto}
                    alt={fullCoupleLine}
                    className="wedding-photo-vivid absolute inset-0 h-full w-full object-cover object-top"
                  />
                )}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(24,48,36,0.12) 0%, rgba(24,48,36,0.18) 52%, rgba(16,34,25,0.78) 100%)',
                  }}
                  className="pointer-events-none absolute inset-0"
                />
                <motion.div
                  animate={{
                    opacity: isStarted ? 1 : 0.25 + p * 0.75,
                    y: isStarted ? 0 : 12,
                  }}
                  transition={
                    isDragging
                      ? dragTrans
                      : { duration: 1.5, delay: isStarted ? 0.65 : 0, ease: SILK_EASE }
                  }
                  className="relative z-10 px-4 pb-5 text-white"
                >
                  <p className="text-[8.5px] font-semibold uppercase tracking-[0.3em] text-[#E6DAB2]">
                    {cleanGuest ? `Kính mời ${cleanGuest}` : 'Dalat Pine Garden'}
                  </p>
                  <h2
                    style={PLAYFAIR}
                    className={`mt-1 italic leading-tight text-white drop-shadow ${
                      contained ? 'text-2xl' : 'text-[27px]'
                    }`}
                  >
                    {coupleLine}
                  </h2>
                  <p
                    style={CORMORANT}
                    className="mt-1 text-sm font-semibold tracking-[0.18em] text-[#F1E7C8]"
                  >
                    {dottedDate}
                  </p>
                </motion.div>
              </div>
            </div>

            {/* LEFT ARCHED LATTICE GLASS SHUTTER (SWINGS OUTWARD LEFT) */}
            <motion.div
              animate={{
                rotateY: -shutterSwing,
                opacity: isStarted ? 0.14 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.05, delay: isStarted ? 0.3 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: 'left center',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                left: '9px',
                top: '9px',
                bottom: '9px',
                width: 'calc(50% - 9px)',
                borderTopLeftRadius: '999px',
                borderBottomLeftRadius: '8px',
                background:
                  'linear-gradient(135deg, rgba(243,250,245,0.88) 0%, rgba(224,238,229,0.84) 100%)',
                border: '2px solid #2E5241',
                borderRightWidth: '1.5px',
                boxShadow: 'inset 0 0 18px rgba(255,255,255,0.65)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute z-20 overflow-hidden backdrop-blur-[8px]"
            >
              {/* French Window Mullion Grid Bars */}
              <div className="absolute inset-x-0 top-[36%] h-[2px] bg-[#2E5241]/65" />
              <div className="absolute inset-x-0 top-[66%] h-[2px] bg-[#2E5241]/65" />
              <div className="absolute inset-y-0 left-1/2 w-[1.5px] bg-[#2E5241]/35" />
            </motion.div>

            {/* RIGHT ARCHED LATTICE GLASS SHUTTER (SWINGS OUTWARD RIGHT) */}
            <motion.div
              animate={{
                rotateY: shutterSwing,
                opacity: isStarted ? 0.14 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.05, delay: isStarted ? 0.3 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: 'right center',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                right: '9px',
                top: '9px',
                bottom: '9px',
                width: 'calc(50% - 9px)',
                borderTopRightRadius: '999px',
                borderBottomRightRadius: '8px',
                background:
                  'linear-gradient(225deg, rgba(243,250,245,0.88) 0%, rgba(224,238,229,0.84) 100%)',
                border: '2px solid #2E5241',
                borderLeftWidth: '1.5px',
                boxShadow: 'inset 0 0 18px rgba(255,255,255,0.65)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute z-20 overflow-hidden backdrop-blur-[8px]"
            >
              {/* French Window Mullion Grid Bars */}
              <div className="absolute inset-x-0 top-[36%] h-[2px] bg-[#2E5241]/65" />
              <div className="absolute inset-x-0 top-[66%] h-[2px] bg-[#2E5241]/65" />
              <div className="absolute inset-y-0 left-1/2 w-[1.5px] bg-[#2E5241]/35" />
            </motion.div>

            {/* CENTER ANTIQUE-BRASS WINDOW LATCH & MONOGRAM PLAQUE */}
            <motion.div
              animate={{ opacity: leverAlpha, scale: isStarted ? 0.72 : 1 - p * 0.22 }}
              transition={isDragging ? dragTrans : { duration: 0.85, ease: SILK_EASE }}
              className="pointer-events-none absolute inset-x-6 top-[47%] z-30 flex -translate-y-1/2 flex-col items-center text-center"
            >
              <div
                style={{
                  background: 'rgba(252, 255, 253, 0.92)',
                  border: '1px solid #9CB8A6',
                  boxShadow: '0 10px 24px rgba(20, 42, 32, 0.22)',
                }}
                className="rounded-2xl px-4 py-3 backdrop-blur-sm"
              >
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.26em] text-[#4C6E5B]">
                  {cleanGuest ? `Kính gửi ${cleanGuest}` : 'Trân trọng kính mời'}
                </p>
                <p style={PLAYFAIR} className="mt-0.5 text-lg italic font-semibold text-[#1A3026]">
                  {coupleLine}
                </p>
                <div className="mt-2 flex items-center justify-center">
                  <motion.span
                    animate={{ rotate: leverRotate }}
                    transition={isDragging ? dragTrans : { duration: 0.75, ease: SILK_EASE }}
                    style={{
                      background:
                        'linear-gradient(135deg, #E8CA82 0%, #B4893D 55%, #7E5B1E 100%)',
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/70 text-[11px] font-bold text-[#FFF9EC] shadow-md"
                  >
                    {sealText.slice(0, 1)}
                  </motion.span>
                </div>
              </div>
            </motion.div>
          </div>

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
                minHeight: '48px',
                padding: '0 30px',
                background: '#2B4E3D',
                color: '#F5FAF6',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -8px rgba(32, 62, 48, 0.52)',
              }}
              className="cursor-pointer rounded-full transition hover:bg-[#1E3B2D] active:scale-[0.98]"
            >
              Mở cửa sổ nắng
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 12. KÍNH MỜ HOÀNG HÔN — CÁNH VÒM ÁNH KIM & DẢI LỤA CHAMPAGNE RẼ ĐÔI
  //     Twin Frosted Champagne Arch Glass Veils + Parting Golden Sash (Zero Overlap!)
  // =========================================================================
  if (architecture === 'cinema-fan-unfold') {
    const veilOpen = isStarted ? 1 : Math.min(0.88, p);
    const sashAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.4);
    const cardW = contained ? 272 : 326;
    const cardH = contained ? 348 : 412;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 50% 34%, #F7EFE0 0%, #E9DAC0 58%, #DBC6A4 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#382B1D',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Warm Sunset Soft Backdrop */}
        {coverPhoto && (
          <img
            src={coverPhoto}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-22 blur-[6px]"
          />
        )}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(254,249,239,0.56) 0%, rgba(226,208,176,0.82) 82%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {renderAmbientSparks('#F6DFA4')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[372px] flex-col items-center gap-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#835F28]">
            {isBirthday ? 'Vòm ánh kim hoàng hôn' : 'Cánh vòm ánh kim Champagne'}
          </p>

          {/* TWIN CHAMPAGNE ARCH VEIL STAGE */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              perspective: '1400px',
              cursor: 'pointer',
            }}
            className="relative overflow-hidden rounded-t-[170px] rounded-b-[18px] border-[1.5px] border-[#C9A35B]/85 shadow-[0_24px_54px_-16px_rgba(84,58,22,0.38)]"
          >
            {/* Inner Illuminated Invitation Card */}
            <motion.div
              animate={{ scale: isStarted ? 1.04 : 0.96 + veilOpen * 0.04 }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.45 : 0, ease: SILK_EASE }
              }
              style={{
                background: 'linear-gradient(180deg, #FFFDF8 0%, #F7EEDB 100%)',
                willChange: 'transform',
              }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 py-8 text-center"
            >
              <span className="text-[8.5px] font-bold uppercase tracking-[0.28em] text-[#9C7232]">
                {isBirthday ? 'Golden Celebration' : 'Save The Date'}
              </span>
              {coverPhoto && (
                <div className="my-3 h-28 w-22 overflow-hidden rounded-t-full border border-[#CFA960] bg-white p-1 shadow-sm sm:h-32 sm:w-26">
                  <img
                    src={coverPhoto}
                    alt={fullCoupleLine}
                    className="h-full w-full rounded-t-full object-cover object-top"
                  />
                </div>
              )}
              <h2
                style={PLAYFAIR}
                className={`italic font-semibold leading-tight text-[#382B1D] ${
                  contained ? 'text-[21px]' : 'text-[25px]'
                }`}
              >
                {coupleLine}
              </h2>
              <p
                style={CORMORANT}
                className="mt-1 text-sm font-semibold tracking-[0.18em] text-[#8E6526]"
              >
                {dottedDate}
              </p>
              {cleanGuest && (
                <p style={LORA} className="mt-1 text-[10.5px] italic text-[#6D5639]">
                  Trân trọng kính mời {cleanGuest}
                </p>
              )}
            </motion.div>

            {/* Left Frosted Champagne Silk Arch Veil */}
            <motion.div
              animate={{
                x: `${-(veilOpen * 102)}%`,
                rotateY: -(veilOpen * 42),
                opacity: isStarted ? 0.1 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.28 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '0% 50%',
                background:
                  'linear-gradient(145deg, rgba(255,252,245,0.96) 0%, rgba(242,229,204,0.95) 100%)',
                borderRight: '1px solid rgba(197, 160, 89, 0.55)',
                boxShadow: '10px 0 24px rgba(84, 58, 22, 0.16)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 rounded-tl-[170px]"
            />

            {/* Right Frosted Champagne Silk Arch Veil */}
            <motion.div
              animate={{
                x: `${veilOpen * 102}%`,
                rotateY: veilOpen * 42,
                opacity: isStarted ? 0.1 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.28 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '100% 50%',
                background:
                  'linear-gradient(215deg, rgba(255,252,245,0.96) 0%, rgba(242,229,204,0.95) 100%)',
                borderLeft: '1px solid rgba(197, 160, 89, 0.55)',
                boxShadow: '-10px 0 24px rgba(84, 58, 22, 0.16)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 rounded-tr-[170px]"
            />

            {/* Horizontal Champagne Silk Sash + Clean Monogram Seal (Zero Text Overlap) */}
            <motion.div
              animate={{
                opacity: sashAlpha,
                scaleX: isStarted ? 0.25 : 1,
              }}
              transition={isDragging ? dragTrans : { duration: 0.85, ease: SILK_EASE }}
              style={{
                background:
                  'linear-gradient(90deg, rgba(197,160,89,0.22) 0%, rgba(212,175,98,0.85) 50%, rgba(197,160,89,0.22) 100%)',
              }}
              className="pointer-events-none absolute inset-x-0 top-[54%] z-30 h-5 -translate-y-1/2"
            />
            <motion.div
              animate={{
                opacity: sashAlpha,
                scale: isStarted ? 1.3 : 1,
              }}
              transition={isDragging ? dragTrans : { duration: 0.9, ease: SILK_EASE }}
              className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center"
            >
              <span className="text-[8.5px] font-bold uppercase tracking-[0.28em] text-[#9C7232]">
                TRÂN TRỌNG KÍNH MỜI
              </span>
              <p
                style={PLAYFAIR}
                className="mt-2 italic text-2xl font-semibold leading-tight text-[#382B1D] sm:text-[26px]"
              >
                {coupleLine}
              </p>
              <div
                style={{
                  background:
                    'radial-gradient(circle at 30% 28%, #FCEAB8 0%, #CCA049 58%, #8F6722 100%)',
                  boxShadow: '0 10px 22px rgba(84, 58, 22, 0.36)',
                }}
                className="my-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#FFF4D6]/85 text-[#FFFDF8]"
              >
                <span style={CORMORANT} className="text-sm font-bold tracking-[0.14em]">
                  {sealText}
                </span>
              </div>
              <p
                style={CORMORANT}
                className="text-sm font-semibold tracking-[0.18em] text-[#8E6526]"
              >
                {dottedDate}
              </p>
              {cleanGuest && (
                <p style={LORA} className="mt-1 text-[11px] italic text-[#6D5639]">
                  Gửi tới {cleanGuest}
                </p>
              )}
            </motion.div>
          </div>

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
                minHeight: '46px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #8F6726 0%, #B88B3E 100%)',
                color: '#FFFDF8',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -8px rgba(132, 92, 32, 0.5)',
              }}
              className="cursor-pointer rounded-full border border-[#FFF2CF]/40 transition hover:brightness-105 active:scale-[0.98]"
            >
              Mở cánh vòm ánh kim
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 22. FLAT-LAY COUTURE (THIỆP GIẤY LỤA NGỌC TRAI) — PHONG BÌ SÁP NGỌC TRAI & XE CƯỚI CỔ ĐIỂN
  //     White Cotton Flat-Lay Envelope + White Rose Bouquet + Pearl Wax Seal + Overhead Vintage Bridal Car Sweep
  // =========================================================================
  if (architecture === 'cinema-flatlay-pearl-envelope') {
    const openAmt = isStarted ? 1 : Math.min(0.88, p);
    const flapDeg = openAmt * 172;
    const sealAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const envW = contained ? 286 : 348;
    const envH = contained ? 196 : 238;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          background:
            'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #F7F5F2 62%, #EFECE6 100%)',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#242220',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Subtle Fine Cotton Paper Grain Aura */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(rgba(140,130,118,0.09) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
          className="pointer-events-none absolute inset-0 opacity-65"
        />

        {/* Overhead Vintage Ivory Bridal Car Sweeping Smoothly Downward During Open (Signature Video Moment!) */}
        <motion.div
          aria-hidden="true"
          initial={{ y: -420, opacity: 0, scale: 0.92 }}
          animate={
            isStarted
              ? { y: [ -360, 18, 420 ], opacity: [ 0, 1, 1, 0 ], scale: [ 0.92, 1.02, 1.06 ] }
              : { y: -420, opacity: 0, scale: 0.92 }
          }
          transition={{
            duration: 2.15,
            delay: isStarted ? 0.45 : 0,
            times: [0, 0.48, 1],
            ease: SILK_EASE,
          }}
          style={{ willChange: 'transform, opacity' }}
          className="pointer-events-none absolute left-1/2 top-1/2 z-50 -ml-[104px] -mt-[168px]"
        >
          <VintageWeddingCarOverhead className={contained ? 'w-44' : 'w-52'} />
        </motion.div>

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[400px] flex-col items-center text-center"
        >
          {/* Minimalist Eyebrow & Flowing Calligraphy Couple Names (Above Envelope, Just Like the Video!) */}
          <motion.div
            animate={{ opacity: isStarted ? 0.12 : 1, y: isStarted ? -16 : 0 }}
            transition={{ duration: 0.85, ease: SILK_EASE }}
            className="mb-6 flex flex-col items-center sm:mb-7"
          >
            <p className="text-[9.5px] font-medium uppercase tracking-[0.28em] text-[#5B554E] sm:text-[10.5px]">
              {cleanGuest ? `BẠN ${cleanGuest.toUpperCase()} NHẬN ĐƯỢC THIỆP MỜI TỪ` : 'BẠN NHẬN ĐƯỢC THIỆP MỜI TỪ'}
            </p>
            <h1
              style={GREAT_VIBES}
              className={`mt-3 leading-[1.02] text-[#1E1C1A] ${
                contained ? 'text-[34px]' : 'text-[42px] sm:text-[48px]'
              }`}
            >
              {shortGroom}
            </h1>
            <span style={GREAT_VIBES} className="my-0.5 text-xl text-[#4E4943] sm:text-2xl">
              &amp;
            </span>
            <h2
              style={GREAT_VIBES}
              className={`leading-[1.02] text-[#1E1C1A] ${
                contained ? 'text-[34px]' : 'text-[42px] sm:text-[48px]'
              }`}
            >
              {shortBride}
            </h2>
          </motion.div>

          {/* PURE WHITE FLAT-LAY TEXTURED ENVELOPE WITH BOTANICAL LINER & PEARL WAX SEAL */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${envW}px`,
              height: `${envH}px`,
              perspective: '1300px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Envelope Back & Botanical Floral Liner Revealed Inside */}
            <div
              style={{
                background: 'linear-gradient(180deg, #FDFCFA 0%, #F4F1EB 100%)',
                boxShadow: '0 22px 46px -14px rgba(36, 32, 26, 0.22), 0 4px 14px rgba(36,32,26,0.08)',
              }}
              className="absolute inset-0 z-10 overflow-hidden rounded-[4px] border border-[#E7E2DA]"
            >
              {/* Subtle Sage & White Floral Liner Inside Envelope */}
              <img
                src="/images/covers/floral-nordic-sage.webp"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 left-1/2 w-[84%] -translate-x-1/2 rotate-90 opacity-45"
              />
            </div>

            {/* Tilted Couple Polaroid Peeking Out When Envelope Unfolds */}
            <motion.div
              animate={{
                y: isStarted ? -56 : -(openAmt * 38),
                rotate: isStarted ? -6 : -3,
                opacity: isStarted ? 1 : 0.15 + openAmt * 0.85,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.45, delay: isStarted ? 0.35 : 0, ease: SILK_EASE }
              }
              className="pointer-events-none absolute left-5 top-3 z-20 w-[44%] rounded-[3px] border border-[#EAE5DD] bg-white p-1.5 pb-5 shadow-[0_12px_24px_rgba(36,32,26,0.18)]"
            >
              <div className="aspect-[4/3.6] w-full overflow-hidden bg-[#EFECE7]">
                {coverPhoto && (
                  <img
                    src={coverPhoto}
                    alt={fullCoupleLine}
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </div>
            </motion.div>

            {/* Floating Oval Ivory Tag with Gold Silk Tassel Rising on Right */}
            <motion.div
              animate={{
                y: isStarted ? -42 : -(openAmt * 28),
                opacity: isStarted ? 1 : openAmt,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.5, delay: isStarted ? 0.45 : 0, ease: SILK_EASE }
              }
              className="pointer-events-none absolute -right-2 -top-4 z-20 flex flex-col items-center"
            >
              <div className="flex h-28 w-24 flex-col items-center justify-center rounded-[999px] border border-[#E5DFD6] bg-[#FAF8F4] px-2 text-center shadow-[0_10px_22px_rgba(36,32,26,0.14)]">
                <span className="text-[6.5px] font-medium uppercase tracking-[0.2em] text-[#5C554C]">
                  CÙNG NHAU LÀ
                </span>
                <span style={GREAT_VIBES} className="my-0.5 text-base leading-none text-[#242220]">
                  hạnh phúc
                </span>
                <span className="text-[6.5px] font-medium uppercase tracking-[0.2em] text-[#5C554C]">
                  TRỌN ĐỜI
                </span>
              </div>
              <GoldSilkTassel className="-mt-3 h-12 w-5" />
            </motion.div>

            {/* Front Envelope Lower Pocket Triangles */}
            <div
              style={{
                clipPath: 'polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)',
                background: 'linear-gradient(180deg, #FBF9F6 0%, #F2EFE9 100%)',
              }}
              className="pointer-events-none absolute inset-0 z-30 rounded-[4px]"
            />
            <div
              aria-hidden="true"
              style={{
                clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)',
                background: 'linear-gradient(0deg, #EFECE6 0%, #F9F7F3 100%)',
              }}
              className="pointer-events-none absolute inset-0 z-30 rounded-b-[4px] opacity-85"
            />

            {/* Top Triangular Envelope Flap (Folds Upward) */}
            <motion.div
              animate={{
                rotateX: flapDeg,
                opacity: isStarted ? 0.18 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.55, delay: isStarted ? 0.16 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '50% 0%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                background: 'linear-gradient(180deg, #FFFFFF 0%, #F3F0EA 100%)',
                filter: 'drop-shadow(0 5px 10px rgba(36, 32, 26, 0.11))',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-40 h-[62%] rounded-t-[4px]"
            />

            {/* White Rose & Sage Botanical Cluster Perched on Top-Right Corner (Like Frame 2!) */}
            <motion.img
              src="/images/covers/couture-white-rose-bouquet.webp"
              alt=""
              aria-hidden="true"
              animate={{ opacity: isStarted ? 0.25 : 1, x: isStarted ? 18 : 0 }}
              transition={{ duration: 1.1, ease: SILK_EASE }}
              className="pointer-events-none absolute -right-7 -top-10 z-40 w-32 -scale-x-100 rotate-[14deg] drop-shadow-[0_10px_14px_rgba(36,32,26,0.14)] sm:w-36"
            />

            {/* Matte Pearl-Ivory Embossed Botanical Wax Seal at Flap Point */}
            <motion.div
              animate={{
                opacity: sealAlpha,
                scale: isStarted ? 1.28 : 1,
                y: isStarted ? -14 : 0,
              }}
              transition={isDragging ? dragTrans : { duration: 0.75, ease: SILK_EASE }}
              className="pointer-events-none absolute left-1/2 top-[60%] z-50 -translate-x-1/2 -translate-y-1/2"
            >
              <PearlWaxSeal className={contained ? 'h-14 w-14' : 'h-16 w-16'} />
            </motion.div>
          </div>

          {/* Minimalist Editorial "MỞ PHONG BÌ" CTA Beneath Envelope */}
          <div className="mt-7 flex w-full flex-col items-center">
            {renderPinField(false)}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              className="cursor-pointer rounded-full border border-[#DCD5CA] bg-white/90 px-8 py-3 text-[11.5px] font-medium uppercase tracking-[0.28em] text-[#242220] shadow-[0_8px_22px_-10px_rgba(36,32,26,0.2)] transition hover:border-[#ABA194] hover:bg-white active:scale-[0.98]"
            >
              Mở phong bì
            </button>
            <p className="mt-2.5 text-[9.5px] uppercase tracking-[0.24em] text-[#9A9287]">
              {dottedDate} · THIỆP 2T ATELIER
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 16. T2T-013 (VƯỜN HỒNG NHUNG CỔ ĐIỂN) — ĐÓA HỒNG NHUNG 8 CÁNH BUNG NỞ 360°
  //     Living 8-Petal Crimson & Blush Velvet Rose Iris Bloom + Oval Gold Portrait Reveal
  // =========================================================================
  if (architecture === 'cinema-rose-velvet-clasp') {
    const bloomAmt = isStarted ? 1 : Math.min(0.88, p);
    const sealAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.4);
    const stageSize = contained ? 286 : 344;
    const petalAngles = [0, 45, 90, 135, 180, 225, 270, 315];

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#F2E3D7',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#4A1C24',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        <img
          src="/images/backgrounds/bg-rose-garden.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-38 blur-[6px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(253,243,234,0.52) 0%, rgba(226,196,184,0.84) 84%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        {renderAmbientSparks('#C6495A')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[380px] flex-col items-center gap-4"
        >
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8B1E2B]">
            ❖ Đóa Hồng Nhung Bung Nở 360° ❖
          </p>

          {/* 8-PETAL RADIAL VELVET ROSE BLOOM STAGE */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${stageSize}px`,
              height: `${Math.round(stageSize * 1.12)}px`,
              cursor: 'pointer',
            }}
            className="relative flex items-center justify-center"
          >
            {/* Emerging Royal Oval Cameo Portrait Inside the Blooming Rose */}
            <motion.div
              animate={{
                scale: isStarted ? 1.04 : 0.78 + bloomAmt * 0.24,
                opacity: isStarted ? 1 : 0.3 + bloomAmt * 0.7,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.35 : 0, ease: SILK_EASE }
              }
              style={{
                border: '2px solid #C69386',
                boxShadow: '0 26px 56px -16px rgba(96, 22, 34, 0.42)',
                willChange: 'transform, opacity',
              }}
              className="relative z-10 flex h-[92%] w-[86%] flex-col items-center justify-center overflow-hidden rounded-[999px] bg-[#FDF3EA] px-6 py-7 text-center"
            >
              <img
                src="/images/backgrounds/bg-rose-garden.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-95"
              />
              <div className="relative z-10 flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-2.5 h-24 w-18 overflow-hidden rounded-[999px] border border-[#C69386] bg-[#FFFBF7]/92 p-1 shadow-sm sm:h-28 sm:w-22">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-[999px] object-cover object-top"
                    />
                  </div>
                )}
                <p className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-[#8B1E2B]">
                  {isBirthday ? 'Lời mời sinh nhật' : 'Lễ thành hôn'}
                </p>
                <h2
                  style={CORMORANT}
                  className={`mt-1 font-semibold leading-tight text-[#4A1C24] ${
                    contained ? 'text-[22px]' : 'text-[26px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p
                  style={CORMORANT}
                  className="mt-1 text-sm font-semibold tracking-[0.16em] text-[#8B1E2B]"
                >
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* 8 SCULPTED VELVET ROSE PETALS CURLING IN A FULL 360° RING & BLOOMING OUTWARD */}
            {petalAngles.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const isCrimsonPetal = idx % 2 === 0;
              const baseDist = contained ? 34 : 42;
              const bloomDist = contained ? 148 : 182;
              const dist = baseDist + bloomAmt * (bloomDist - baseDist);
              const tx = Math.cos(rad) * dist;
              const ty = Math.sin(rad) * dist;
              return (
                <motion.div
                  key={`rose-petal-${deg}`}
                  aria-hidden="true"
                  animate={{
                    x: tx,
                    y: ty,
                    rotate: deg + 90 + bloomAmt * 42,
                    scale: 1 + bloomAmt * 0.16,
                    opacity: isStarted ? 0.08 : 1 - bloomAmt * 0.45,
                  }}
                  transition={
                    isDragging
                      ? dragTrans
                      : {
                          duration: 1.95,
                          delay: isStarted ? 0.14 + (idx % 4) * 0.06 : 0,
                          ease: SILK_EASE,
                        }
                  }
                  style={{
                    zIndex: isCrimsonPetal ? 28 : 24,
                    width: contained ? '114px' : '136px',
                    height: contained ? '138px' : '164px',
                    background: isCrimsonPetal
                      ? 'radial-gradient(ellipse at 50% 25%, #C94658 0%, #941E2E 58%, #63101C 100%)'
                      : 'radial-gradient(ellipse at 50% 25%, #F8DCE0 0%, #DFA4AD 58%, #B26A76 100%)',
                    border: isCrimsonPetal
                      ? '1.5px solid rgba(244, 212, 186, 0.55)'
                      : '1.5px solid rgba(255, 244, 238, 0.75)',
                    borderRadius: '54% 54% 48% 48% / 64% 64% 36% 36%',
                    boxShadow: '0 14px 30px rgba(74, 18, 28, 0.28)',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute left-1/2 top-1/2 -ml-[57px] -mt-[69px] sm:-ml-[68px] sm:-mt-[82px]"
                />
              );
            })}

            {/* Center Gilded Velvet Rosebud Crest & Couple Medallion */}
            <motion.div
              animate={{
                opacity: sealAlpha,
                scale: isStarted ? 1.38 : 1 + bloomAmt * 0.12,
                rotate: isStarted ? 85 : bloomAmt * 45,
              }}
              transition={isDragging ? dragTrans : { duration: 0.95, ease: SILK_EASE }}
              style={{
                background:
                  'radial-gradient(circle at 30% 28%, #FFFBF7 0%, #F7E8DE 58%, #E4C4BC 100%)',
                border: '2px solid #C69386',
                boxShadow: '0 16px 36px rgba(74, 18, 28, 0.36)',
              }}
              className="pointer-events-none absolute left-1/2 top-1/2 z-40 flex h-[142px] w-[142px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full px-3 text-center sm:h-[164px] sm:w-[164px]"
            >
              <span className="text-[7.5px] font-bold uppercase tracking-[0.26em] text-[#8B1E2B]">
                {cleanGuest ? `Kính mời ${cleanGuest}` : 'Trân trọng kính mời'}
              </span>
              <p
                style={CORMORANT}
                className="mt-1 text-lg font-bold leading-tight text-[#4A1C24] sm:text-xl"
              >
                {coupleLine}
              </p>
              <span className="my-1.5 h-px w-10 bg-[#C69386]" />
              <span style={CORMORANT} className="text-[11px] font-semibold tracking-[0.16em] text-[#8B1E2B]">
                {dottedDate}
              </span>
            </motion.div>
          </div>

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
                minHeight: '46px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #8B1E2B 0%, #B43747 100%)',
                color: '#FFF9F4',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 12px 26px -8px rgba(139, 30, 43, 0.45)',
              }}
              className="cursor-pointer rounded-full border border-[#F0D1B8]/45 transition hover:brightness-110 active:scale-[0.98]"
            >
              Chạm nở đóa hồng nhung
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 17. T2T-014 (KHUNG TRÚC HOA ĐÀO) — PHONG THƯ ORIGAMI 4 CÁNH TRÚC & 3 BƯỚM VÀNG BAY LÊN
  //     4-Way Diagonal Art Nouveau Origami Envelope Unfold + 3 Soaring Butterflies
  // =========================================================================
  if (architecture === 'cinema-bamboo-butterfly-scroll') {
    const foldOpen = isStarted ? 1 : Math.min(0.88, p);
    const butterflyAlpha = isStarted ? 0 : Math.max(0, 1 - foldOpen * 1.15);
    const cardW = contained ? 276 : 332;
    const cardH = contained ? 344 : 408;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#EFE8D5',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#4D3427',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        <img
          src="/images/backgrounds/bg-bamboo-peach.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-38 blur-[5px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 46%, rgba(251,246,232,0.52) 0%, rgba(232,221,196,0.84) 84%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        {renderAmbientSparks('#E8C472')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[376px] flex-col items-center gap-4"
        >
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#9E6B47]">
            ✿ Origami Khung Trúc &amp; Đàn Bướm Vàng ✿
          </p>

          {/* 4-WAY ART NOUVEAU ORIGAMI ENVELOPE STAGE */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              perspective: '1500px',
              cursor: 'pointer',
            }}
            className="relative flex items-center justify-center"
          >
            {/* Inner Art Nouveau Bamboo & Peach Rose Card */}
            <motion.div
              animate={{
                scale: isStarted ? 1.04 : 0.92 + foldOpen * 0.09,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.42 : 0, ease: SILK_EASE }
              }
              style={{
                border: '1.5px solid #C69E60',
                boxShadow: '0 24px 52px -16px rgba(114, 78, 44, 0.36)',
                willChange: 'transform',
              }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden rounded-[14px] bg-[#FBF6E8] px-7 py-8 text-center"
            >
              <img
                src="/images/backgrounds/bg-bamboo-peach.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-95"
              />
              <div className="relative z-10 flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-2.5 h-24 w-18 overflow-hidden rounded-t-full rounded-b-[8px] border border-[#C69E60] bg-white/88 p-0.5 shadow-sm sm:h-28 sm:w-22">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-t-full rounded-b-[6px] object-cover object-top"
                    />
                  </div>
                )}
                <h2
                  style={GREAT_VIBES}
                  className={`leading-tight text-[#4D3427] ${
                    contained ? 'text-[27px]' : 'text-[33px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p style={CORMORANT} className="mt-0.5 text-sm font-semibold tracking-[0.16em] text-[#B96452]">
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* 1. LEFT ORIGAMI TRIANGLE FLAP (FOLDS OUTWARD LEFT) */}
            <motion.div
              animate={{
                rotateY: -(foldOpen * 162),
                opacity: isStarted ? 0.1 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.85, delay: isStarted ? 0.24 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '0% 50%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                clipPath: 'polygon(0 0, 54% 50%, 0 100%)',
                background: 'linear-gradient(135deg, #FBF4E2 0%, #EFE2C6 100%)',
                filter: 'drop-shadow(4px 0 10px rgba(128, 92, 46, 0.22))',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-20 rounded-l-[14px]"
            />

            {/* 2. RIGHT ORIGAMI TRIANGLE FLAP (FOLDS OUTWARD RIGHT) */}
            <motion.div
              animate={{
                rotateY: foldOpen * 162,
                opacity: isStarted ? 0.1 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.85, delay: isStarted ? 0.24 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '100% 50%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                clipPath: 'polygon(100% 0, 46% 50%, 100% 100%)',
                background: 'linear-gradient(225deg, #FBF4E2 0%, #EFE2C6 100%)',
                filter: 'drop-shadow(-4px 0 10px rgba(128, 92, 46, 0.22))',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-20 rounded-r-[14px]"
            />

            {/* 3. BOTTOM ORIGAMI TRIANGLE FLAP (FOLDS DOWNWARD) */}
            <motion.div
              animate={{
                rotateX: -(foldOpen * 165),
                opacity: isStarted ? 0.1 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.34 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '50% 100%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                clipPath: 'polygon(0 100%, 50% 46%, 100% 100%)',
                background: 'linear-gradient(0deg, #F8EDD6 0%, #EAD9B6 100%)',
                filter: 'drop-shadow(0 -4px 12px rgba(128, 92, 46, 0.22))',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-30 flex items-end justify-center rounded-b-[14px] pb-7 text-center"
            >
              <div>
                <p style={LORA} className="text-[11px] italic text-[#7D5742]">
                  {cleanGuest ? `Gửi tới ${cleanGuest}` : 'Trân trọng kính mời'}
                </p>
                <p style={CORMORANT} className="mt-0.5 text-sm font-semibold tracking-[0.18em] text-[#B96452]">
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* 4. TOP ORIGAMI TRIANGLE FLAP (FOLDS UPWARD FIRST) */}
            <motion.div
              animate={{
                rotateX: foldOpen * 165,
                opacity: isStarted ? 0.1 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.85, delay: isStarted ? 0.16 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '50% 0%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                clipPath: 'polygon(0 0, 100% 0, 50% 54%)',
                background: 'linear-gradient(180deg, #FFFDF6 0%, #F3E4C6 100%)',
                filter: 'drop-shadow(0 6px 14px rgba(128, 92, 46, 0.24))',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-start rounded-t-[14px] pt-7 text-center"
            >
              <span className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-[#A78446]">
                SAVE THE DATE
              </span>
              <p style={GREAT_VIBES} className="mt-1 text-2xl leading-tight text-[#4D3427] sm:text-3xl">
                {coupleLine}
              </p>
            </motion.div>

            {/* 3 SCULPTED ART NOUVEAU BUTTERFLIES SOARING IN 3 DIRECTIONS WHEN OPENED */}
            <motion.div
              animate={{
                x: isStarted ? -115 : -(foldOpen * 64),
                y: isStarted ? -112 : -(foldOpen * 58),
                rotate: isStarted ? -42 : -(foldOpen * 24),
                scaleX: isStarted ? [1, 0.55, 1, 0.6, 1] : 1,
                opacity: butterflyAlpha,
              }}
              transition={isDragging ? dragTrans : { duration: 1.45, ease: SILK_EASE }}
              className="pointer-events-none absolute left-[38%] top-[48%] z-40 -translate-x-1/2 -translate-y-1/2"
            >
              <svg viewBox="0 0 64 56" className="h-14 w-16 drop-shadow-[0_6px_14px_rgba(148,108,42,0.4)]" fill="none">
                <path d="M32 28 C16 8, 4 18, 16 34 C22 40, 29 34, 32 30 Z" fill="#F7E6AE" stroke="#A78446" strokeWidth="1.4" />
                <path d="M32 28 C48 8, 60 18, 48 34 C42 40, 35 34, 32 30 Z" fill="#FCF2CD" stroke="#A78446" strokeWidth="1.4" />
                <path d="M32 30 C23 42, 26 50, 32 44 C38 50, 41 42, 32 30 Z" fill="#F2D796" stroke="#A78446" strokeWidth="1.2" />
                <line x1="32" y1="20" x2="32" y2="42" stroke="#7A5A27" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </motion.div>
            <motion.div
              animate={{
                x: isStarted ? 112 : foldOpen * 64,
                y: isStarted ? -96 : -(foldOpen * 50),
                rotate: isStarted ? 40 : foldOpen * 24,
                scaleX: isStarted ? [1, 0.58, 1, 0.62, 1] : 1,
                opacity: butterflyAlpha,
              }}
              transition={isDragging ? dragTrans : { duration: 1.5, delay: isStarted ? 0.06 : 0, ease: SILK_EASE }}
              className="pointer-events-none absolute left-[62%] top-[51%] z-40 -translate-x-1/2 -translate-y-1/2"
            >
              <svg viewBox="0 0 64 56" className="h-13 w-15 drop-shadow-[0_6px_14px_rgba(168,98,82,0.36)]" fill="none">
                <path d="M32 28 C16 8, 4 18, 16 34 C22 40, 29 34, 32 30 Z" fill="#F6CBBF" stroke="#B96452" strokeWidth="1.4" />
                <path d="M32 28 C48 8, 60 18, 48 34 C42 40, 35 34, 32 30 Z" fill="#FAE0D7" stroke="#B96452" strokeWidth="1.4" />
                <path d="M32 30 C23 42, 26 50, 32 44 C38 50, 41 42, 32 30 Z" fill="#F2B8A9" stroke="#B96452" strokeWidth="1.2" />
                <line x1="32" y1="20" x2="32" y2="42" stroke="#8C483B" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </motion.div>
            <motion.div
              animate={{
                x: isStarted ? 12 : 0,
                y: isStarted ? -136 : -(foldOpen * 70),
                rotate: isStarted ? 12 : 0,
                scaleX: isStarted ? [1, 0.5, 1, 0.55, 1] : 1,
                opacity: butterflyAlpha,
              }}
              transition={isDragging ? dragTrans : { duration: 1.4, delay: isStarted ? 0.12 : 0, ease: SILK_EASE }}
              className="pointer-events-none absolute left-1/2 top-[43%] z-40 -translate-x-1/2 -translate-y-1/2"
            >
              <svg viewBox="0 0 64 56" className="h-10 w-12 drop-shadow-[0_5px_10px_rgba(168,132,62,0.35)]" fill="none">
                <path d="M32 28 C16 8, 4 18, 16 34 C22 40, 29 34, 32 30 Z" fill="#FBF0C9" stroke="#A78446" strokeWidth="1.4" />
                <path d="M32 28 C48 8, 60 18, 48 34 C42 40, 35 34, 32 30 Z" fill="#FFF7DF" stroke="#A78446" strokeWidth="1.4" />
                <path d="M32 30 C23 42, 26 50, 32 44 C38 50, 41 42, 32 30 Z" fill="#F4DF9F" stroke="#A78446" strokeWidth="1.2" />
                <line x1="32" y1="20" x2="32" y2="42" stroke="#7A5A27" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </motion.div>
          </div>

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
                minHeight: '46px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #B96452 0%, #D4856E 100%)',
                color: '#FFFDF8',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 12px 26px -8px rgba(185, 100, 82, 0.44)',
              }}
              className="cursor-pointer rounded-full border border-[#F5E0B5]/50 transition hover:brightness-105 active:scale-[0.98]"
            >
              Mở cánh Origami &amp; thả bướm
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 18. ART-6 (SƯƠNG MAI MÀU NƯỚC) — TÚI GIẤY KHÂU CHỈ & THIỆP TRƯỢT LÊN
  //     Cold-Press Watercolor Stitched Envelope Pocket + Smooth Vertical Card Rise
  // =========================================================================
  if (architecture === 'cinema-watercolor-stitched-pocket') {
    const flapDeg = isStarted ? 168 : Math.min(115, p * 115);
    const cardRiseY = isStarted ? -62 : -(p * 42);
    const cardW = contained ? 276 : 332;
    const cardH = contained ? 228 : 264;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#E9E6DD',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#2C3E38',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        <img
          src="/images/backgrounds/bg-watercolor-mist.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-45 blur-[5px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(250,247,240,0.45) 0%, rgba(220,224,216,0.82) 84%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        {renderAmbientSparks('#7DA396')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[376px] flex-col items-center gap-6"
        >
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#4E6E64]">
            ✦ Giấy Màu Nước Sương Mai ✦
          </p>

          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              perspective: '1300px',
              cursor: 'pointer',
              marginTop: '28px',
            }}
            className="relative"
          >
            {/* Pocket Back Shell */}
            <div
              style={{
                background: 'linear-gradient(180deg, #F6F3EB 0%, #EAE5D9 100%)',
                border: '1.5px solid #B5C4BC',
                boxShadow: '0 22px 48px -16px rgba(44, 62, 56, 0.28)',
              }}
              className="absolute inset-0 z-10 rounded-[12px]"
            />

            {/* Sliding Fine-Art Invitation Card Rising Out of the Pocket */}
            <motion.div
              animate={{
                y: `${cardRiseY}px`,
                scale: isStarted ? 1.05 : 0.94 + p * 0.06,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.85, delay: isStarted ? 0.55 : 0, ease: SILK_EASE }
              }
              style={{
                border: '1px solid #C2CFC8',
                boxShadow: '0 16px 36px -10px rgba(44, 62, 56, 0.26)',
                willChange: 'transform',
              }}
              className="absolute inset-x-3.5 bottom-3 top-3 z-20 flex flex-col items-center justify-center overflow-hidden rounded-[8px] bg-[#FDFBF6] p-4 text-center"
            >
              <img
                src="/images/backgrounds/bg-watercolor-mist.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
              />
              <div className="relative z-10 flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-2 h-16 w-16 overflow-hidden rounded-[4px] border border-[#C2CFC8] bg-white p-0.5 shadow-xs sm:h-20 sm:w-20">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
                <h2
                  style={PLAYFAIR}
                  className={`italic font-medium leading-tight text-[#2C3E38] ${
                    contained ? 'text-[18px]' : 'text-[22px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4E6E64]">
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* Front Stitched Watercolor Pocket Face */}
            <div
              style={{
                clipPath: 'polygon(0 26%, 50% 56%, 100% 26%, 100% 100%, 0 100%)',
                background: 'linear-gradient(180deg, #FBF9F2 0%, #EFECE2 100%)',
                borderBottom: '1.5px solid #B5C4BC',
              }}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-b-[12px]"
            >
              <img
                src="/images/backgrounds/bg-watercolor-mist.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-65"
              />
              <div className="absolute inset-x-3 bottom-2.5 flex flex-col items-center border-t border-dashed border-[#8FA69C]/75 pt-2 text-center">
                <p style={LORA} className="text-[11px] italic text-[#3E5850]">
                  {cleanGuest ? `Thân gửi ${cleanGuest}` : 'Trân trọng kính mời'}
                </p>
              </div>
            </div>

            {/* Top Stitched Triangular Flap (Folds Upward) */}
            <motion.div
              animate={{
                rotateX: flapDeg,
                opacity: isStarted ? 0.2 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.65, delay: isStarted ? 0.2 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '50% 0%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                background: 'linear-gradient(180deg, #F9F6EE 0%, #E7E3D7 100%)',
                filter: 'drop-shadow(0 6px 12px rgba(44, 62, 56, 0.16))',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-40 h-[58%] overflow-hidden rounded-t-[12px]"
            >
              <img
                src="/images/backgrounds/bg-watercolor-mist.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-[170%] w-full object-cover object-top opacity-60"
              />
            </motion.div>

            {/* Botanical Sage Wax Seal Holding Flap */}
            <motion.div
              animate={{
                opacity: isStarted ? 0 : Math.max(0, 1 - p * 1.4),
                scale: isStarted ? 1.3 : 1,
              }}
              transition={isDragging ? dragTrans : { duration: 0.75, ease: SILK_EASE }}
              style={{
                background: 'radial-gradient(circle at 30% 30%, #7C9D92 0%, #4E6E64 65%, #375048 100%)',
                boxShadow: '0 8px 18px rgba(44, 62, 56, 0.35)',
              }}
              className="pointer-events-none absolute left-1/2 top-[54%] z-50 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/55 text-xs font-bold tracking-wider text-[#FAF9F4]"
            >
              <span style={CORMORANT}>{sealText}</span>
            </motion.div>
          </div>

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
                minHeight: '46px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #4E6E64 0%, #6A8B80 100%)',
                color: '#FAF9F4',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 12px 26px -8px rgba(78, 110, 100, 0.42)',
              }}
              className="cursor-pointer rounded-full border border-white/40 transition hover:brightness-105 active:scale-[0.98]"
            >
              Rút thiệp màu nước
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 19. ART-7 (VÒM ĐÁ ĐỊA TRUNG HẢI) — CÁNH CHỚP BAN CÔNG VÒM ĐÁ Ý
  //     Tuscan Arched Balcony Louvered Shutters Opening Outward to Rose Garden
  // =========================================================================
  if (architecture === 'cinema-tuscan-arch-shutters') {
    const shutterDeg = isStarted ? 138 : Math.min(92, p * 92);
    const latchAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const cardW = contained ? 272 : 324;
    const cardH = contained ? 356 : 420;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#E7E2D6',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#3E2F31',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        <img
          src="/images/backgrounds/bg-tuscan-arch.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-40 blur-[6px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(246,243,235,0.48) 0%, rgba(218,210,196,0.82) 84%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        {renderAmbientSparks('#D97896')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[368px] flex-col items-center gap-4"
        >
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#A44B63]">
            ❀ Vòm Đá Ý · Vườn Địa Trung Hải ❀
          </p>

          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              perspective: '1400px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Sunlit Tuscan Balcony Garden Revealed Behind Shutters */}
            <motion.div
              animate={{ scale: isStarted ? 1.03 : 0.96 + p * 0.04 }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.5 : 0, ease: SILK_EASE }
              }
              style={{
                border: '2px solid #D5C9B6',
                boxShadow: '0 24px 52px -18px rgba(72, 54, 48, 0.36)',
                willChange: 'transform',
              }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden rounded-t-[999px] rounded-b-[16px] bg-[#F6F3EB] px-6 py-8 text-center"
            >
              <img
                src="/images/backgrounds/bg-tuscan-arch.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-95"
              />
              <div className="relative z-10 mt-4 flex flex-col items-center">
                <h2
                  style={GREAT_VIBES}
                  className={`leading-tight text-[#3E2F31] ${
                    contained ? 'text-[28px]' : 'text-[34px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                {coverPhoto && (
                  <div className="my-2 h-22 w-20 overflow-hidden rounded-[12px] border border-[#D8B6BE] bg-white/90 p-0.5 shadow-sm sm:h-26 sm:w-22">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-[10px] object-cover object-top"
                    />
                  </div>
                )}
                <p className="rounded-full bg-white/85 px-3 py-0.5 font-serif text-xs font-semibold tracking-[0.16em] text-[#A44B63]">
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* Left Tuscan Louvered Arch Shutter */}
            <motion.div
              animate={{
                rotateY: -shutterDeg,
                opacity: isStarted ? 0.14 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.0, delay: isStarted ? 0.3 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '0% 50%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background: 'linear-gradient(160deg, #F5F0E6 0%, #E7DED0 100%)',
                border: '2px solid #CFC2AE',
                borderRight: '1px solid #BBA992',
                boxShadow: '10px 0 24px rgba(62, 47, 49, 0.2)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-20 flex w-1/2 flex-col justify-center gap-2.5 overflow-hidden rounded-tl-[999px] rounded-bl-[16px] px-3.5 py-14"
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className="h-[2.5px] w-full rounded-full bg-[#CBBBA4]/70 shadow-2xs" />
              ))}
            </motion.div>

            {/* Right Tuscan Louvered Arch Shutter */}
            <motion.div
              animate={{
                rotateY: shutterDeg,
                opacity: isStarted ? 0.14 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.0, delay: isStarted ? 0.3 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '100% 50%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background: 'linear-gradient(200deg, #F5F0E6 0%, #E7DED0 100%)',
                border: '2px solid #CFC2AE',
                borderLeft: '1px solid #BBA992',
                boxShadow: '-10px 0 24px rgba(62, 47, 49, 0.2)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-20 flex w-1/2 flex-col justify-center gap-2.5 overflow-hidden rounded-tr-[999px] rounded-br-[16px] px-3.5 py-14"
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className="h-[2.5px] w-full rounded-full bg-[#CBBBA4]/70 shadow-2xs" />
              ))}
            </motion.div>

            {/* Rose-Bronze Balcony Latch Crest */}
            <motion.div
              animate={{
                opacity: latchAlpha,
                scale: isStarted ? 1.25 : 1,
                y: isStarted ? -12 : 0,
              }}
              transition={isDragging ? dragTrans : { duration: 0.9, ease: SILK_EASE }}
              className="pointer-events-none absolute left-1/2 top-[48%] z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl border border-[#DFC1C7] bg-[#FFFDFB]/94 px-5 py-3 text-center shadow-[0_14px_30px_rgba(74,48,54,0.22)]"
            >
              <span className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-[#A44B63]">
                {cleanGuest ? `Kính mời ${cleanGuest}` : 'Lễ Thành Hôn'}
              </span>
              <p style={GREAT_VIBES} className="mt-0.5 text-2xl leading-tight text-[#3E2F31]">
                {coupleLine}
              </p>
              <span className="mt-1 font-serif text-[10.5px] font-semibold tracking-[0.18em] text-[#8E656E]">
                {dottedDate}
              </span>
            </motion.div>
          </div>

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
                minHeight: '46px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #A44B63 0%, #C46B82 100%)',
                color: '#FFFDFB',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 12px 26px -8px rgba(164, 75, 99, 0.44)',
              }}
              className="cursor-pointer rounded-full border border-white/40 transition hover:brightness-105 active:scale-[0.98]"
            >
              Mở cửa vòm đá
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 20. ART-8 (CỔNG HOA TRẮNG BẦU TRỜI XANH) — CỔNG HOA THƯỜNG XUÂN & MÀN MÂY RẼ LỐI
  //     Impressionist White-Rose Ivy Arbor + Diagonal Parting Sky Clouds
  // =========================================================================
  if (architecture === 'cinema-sky-garden-arbor') {
    const cloudOpen = isStarted ? 1 : Math.min(0.9, p);
    const cardW = contained ? 276 : 332;
    const cardH = contained ? 348 : 412;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#DCE6EC',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#1E3A29',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        <img
          src="/images/backgrounds/bg-white-ivy-sky.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-42 blur-[6px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(244,249,252,0.45) 0%, rgba(204,221,232,0.82) 85%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        {renderAmbientSparks('#FFFFFF')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[372px] flex-col items-center gap-4"
        >
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#2F593D]">
            ✿ Cổng Hoa Trắng &amp; Trời Xanh ✿
          </p>

          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              cursor: 'pointer',
            }}
            className="relative overflow-hidden rounded-[20px] border-2 border-white/85 shadow-[0_24px_54px_-16px_rgba(30,58,41,0.34)]"
          >
            {/* Oil-Painted White Rose Arbor & Portrait Revealed As Clouds Part */}
            <motion.div
              animate={{ scale: isStarted ? 1.05 : 0.96 + cloudOpen * 0.05 }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.0, delay: isStarted ? 0.35 : 0, ease: SILK_EASE }
              }
              style={{ willChange: 'transform' }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#EFF4F8] px-7 py-8 text-center"
            >
              <img
                src="/images/backgrounds/bg-white-ivy-sky.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-95"
              />
              <div className="relative z-10 flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-2.5 h-24 w-20 overflow-hidden rounded-[12px] border border-white/95 bg-white/85 p-1 shadow-sm sm:h-28 sm:w-22">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-[9px] object-cover object-top"
                    />
                  </div>
                )}
                <h2
                  style={CORMORANT}
                  className={`font-semibold uppercase leading-tight tracking-[0.08em] text-[#1E3A29] ${
                    contained ? 'text-[19px]' : 'text-[23px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p className="mt-1 font-serif text-xs font-semibold tracking-[0.18em] text-[#2F593D]">
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* Upper-Left Painted Sky Mist Veil Gliding Up-Left */}
            <motion.div
              animate={{
                x: `${-(cloudOpen * 105)}%`,
                y: `${-(cloudOpen * 30)}%`,
                opacity: isStarted ? 0 : Math.max(0, 1 - cloudOpen * 0.9),
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.25 : 0, ease: SILK_EASE }
              }
              style={{
                clipPath: 'polygon(0 0, 100% 0, 62% 100%, 0 100%)',
                background:
                  'linear-gradient(135deg, rgba(244,249,252,0.96) 0%, rgba(214,230,240,0.94) 65%, rgba(236,245,238,0.92) 100%)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-20"
            />

            {/* Lower-Right Painted Sky Mist Veil Gliding Down-Right */}
            <motion.div
              animate={{
                x: `${cloudOpen * 105}%`,
                y: `${cloudOpen * 30}%`,
                opacity: isStarted ? 0 : Math.max(0, 1 - cloudOpen * 0.9),
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.25 : 0, ease: SILK_EASE }
              }
              style={{
                clipPath: 'polygon(38% 0, 100% 0, 100% 100%, 0 100%)',
                background:
                  'linear-gradient(315deg, rgba(244,249,252,0.96) 0%, rgba(216,232,240,0.94) 65%, rgba(234,244,236,0.92) 100%)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-20"
            />

            {/* Center Luminous White Rose Blossom Seal */}
            <motion.div
              animate={{
                opacity: isStarted ? 0 : Math.max(0, 1 - cloudOpen * 1.4),
                scale: isStarted ? 1.4 : 1 + cloudOpen * 0.15,
                rotate: isStarted ? 65 : cloudOpen * 35,
              }}
              transition={isDragging ? dragTrans : { duration: 0.95, ease: SILK_EASE }}
              className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#7CA689]/75 bg-white/95 shadow-[0_12px_28px_rgba(47,89,61,0.22)]">
                <span style={CORMORANT} className="text-base font-bold tracking-[0.14em] text-[#2F593D]">
                  {sealText}
                </span>
              </div>
              <p style={CORMORANT} className="mt-3 text-xl font-semibold uppercase tracking-[0.1em] text-[#1E3A29]">
                {coupleLine}
              </p>
              <p style={LORA} className="mt-0.5 text-[11px] italic text-[#3C647D]">
                {cleanGuest ? `Trân trọng đón mời ${cleanGuest}` : dottedDate}
              </p>
            </motion.div>
          </div>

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
                minHeight: '46px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #2F593D 0%, #487958 100%)',
                color: '#F8FBF9',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 12px 26px -8px rgba(47, 89, 61, 0.42)',
              }}
              className="cursor-pointer rounded-full border border-white/40 transition hover:brightness-105 active:scale-[0.98]"
            >
              Rẽ mây mở cổng hoa
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 21. ART-9 (LỤA TRẮNG HOA BI & DẤU SÁP VÀNG) — DẢI LỤA VOAN THÁO SÁP & LẬT BÌA COTTON
  //     Left Silk Chiffon Ribbon Untying + Antique Botanical Wax Seal + 3D Cotton Page Turn
  // =========================================================================
  if (architecture === 'cinema-silk-chiffon-wax') {
    const coverTurnDeg = isStarted ? -156 : -(Math.min(105, p * 105));
    const ribbonSlide = isStarted ? 1 : Math.min(1, p * 1.35);
    const cardW = contained ? 276 : 332;
    const cardH = contained ? 352 : 416;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#ECE5D7',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#3A2E23',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        <img
          src="/images/backgrounds/bg-silk-wax-seal.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-40 blur-[5px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(247,242,231,0.48) 0%, rgba(226,216,198,0.84) 84%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        {renderAmbientSparks('#D6B268')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[372px] flex-col items-center gap-4"
        >
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#8B6A37]">
            ◆ Lụa Trắng Hoa Bi &amp; Dấu Sáp Vàng ◆
          </p>

          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              perspective: '1500px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Inside Haute Couture Cotton Stationery Page */}
            <motion.div
              animate={{ scale: isStarted ? 1.03 : 0.97 + p * 0.03 }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.55 : 0, ease: SILK_EASE }
              }
              style={{
                border: '1.5px solid #C5A059',
                boxShadow: '0 24px 52px -18px rgba(72, 54, 28, 0.34)',
                willChange: 'transform',
              }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden rounded-[10px] bg-[#F7F2E7] pl-[22%] pr-[10%] py-7 text-center"
            >
              <img
                src="/images/backgrounds/bg-silk-wax-seal.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-95"
              />
              <div className="relative z-10 flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-2.5 h-24 w-18 overflow-hidden rounded-[3px] border border-[#C5A059] bg-[#FFFDF8] p-1 shadow-sm sm:h-28 sm:w-22">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
                <h2
                  style={GREAT_VIBES}
                  className={`leading-tight text-[#3A2E23] ${
                    contained ? 'text-[26px]' : 'text-[31px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p style={CORMORANT} className="mt-1 text-sm font-semibold tracking-[0.16em] text-[#8B6A37]">
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* Front Cotton Folio Cover (Turns Left Like a Luxury Book Cover) */}
            <motion.div
              animate={{
                rotateY: coverTurnDeg,
                opacity: isStarted ? 0.14 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 2.05, delay: isStarted ? 0.42 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '0% 50%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background: 'linear-gradient(160deg, #FAF6ED 0%, #EFE8D9 100%)',
                border: '1.5px solid #C5A059',
                boxShadow: '12px 10px 30px rgba(68, 50, 26, 0.22)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden rounded-[10px] pl-[22%] pr-[10%] text-center"
            >
              <img
                src="/images/backgrounds/bg-silk-wax-seal.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-90"
              />
              <div className="relative z-10 flex flex-col items-center">
                <span className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#8B6A37]">
                  TRÂN TRỌNG KÍNH MỜI
                </span>
                <p
                  style={GREAT_VIBES}
                  className="mt-2 text-3xl leading-tight text-[#3A2E23] sm:text-4xl"
                >
                  {coupleLine}
                </p>
                <div className="my-2.5 flex items-center gap-2">
                  <span className="h-px w-8 bg-[#C5A059]" />
                  <span className="text-[10px] text-[#C5A059]">◆</span>
                  <span className="h-px w-8 bg-[#C5A059]" />
                </div>
                <p style={LORA} className="text-xs italic text-[#6E593F]">
                  {cleanGuest ? `Gửi tới ${cleanGuest}` : 'Đến dự lễ thành hôn'}
                </p>
                <p style={CORMORANT} className="mt-1 text-sm font-semibold tracking-[0.18em] text-[#8B6A37]">
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* Sheer Silk Chiffon Vertical Ribbon Band Sliding Off Left */}
            <motion.div
              animate={{
                x: `${-(ribbonSlide * 85)}px`,
                opacity: isStarted ? 0 : Math.max(0, 1 - ribbonSlide * 0.95),
              }}
              transition={isDragging ? dragTrans : { duration: 1.05, ease: SILK_EASE }}
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,253,248,0.18) 0%, rgba(255,253,248,0.82) 50%, rgba(255,253,248,0.22) 100%)',
                boxShadow: '2px 0 12px rgba(139, 106, 55, 0.14)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-y-0 left-[6%] z-30 w-9 backdrop-blur-[1px]"
            />

            {/* Antique Gold Botanical Wax Seal on Left Silk Ribbon */}
            <motion.div
              animate={{
                x: `${-(ribbonSlide * 70)}px`,
                rotate: isStarted ? -75 : -(ribbonSlide * 45),
                scale: isStarted ? 1.25 : 1,
                opacity: isStarted ? 0 : Math.max(0, 1 - ribbonSlide * 1.05),
              }}
              transition={isDragging ? dragTrans : { duration: 0.95, ease: SILK_EASE }}
              style={{
                background:
                  'radial-gradient(circle at 30% 28%, #E5C886 0%, #B38D47 55%, #7E5F28 100%)',
                boxShadow:
                  '0 10px 22px rgba(72, 52, 22, 0.45), inset 0 0 0 3px rgba(255, 244, 212, 0.35)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute left-[4.5%] top-[46%] z-40 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-[#F2D99B]/80 text-[#FFF8E6]"
            >
              <span style={CORMORANT} className="text-xs font-bold tracking-[0.14em]">
                {sealText}
              </span>
            </motion.div>
          </div>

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
                minHeight: '46px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #8B6A37 0%, #B38D4E 100%)',
                color: '#FFFDF8',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 12px 26px -8px rgba(139, 106, 55, 0.44)',
              }}
              className="cursor-pointer rounded-full border border-[#F6E2B8]/45 transition hover:brightness-105 active:scale-[0.98]"
            >
              Tháo lụa mở thiệp
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 13. T2T-014 (THƯ TÌNH HOA XANH & SAO VÀNG) — BỨC THƯ BUỘC DÂY CÓI & DẤU SAO VÀNG
  //     Vintage Handwritten Tri-Fold Parchment + Olive Twine + 8-Point Golden Star Burst
  // =========================================================================
  if (architecture === 'cinema-starlight-seal') {
    const flapDeg = isStarted ? 168 : Math.min(108, p * 108);
    const twineAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const cardW = contained ? 268 : 316;
    const cardH = contained ? 316 : 368;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#DCE2CE',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#36402B',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Soft Watercolor Botanical Background Matching Artwork #1 */}
        <img
          src="/images/backgrounds/bg-fairy-letter.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-35 blur-[5px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(244,239,227,0.52) 0%, rgba(206,216,188,0.82) 82%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {renderAmbientSparks('#EED26D')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#53683E]">
            ★ Thư tình hoa xanh &amp; sao vàng ★
          </p>

          {/* VERTICAL BI-FOLD BOTANICAL PARCHMENT LETTER */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${cardW}px`,
              height: `${cardH}px`,
              perspective: '1350px',
              cursor: 'pointer',
            }}
            className="relative"
          >
            {/* Recessed Handwritten Parchment Card Inside */}
            <motion.div
              animate={{
                scale: isStarted ? 1.04 : 0.96 + p * 0.04,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.65 : 0, ease: SILK_EASE }
              }
              style={{
                border: '1.5px solid #A7B88E',
                boxShadow: '0 22px 48px -18px rgba(54, 64, 43, 0.42)',
                willChange: 'transform',
              }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden rounded-[12px] bg-[#F7F3E9] px-6 py-7 text-center"
            >
              <img
                src="/images/backgrounds/bg-fairy-letter.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-90"
              />
              <div className="relative z-10 flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-2.5 h-20 w-16 overflow-hidden rounded-t-full border border-[#96AA7C] bg-white/80 p-0.5 shadow-sm sm:h-24 sm:w-20">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-t-full object-cover object-top"
                    />
                  </div>
                )}
                <p className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-[#5D7447]">
                  {isBirthday ? 'Lời mời sinh nhật' : 'Lễ thành hôn'}
                </p>
                <h2
                  style={GREAT_VIBES}
                  className={`mt-1 leading-tight text-[#36402B] ${
                    contained ? 'text-[28px]' : 'text-[34px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p
                  style={CORMORANT}
                  className="mt-1 text-sm font-semibold tracking-[0.14em] text-[#5D7447]"
                >
                  {dottedDate}
                </p>
                <p style={LORA} className="mt-1 text-[10.5px] italic text-[#687458]">
                  {cleanGuest ? `Kính gửi ${cleanGuest}` : 'Trân trọng kính mời'}
                </p>
              </div>
            </motion.div>

            {/* TOP BOTANICAL PARCHMENT FLAP (FOLDS UPWARD) */}
            <motion.div
              animate={{
                rotateX: flapDeg,
                opacity: isStarted ? 0.14 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.35 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '50% 0%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background: 'linear-gradient(180deg, #F5EFE1 0%, #EAE1CE 100%)',
                border: '1px solid #9FB185',
                borderBottom: '1.5px dashed #8FA472',
                boxShadow: '0 10px 22px rgba(54, 64, 43, 0.18)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-1/2 flex-col items-center justify-end overflow-hidden rounded-t-[12px] pb-7 text-center"
            >
              <img
                src="/images/backgrounds/bg-fairy-letter.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[200%] w-full object-cover object-top opacity-55"
              />
              <p className="relative z-10 text-[9.5px] font-bold uppercase tracking-[0.28em] text-[#4C6139]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p
                style={GREAT_VIBES}
                className="relative z-10 mt-1 text-2xl text-[#36402B] sm:text-3xl"
              >
                {coupleLine}
              </p>
            </motion.div>

            {/* BOTTOM BOTANICAL PARCHMENT FLAP (FOLDS DOWNWARD) */}
            <motion.div
              animate={{
                rotateX: -flapDeg,
                opacity: isStarted ? 0.14 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.45 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '50% 100%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background: 'linear-gradient(0deg, #F5EFE1 0%, #EAE1CE 100%)',
                border: '1px solid #9FB185',
                borderTop: '1.5px dashed #8FA472',
                boxShadow: '0 -10px 22px rgba(54, 64, 43, 0.16)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-1/2 flex-col items-center justify-start overflow-hidden rounded-b-[12px] pt-8 text-center"
            >
              <img
                src="/images/backgrounds/bg-fairy-letter.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[200%] w-full object-cover object-bottom opacity-55"
              />
              <p style={LORA} className="relative z-10 text-xs italic text-[#526341]">
                {cleanGuest ? `Gửi tới ${cleanGuest}` : 'Gửi người thương quý'}
              </p>
              <p
                style={CORMORANT}
                className="relative z-10 mt-1 text-sm font-semibold tracking-[0.18em] text-[#36402B]"
              >
                {dottedDate}
              </p>
            </motion.div>

            {/* VERTICAL OLIVE TWINE RIBBON */}
            <motion.div
              aria-hidden="true"
              animate={{ opacity: twineAlpha, scaleY: isStarted ? 0.3 : 1 }}
              transition={isDragging ? dragTrans : { duration: 0.85, ease: SILK_EASE }}
              className="pointer-events-none absolute inset-y-0 left-1/2 z-30 flex -translate-x-1/2 gap-1"
            >
              <span className="h-full w-[2px] bg-[#6E8652]/80" />
              <span className="h-full w-[1.5px] bg-[#8CA36F]/75" />
            </motion.div>

            {/* CENTER 8-POINT GOLDEN STAR SEAL (TWINKLES & BLOOMS OUTWARD) */}
            <motion.div
              animate={{
                opacity: twineAlpha,
                rotate: isStarted ? 140 : p * 75,
                scale: isStarted ? 1.45 : 1 + p * 0.15,
              }}
              transition={isDragging ? dragTrans : { duration: 0.95, ease: SILK_EASE }}
              className="pointer-events-none absolute left-1/2 top-1/2 z-40 flex h-[70px] w-[70px] -translate-x-1/2 -translate-y-1/2 items-center justify-center"
            >
              <svg viewBox="0 0 80 80" className="h-full w-full drop-shadow-[0_6px_14px_rgba(148,116,32,0.45)]">
                <path
                  d="M40 4 L47 26 L70 18 L54 37 L76 48 L52 51 L58 75 L40 57 L22 75 L28 51 L4 48 L26 37 L10 18 L33 26 Z"
                  fill="#F2D15B"
                  stroke="#A88228"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="40" cy="40" r="14" fill="#FAF0C4" stroke="#B68E30" strokeWidth="1.2" />
              </svg>
              <span
                style={CORMORANT}
                className="absolute text-xs font-bold italic text-[#5B4412]"
              >
                {sealText}
              </span>
            </motion.div>
          </div>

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
                minHeight: '48px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #5D7447 0%, #75905B 100%)',
                color: '#FAF6EC',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -8px rgba(72, 92, 52, 0.5)',
              }}
              className="cursor-pointer rounded-full transition hover:brightness-105 active:scale-[0.98]"
            >
              Mở thư sao vàng
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 14. T2T-012 (NGÔI NHÀ CỔ TÍCH — REN KEM & NƠ HỒNG) — HỘP NHẠC CỔ TÍCH POP-UP BUNG CÁNH REN
  //     3D Scalloped Blossom Roof Lid + Unfolding Twin Lace Wings + Rising Sunlit Cameo Portrait
  // =========================================================================
  if (architecture === 'cinema-cottage-door') {
    const openAmt = isStarted ? 1 : Math.min(0.88, p);
    const lidLiftDeg = openAmt * 136;
    const wingAngle = openAmt * 38;
    const wingShift = openAmt * 66;
    const bowAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.45);
    const boxW = contained ? 266 : 316;
    const boxH = contained ? 332 : 386;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#E8E3D2',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#523E38',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        <img
          src="/images/backgrounds/bg-cottage-lace.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-38 blur-[5px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(251,246,236,0.54) 0%, rgba(226,216,196,0.84) 84%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        {renderAmbientSparks('#F4B4C6')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[368px] flex-col items-center gap-4"
        >
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#B35D74]">
            ✿ Hộp Nhạc Cổ Tích Ren Kem &amp; Nơ Hồng ✿
          </p>

          {/* 3D STORYBOOK POP-UP MUSIC BOX STAGE */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${boxW}px`,
              height: `${boxH}px`,
              perspective: '1400px',
              cursor: 'pointer',
            }}
            className="relative flex items-center justify-center"
          >
            {/* Left Scalloped Lace Pop-Up Wing */}
            <motion.div
              animate={{
                x: `-${wingShift}px`,
                rotateZ: -wingAngle * 0.42,
                rotateY: -openAmt * 32,
                opacity: isStarted ? 0.35 : 0.94,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.25 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '25% 88%',
                background: 'linear-gradient(160deg, #FFFBF3 0%, #F4E8D4 100%)',
                border: '2px dashed #DFB2BF',
                boxShadow: '-10px 12px 26px rgba(132, 74, 88, 0.2)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-y-6 left-2 z-10 w-[52%] rounded-l-[24px] rounded-tr-[60px]"
            />

            {/* Right Scalloped Lace Pop-Up Wing */}
            <motion.div
              animate={{
                x: `${wingShift}px`,
                rotateZ: wingAngle * 0.42,
                rotateY: openAmt * 32,
                opacity: isStarted ? 0.35 : 0.94,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.25 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '75% 88%',
                background: 'linear-gradient(200deg, #FFFBF3 0%, #F4E8D4 100%)',
                border: '2px dashed #DFB2BF',
                boxShadow: '10px 12px 26px rgba(132, 74, 88, 0.2)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-y-6 right-2 z-10 w-[52%] rounded-r-[24px] rounded-tl-[60px]"
            />

            {/* Center Illuminated Keepsake Stage (Rises Up Like a Pop-Up Music Box Medallion) */}
            <motion.div
              animate={{
                y: isStarted ? -16 : -(openAmt * 14),
                scale: isStarted ? 1.05 : 0.92 + openAmt * 0.1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.95, delay: isStarted ? 0.35 : 0, ease: SILK_EASE }
              }
              style={{
                border: '2px solid #E5BAC7',
                boxShadow: '0 24px 50px -16px rgba(142, 78, 96, 0.36)',
                willChange: 'transform',
              }}
              className="relative z-20 flex h-[92%] w-[86%] flex-col items-center justify-center overflow-hidden rounded-[26px] bg-[#FFFDF8] px-5 py-6 text-center"
            >
              <img
                src="/images/backgrounds/bg-cottage-lace.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-88"
              />
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(circle at 50% 44%, rgba(255,244,218,0.82) 0%, rgba(252,232,238,0.34) 64%, transparent 100%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Floating Musical Notes & Blossoms Rising When Opened */}
              <motion.div
                aria-hidden="true"
                animate={{
                  opacity: isStarted ? [0, 0.95, 0.7] : openAmt * 0.75,
                  y: isStarted ? -14 : 6,
                }}
                transition={{ duration: 1.5, delay: isStarted ? 0.4 : 0, ease: SILK_EASE }}
                className="pointer-events-none absolute inset-x-4 top-4 z-10 flex justify-between text-xs text-[#C46C84]"
              >
                <span>♪</span>
                <span>✿</span>
                <span>♫</span>
              </motion.div>

              <div className="relative z-10 flex flex-col items-center">
                {coverPhoto && (
                  <div className="mb-2.5 h-24 w-24 overflow-hidden rounded-full border-2 border-[#E4B3C1] bg-white p-1 shadow-md sm:h-28 sm:w-28">
                    <img
                      src={coverPhoto}
                      alt={fullCoupleLine}
                      className="h-full w-full rounded-full object-cover object-top"
                    />
                  </div>
                )}
                <span className="text-[8px] font-bold uppercase tracking-[0.26em] text-[#C46C84]">
                  {isBirthday ? 'Chúc mừng sinh nhật' : 'Chào đón bạn tới tiệc'}
                </span>
                <h2
                  style={PLAYFAIR}
                  className={`mt-1 italic font-semibold leading-tight text-[#523E38] ${
                    contained ? 'text-[19px]' : 'text-[23px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <p
                  style={CORMORANT}
                  className="mt-1 text-sm font-semibold tracking-[0.16em] text-[#B35D74]"
                >
                  {dottedDate}
                </p>
              </div>
            </motion.div>

            {/* Front Fairy Blossom Roof Lid */}
            <motion.div
              animate={{
                rotateX: lidLiftDeg,
                y: isStarted ? -26 : -(openAmt * 18),
                opacity: isStarted ? 0.08 : 1,
              }}
              transition={
                isDragging
                  ? dragTrans
                  : { duration: 1.9, delay: isStarted ? 0.22 : 0, ease: SILK_EASE }
              }
              style={{
                transformOrigin: '50% 0%',
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                background: 'linear-gradient(180deg, #FBF2F5 0%, #F4DCE4 58%, #EBC7D4 100%)',
                border: '2px solid #D995AA',
                boxShadow: '0 16px 34px rgba(154, 82, 104, 0.28)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute inset-x-[7%] top-[4%] z-30 flex h-[60%] flex-col items-center justify-between overflow-hidden rounded-t-[26px] rounded-b-[44%] px-5 pb-6 pt-5 text-center"
            >
              <span className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-[#B35D74]">
                {cleanGuest ? `Gửi tới ${cleanGuest}` : 'Trân trọng kính mời'}
              </span>
              <div>
                <p style={PLAYFAIR} className="italic text-2xl font-semibold leading-tight text-[#523E38]">
                  {coupleLine}
                </p>
                <p style={CORMORANT} className="mt-1 text-xs font-semibold tracking-[0.18em] text-[#B35D74]">
                  {dottedDate}
                </p>
              </div>
              <span className="h-1 w-14 rounded-full bg-white/70" />
            </motion.div>

            {/* Sculpted Pastel Pink Satin Ribbon Bow Untying Across Center */}
            <motion.div
              animate={{
                opacity: bowAlpha,
                scale: isStarted ? 1.35 : 1 + openAmt * 0.14,
                y: isStarted ? 20 : 0,
              }}
              transition={isDragging ? dragTrans : { duration: 0.9, ease: SILK_EASE }}
              className="pointer-events-none absolute left-1/2 top-[60%] z-40 -translate-x-1/2 -translate-y-1/2"
            >
              <svg viewBox="0 0 120 74" className="h-16 w-28 drop-shadow-[0_8px_16px_rgba(168,82,106,0.42)]" fill="none">
                <path d="M60 32 C38 8, 12 18, 22 38 C30 50, 48 44, 60 34 Z" fill="#F4B7C8" stroke="#C96D88" strokeWidth="1.6" />
                <path d="M60 32 C82 8, 108 18, 98 38 C90 50, 72 44, 60 34 Z" fill="#F9CDD9" stroke="#C96D88" strokeWidth="1.6" />
                <path d="M56 36 C44 50, 34 62, 26 70 M64 36 C76 50, 86 62, 94 70" stroke="#DF8CA4" strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="60" cy="34" r="9" fill="#E48EA6" stroke="#FFFFFF" strokeWidth="2" />
                <circle cx="60" cy="34" r="3" fill="#FFF8FA" />
              </svg>
            </motion.div>
          </div>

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
                minHeight: '46px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #C46C84 0%, #DF8BA2 100%)',
                color: '#FFFDFB',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 12px 26px -8px rgba(196, 108, 132, 0.46)',
              }}
              className="cursor-pointer rounded-full border border-white/45 transition hover:brightness-105 active:scale-[0.98]"
            >
              Mở hộp nhạc cổ tích
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 15. T2T-016 (ĐÔI THIÊN NGA ROCOCO) — GƯƠNG HOÀNG GIA ĐÔI THIÊN NGA TAN SƯƠNG HỒ
  //     Ornate Gilded Rococo Mirror + Twin Swan Crest + Expanding Lake-Ripple Mist Dissolve
  // =========================================================================
  if (architecture === 'cinema-swan-mirror') {
    const mistOpacity = isStarted ? 0 : Math.max(0, 1 - p * 1.15);
    const mistScale = isStarted ? 1.38 : 1 + p * 0.22;
    const mirrorW = contained ? 256 : 298;
    const mirrorH = contained ? 332 : 386;

    return (
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          touchAction: 'none',
          backgroundColor: '#EAE0D2',
          fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
          color: '#42342A',
        }}
        className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
      >
        {/* Soft Rose-Garden & Twin Swan Atmosphere Matching Artwork #3 */}
        <img
          src="/images/backgrounds/bg-swan-rococo.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-40 blur-[5px]"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(250,242,228,0.48) 0%, rgba(224,210,192,0.82) 82%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {renderAmbientSparks('#F2DCA8')}

        <motion.div
          animate={
            isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 1.25, ease: SILK_EASE }}
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8E6C36]">
            ✦ Gương hoàng gia đôi thiên nga ✦
          </p>

          {/* ORNATE GILDED ROCOCO ROYAL MIRROR */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              width: `${mirrorW}px`,
              height: `${mirrorH}px`,
              cursor: 'pointer',
            }}
            className="relative flex items-center justify-center"
          >
            {/* Outer Sculpted Antique-Gold Rococo Oval/Arch Frame */}
            <div
              style={{
                background:
                  'linear-gradient(145deg, #F3DFB1 0%, #C6A15B 36%, #9A7435 66%, #E5CA8B 100%)',
                boxShadow:
                  '0 28px 58px -18px rgba(66, 52, 42, 0.48), inset 0 2px 4px rgba(255,255,255,0.75)',
              }}
              className="relative flex h-full w-full items-center justify-center rounded-[145px] p-[9px]"
            >
              {/* Inner Pearl Bevel Molding */}
              <div
                style={{
                  border: '2px solid rgba(255, 250, 240, 0.85)',
                }}
                className="relative h-full w-full overflow-hidden rounded-[136px] bg-[#FAF2E4] shadow-inner"
              >
                {/* CRYSTAL CLEAR INVITATION REFLECTION REVEALED AS MIST CLEARS */}
                <div className="relative flex h-full w-full flex-col items-center justify-center px-5 text-center">
                  <img
                    src="/images/backgrounds/bg-swan-rococo.jpg"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
                  />
                  <motion.div
                    animate={{
                      scale: isStarted ? 1.04 : 0.94 + p * 0.06,
                      opacity: isStarted ? 1 : 0.35 + p * 0.65,
                    }}
                    transition={
                      isDragging
                        ? dragTrans
                        : { duration: 1.85, delay: isStarted ? 0.35 : 0, ease: SILK_EASE }
                    }
                    className="relative z-10 flex flex-col items-center pt-5"
                  >
                    {coverPhoto && (
                      <div className="mb-3 h-24 w-20 overflow-hidden rounded-[999px] border border-[#C6A15B] bg-white/85 p-1 shadow-md sm:h-28 sm:w-22">
                        <img
                          src={coverPhoto}
                          alt={fullCoupleLine}
                          className="h-full w-full rounded-[999px] object-cover object-top"
                        />
                      </div>
                    )}
                    <h2
                      style={PLAYFAIR}
                      className={`italic font-semibold leading-tight text-[#42342A] ${
                        contained ? 'text-2xl' : 'text-[27px]'
                      }`}
                    >
                      {coupleLine}
                    </h2>
                    <div className="my-2 h-px w-12 bg-[#C6A15B]/75" />
                    <p
                      style={CORMORANT}
                      className="text-sm font-semibold tracking-[0.16em] text-[#8E6C36]"
                    >
                      {dottedDate}
                    </p>
                    <p style={LORA} className="mt-1 text-[10.5px] italic text-[#6D5B4E]">
                      {cleanGuest ? `Trân trọng kính mời ${cleanGuest}` : 'Hồ Thiên Nga Vườn Hồng'}
                    </p>
                  </motion.div>
                </div>

                {/* MISTY PEARL-LAKE MIRROR VEIL (CLEARS RADIALLY LIKE RIPPLES ON WATER) */}
                <motion.div
                  animate={{
                    opacity: mistOpacity,
                    scale: mistScale,
                  }}
                  transition={isDragging ? dragTrans : { duration: 2.15, ease: SILK_EASE }}
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(255,253,248,0.92) 0%, rgba(235,232,226,0.94) 55%, rgba(215,212,216,0.96) 100%)',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center backdrop-blur-[10px]"
                >
                  {/* Specular Diagonal Mirror Glint */}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(130deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.12) 28%, transparent 50%, rgba(255,255,255,0.28) 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />

                  {/* Delicate Twin Swan Heart-Silhouette Vector Crest */}
                  <svg
                    viewBox="0 0 120 68"
                    aria-hidden="true"
                    className="relative z-10 h-12 w-22 text-[#9E7940]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  >
                    <path d="M22 52 C26 30, 44 12, 57 22 C60 25, 60 32, 60 36" />
                    <path d="M98 52 C94 30, 76 12, 63 22 C60 25, 60 32, 60 36" />
                    <path d="M16 52 Q38 42 56 54" />
                    <path d="M104 52 Q82 42 64 54" />
                    <path d="M26 58 Q60 63 94 58" strokeOpacity="0.45" strokeDasharray="3 4" />
                  </svg>

                  <p className="relative z-10 mt-2 text-[9px] font-bold uppercase tracking-[0.28em] text-[#9E7940]">
                    TRÂN TRỌNG KÍNH MỜI
                  </p>
                  <p
                    style={PLAYFAIR}
                    className="relative z-10 mt-1 text-2xl italic font-medium text-[#42342A]"
                  >
                    {coupleLine}
                  </p>
                  <p style={LORA} className="relative z-10 mt-1.5 text-xs italic text-[#7B695B]">
                    {cleanGuest ? `Gửi tới ${cleanGuest}` : dottedDate}
                  </p>
                  <span className="relative z-10 mt-4 rounded-full border border-[#C6A15B]/70 bg-white/75 px-3.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8E6C36]">
                    Chạm mặt gương
                  </span>
                </motion.div>

                {/* 3 CONCENTRIC GOLDEN SWAN-LAKE RIPPLE RINGS ON OPEN */}
                {isStarted &&
                  [0, 0.25, 0.5].map((delay, rIdx) => (
                    <motion.div
                      key={rIdx}
                      aria-hidden="true"
                      initial={{ scale: 0.25, opacity: 0.85 }}
                      animate={{ scale: 2.6, opacity: 0 }}
                      transition={{ duration: 1.9, delay, ease: SILK_EASE }}
                      style={{
                        border: '1.5px solid #D9B66C',
                        boxShadow: '0 0 22px rgba(217, 182, 108, 0.45)',
                      }}
                      className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    />
                  ))}
              </div>
            </div>
          </div>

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
                minHeight: '48px',
                padding: '0 30px',
                background: 'linear-gradient(135deg, #9E7940 0%, #C29C5E 100%)',
                color: '#FFFDF8',
                fontSize: '12px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 24px -8px rgba(138, 102, 46, 0.5)',
              }}
              className="cursor-pointer rounded-full transition hover:brightness-105 active:scale-[0.98]"
            >
              Chạm gương mở thiệp
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // 5. T2T-005 (THIẾT KẾ ĐỘC BẢN MỚI) — HỘP TRÂM HOA TRÀ LỤA ĐÀO 8 CÁNH XOAY MỞ
  //    Couture Circular Rose-Gold Jewelry Medallion + Rotating Clasp +
  //    Untying Satin Ribbons + 8-Petal Spiraling Silk Camellia Iris Aperture
  // =========================================================================
  const claspSpin = isStarted ? 135 : p * 110;
  const claspAlpha = isStarted ? 0 : Math.max(0, 1 - p * 1.5);
  const ribbonPull = isStarted ? 118 : p * 84;
  const irisSpin = isStarted ? 72 : p * 46;
  const irisSpread = isStarted ? 116 : p * 64;
  const medallionSize = contained ? 268 : 308;

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      style={{
        touchAction: 'none',
        background:
          'radial-gradient(circle at 50% 34%, #6C2336 0%, #4A1524 52%, #2B0B14 100%)',
        fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
        color: '#FFF6F2',
      }}
      className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-4 py-6"
    >
      {/* Warm Rose-Gold Atelier Spotlight Glow */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, rgba(246, 198, 186, 0.24) 0%, rgba(196, 108, 124, 0.08) 44%, transparent 72%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {renderAmbientSparks('#FAD4CA')}

      <motion.div
        animate={
          isFinishing
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 1.25, ease: SILK_EASE }}
        className="relative z-10 flex w-full max-w-[360px] flex-col items-center gap-5"
      >
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#F4C7BC]">
            {isBirthday ? 'Couture Cameo Keepsake' : 'Trân trọng kính mời'}
          </p>
          {cleanGuest && (
            <p style={GREAT_VIBES} className="text-2xl text-[#FFF5F0] sm:text-[26px]">
              Kính gửi {cleanGuest}
            </p>
          )}
        </div>

        {/* CIRCULAR ROSE-GOLD COUTURE MEDALLION + 8-PETAL SPIRALING SILK IRIS */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            onDirectOpen();
          }}
          style={{
            width: `${medallionSize}px`,
            height: `${medallionSize}px`,
            cursor: 'pointer',
          }}
          className="relative flex items-center justify-center"
        >
          {/* Ambient Luminous Rose-Gold Halo Behind Medallion */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: isStarted ? 1.18 : 1 + p * 0.1,
              opacity: isStarted ? 0.92 : 0.55 + p * 0.25,
            }}
            transition={isDragging ? dragTrans : { duration: 1.8, ease: SILK_EASE }}
            style={{
              background:
                'radial-gradient(circle, rgba(252,213,200,0.45) 0%, rgba(212,126,134,0.16) 58%, transparent 74%)',
            }}
            className="pointer-events-none absolute -inset-6 rounded-full"
          />

          {/* Outer Brushed Rose-Gold Fluted Jewelry Bezel */}
          <div
            style={{
              background:
                'conic-gradient(from 35deg, #F8DDD5, #D5888A, #9C4953, #EBB4AA, #FFF0EA, #C7747B, #9A4650, #F8DDD5)',
              boxShadow:
                '0 28px 60px -16px rgba(18, 4, 9, 0.72), inset 0 1px 3px rgba(255,255,255,0.65)',
            }}
            className="relative h-full w-full rounded-full p-[9px]"
          >
            {/* Engraved Watchmaker Compass Ring Ticks */}
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            >
              <circle
                cx="100"
                cy="100"
                r="96"
                fill="none"
                stroke="#FFF5F0"
                strokeWidth="0.7"
                strokeDasharray="1.5 7.5"
              />
            </svg>

            {/* INNER APERTURE CHAMBER */}
            <div
              style={{
                background: 'radial-gradient(circle at 50% 42%, #FFFDFB 0%, #FCECE7 65%, #F2D2C9 100%)',
                boxShadow: 'inset 0 4px 18px rgba(112, 42, 54, 0.26)',
              }}
              className="relative h-full w-full overflow-hidden rounded-full border border-white/70"
            >
              {/* 1. REVEALED PEARLESCENT COUPLE CAMEO (SHINES THROUGH AS 8 PETALS SPIRAL OPEN) */}
              <motion.div
                animate={{
                  scale: isStarted ? 1.04 : 0.88 + p * 0.12,
                  opacity: isStarted ? 1 : 0.72 + p * 0.28,
                }}
                transition={
                  isDragging
                    ? dragTrans
                    : { duration: 2.0, delay: isStarted ? 0.55 : 0, ease: SILK_EASE }
                }
                style={{ willChange: 'transform, opacity' }}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
              >
                {coverPhoto && (
                  <img
                    src={coverPhoto}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-top opacity-28"
                  />
                )}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 48%, rgba(255,252,250,0.88) 0%, rgba(252,235,230,0.84) 62%, rgba(242,206,198,0.92) 100%)',
                  }}
                  className="pointer-events-none absolute inset-0"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-full border border-[#D48D88]/55"
                />

                <p className="relative z-10 text-[8.5px] font-bold uppercase tracking-[0.28em] text-[#B25461]">
                  {isBirthday ? 'Sweet Milestone' : 'Save The Date'}
                </p>
                <h2
                  style={{
                    ...GREAT_VIBES,
                    background:
                      'linear-gradient(125deg, #8F3344 0%, #D2737A 50%, #862B3C 100%)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                  className={`relative z-10 mt-1.5 px-2 leading-[1.08] ${
                    contained ? 'text-[27px]' : 'text-[32px]'
                  }`}
                >
                  {coupleLine}
                </h2>
                <div className="relative z-10 my-2 flex items-center gap-2">
                  <span className="h-px w-6 bg-[#D7928C]" />
                  <span className="text-[10px] text-[#C46974]">✦</span>
                  <span className="h-px w-6 bg-[#D7928C]" />
                </div>
                <p
                  style={CORMORANT}
                  className="relative z-10 text-sm font-bold tracking-[0.16em] text-[#6B2635] sm:text-base"
                >
                  {dottedDate}
                </p>
              </motion.div>

              {/* 2. 8-PETAL SPIRALING SILK CAMELLIA IRIS SHUTTER */}
              <div className="pointer-events-none absolute inset-0 z-20">
                {Array.from({ length: 8 }).map((_, idx) => {
                  const baseAngle = idx * 45;
                  const isEven = idx % 2 === 0;
                  return (
                    <motion.div
                      key={idx}
                      animate={{
                        rotate: baseAngle + irisSpin,
                        opacity: isStarted ? 0.04 : 1,
                      }}
                      transition={
                        isDragging
                          ? dragTrans
                          : {
                              duration: 2.05,
                              delay: isStarted ? 0.36 + idx * 0.04 : 0,
                              ease: SILK_EASE,
                            }
                      }
                      style={{
                        transformOrigin: '50% 50%',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute inset-0"
                    >
                      <motion.div
                        animate={{
                          y: -irisSpread,
                          x: isStarted ? 24 : p * 14,
                          scale: isStarted ? 0.88 : 1,
                        }}
                        transition={
                          isDragging
                            ? dragTrans
                            : {
                                duration: 2.05,
                                delay: isStarted ? 0.36 + idx * 0.04 : 0,
                                ease: SILK_EASE,
                              }
                        }
                        style={{
                          width: '66%',
                          height: '66%',
                          left: '17%',
                          top: '-4%',
                          borderRadius: '64% 36% 72% 28% / 58% 42% 58% 42%',
                          background: isEven
                            ? 'linear-gradient(160deg, #FFF7F4 0%, #F7D9D2 54%, #E6B1AB 100%)'
                            : 'linear-gradient(160deg, #FDF0EC 0%, #F1C8C1 52%, #DC9B97 100%)',
                          border: '1px solid rgba(255, 248, 245, 0.72)',
                          boxShadow:
                            '0 6px 16px rgba(108, 35, 52, 0.24), inset 0 2px 6px rgba(255,255,255,0.65)',
                          willChange: 'transform',
                        }}
                        className="absolute"
                      />
                    </motion.div>
                  );
                })}
              </div>

              {/* 3. TWIN FLOWING CORAL-PEACH SATIN RIBBONS (UNTIE & GLIDE LEFT/RIGHT) */}
              <motion.div
                aria-hidden="true"
                animate={{
                  x: -ribbonPull,
                  rotate: isStarted ? -16 : -p * 10,
                  opacity: claspAlpha,
                }}
                transition={isDragging ? dragTrans : { duration: 1.15, ease: SILK_EASE }}
                style={{
                  background:
                    'linear-gradient(90deg, #A33F52 0%, #D97782 55%, #F2B5B8 100%)',
                  boxShadow: '0 4px 12px rgba(92, 24, 38, 0.35)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute left-0 top-1/2 z-30 h-[16px] w-1/2 -translate-y-1/2"
              />
              <motion.div
                aria-hidden="true"
                animate={{
                  x: ribbonPull,
                  rotate: isStarted ? 16 : p * 10,
                  opacity: claspAlpha,
                }}
                transition={isDragging ? dragTrans : { duration: 1.15, ease: SILK_EASE }}
                style={{
                  background:
                    'linear-gradient(270deg, #A33F52 0%, #D97782 55%, #F2B5B8 100%)',
                  boxShadow: '0 4px 12px rgba(92, 24, 38, 0.35)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute right-0 top-1/2 z-30 h-[16px] w-1/2 -translate-y-1/2"
              />
            </div>
          </div>

          {/* 4. CENTER ROTATING ROSE-GOLD PEARL MONOGRAM CLASP */}
          <motion.div
            animate={{
              rotate: claspSpin,
              scale: isStarted ? 0.55 : 1 - p * 0.22,
              opacity: claspAlpha,
            }}
            transition={isDragging ? dragTrans : { duration: 1.05, ease: SILK_EASE }}
            style={{
              background:
                'radial-gradient(circle at 30% 28%, #FFFDFB 0%, #F7DCD4 44%, #C7747B 100%)',
              boxShadow:
                '0 12px 26px rgba(48, 12, 22, 0.58), inset 0 0 0 3px rgba(255,255,255,0.68)',
              willChange: 'transform, opacity',
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-40 flex h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full sm:h-[82px] sm:w-[82px]"
          >
            <div
              style={{
                background: 'linear-gradient(135deg, #9C3A4C 0%, #CE6D77 52%, #8A2E3F 100%)',
              }}
              className="flex h-[54px] w-[54px] flex-col items-center justify-center rounded-full border border-[#FAD6CC]/75 text-[#FFF8F5] shadow-inner sm:h-[60px] sm:w-[60px]"
            >
              {isBirthday ? (
                <Cake className="h-5 w-5" />
              ) : (
                <>
                  <span style={CORMORANT} className="text-[13px] font-bold tracking-[0.14em]">
                    {sealText}
                  </span>
                  <Heart className="mt-0.5 h-2.5 w-2.5 fill-[#FAD4CA] text-[#FAD4CA]" />
                </>
              )}
            </div>
          </motion.div>
        </div>

        <div className="flex w-full flex-col items-center">
          {renderPinField(true)}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDirectOpen();
            }}
            style={{
              minHeight: '46px',
              padding: '0 30px',
              background: 'linear-gradient(135deg, #F6CFC5 0%, #D98588 52%, #B54F5E 100%)',
              color: '#FFFDFC',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              boxShadow: '0 12px 28px -8px rgba(217, 133, 136, 0.52)',
            }}
            className="cursor-pointer rounded-full border border-white/40 transition hover:brightness-105 active:scale-[0.98]"
          >
            Xoay khóa mở cánh hoa
          </button>
        </div>
      </motion.div>
    </div>
  );
};
