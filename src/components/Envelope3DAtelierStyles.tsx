import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { Envelope3DArchitectureId } from '../utils/templateEnvelopeSignatures';
import { ExtraEnvelopePalette } from './Envelope3DExtraStyles';
import { SmartCoupleNames } from './SmartCoupleNames';

export const ATELIER_NEW_ENVELOPE_ARCHITECTURES = new Set<Envelope3DArchitectureId>([
  'wax-ribbon-untie',
  'lotus-bloom-3d',
  'vintage-locket',
  'sliding-glass-shoji',
  'polaroid-fan-deal',
  'glass-bell-jar',
  'hourglass-flip',
  'zipper-pouch-peel',
]);

interface Envelope3DAtelierStylesProps {
  architecture: Envelope3DArchitectureId;
  palette: ExtraEnvelopePalette;
  phase: 'sealed' | 'unsealing' | 'lifting' | 'finishing';
  tilt: { rx: number; ry: number };
  contained: boolean;
  groomName: string;
  brideName: string;
  shortDate: string;
  weddingDateDisplay: string;
  initials: string;
  isBirthday: boolean;
  coverPhoto?: string;
  dragProgress?: number;
  isDragging?: boolean;
  renderInnerInvitationFace: (compact?: boolean) => React.ReactNode;
  renderSparkleBurst: () => React.ReactNode;
  renderWaxEmblem: () => React.ReactNode;
}

const SERIF_FONT = {
  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
} as const;

export const Envelope3DAtelierStyles: React.FC<Envelope3DAtelierStylesProps> = ({
  architecture,
  palette,
  phase,
  tilt,
  contained,
  groomName,
  brideName,
  shortDate,
  weddingDateDisplay,
  initials,
  isBirthday,
  coverPhoto,
  dragProgress = 0,
  isDragging = false,
  renderInnerInvitationFace,
  renderSparkleBurst,
  renderWaxEmblem,
}) => {
  const isStarted = phase !== 'sealed';
  const isLifting = phase === 'lifting' || phase === 'finishing';
  const isFinishing = phase === 'finishing';
  const p = isStarted ? 0 : Math.max(0, Math.min(1, dragProgress));
  const dragTrans = { duration: 0.04, ease: 'linear' as const };
  const stageSize = contained
    ? 'h-[285px] max-w-[300px]'
    : 'h-[322px] max-w-[342px] sm:h-[352px] sm:max-w-[382px]';

  // --------------------------------------------------------------------
  // STYLE 17: WAX RIBBON UNTIE (Tháo Dây Ruy-Băng Lụa & Mở Nơ 3D)
  // --------------------------------------------------------------------
  if (architecture === 'wax-ribbon-untie') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.88, rotateX: 14 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.08 : 1,
          rotateX: isStarted ? 4 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative w-full overflow-visible ${stageSize}`}
      >
        {/* Inner Illuminated Invitation Card */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.09 : isLifting ? 1.03 : 0.92 + p * 0.06,
            y: isLifting ? -12 : 0,
            z: isLifting ? 34 : -6,
          }}
          transition={isDragging ? dragTrans : { duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            boxShadow: '0 26px 64px rgba(0,0,0,0.42)',
          }}
          className="absolute inset-2 z-10 overflow-hidden rounded-[22px] border-2"
        >
          {renderInnerInvitationFace()}
          {renderSparkleBurst()}
        </motion.div>

        {/* Left & Right Frosted Vellum Wrap Panels (Peel back in 3D after ribbon unties) */}
        <motion.div
          animate={{
            rotateY: isLifting ? -115 : isStarted ? -78 : -p * 34,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : { duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transformOrigin: 'left center',
            background: palette.envLeftFlap,
            borderColor: palette.trimColor,
            boxShadow: 'inset -12px 0 24px rgba(0,0,0,0.1)',
          }}
          className="absolute inset-y-0 left-0 z-20 w-[51%] rounded-l-[24px] border-2 border-r"
        />
        <motion.div
          animate={{
            rotateY: isLifting ? 115 : isStarted ? 78 : p * 34,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : { duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transformOrigin: 'right center',
            background: palette.envRightFlap,
            borderColor: palette.trimColor,
            boxShadow: 'inset 12px 0 24px rgba(0,0,0,0.1)',
          }}
          className="absolute inset-y-0 right-0 z-20 w-[51%] rounded-r-[24px] border-2 border-l"
        />

        {/* Horizontal & Vertical Satin Ribbons Sliding Off */}
        <motion.div
          animate={{
            scaleX: isStarted ? 0.1 : 1 - p * 0.45,
            opacity: isStarted ? 0 : 1 - p * 0.65,
          }}
          transition={isDragging ? dragTrans : { duration: 0.55 }}
          style={{
            background: palette.linerBg,
            boxShadow: `0 4px 16px ${palette.waxGlow}`,
          }}
          className="pointer-events-none absolute inset-x-0 top-1/2 z-30 h-5 -translate-y-1/2"
        />
        <motion.div
          animate={{
            scaleY: isStarted ? 0.1 : 1 - p * 0.45,
            opacity: isStarted ? 0 : 1 - p * 0.65,
          }}
          transition={isDragging ? dragTrans : { duration: 0.55 }}
          style={{
            background: palette.linerBg,
            boxShadow: `0 4px 16px ${palette.waxGlow}`,
          }}
          className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-5 -translate-x-1/2"
        />

        {/* Sculptural Satin Bow & Wax Medallion Center */}
        <motion.div
          animate={{
            scale: isStarted ? 1.25 : 1 + p * 0.12,
            y: isStarted ? 38 : p * 22,
            opacity: isStarted ? 0 : 1 - p * 0.45,
          }}
          transition={isDragging ? dragTrans : { duration: 0.55 }}
          className="pointer-events-none absolute left-1/2 top-1/2 z-40 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
        >
          {/* Left & Right Silk Bow Loops */}
          <div className="relative flex items-center justify-center">
            <motion.span
              animate={{ x: isStarted ? -34 : -p * 18, rotate: -18 - p * 14 }}
              transition={isDragging ? dragTrans : { duration: 0.5 }}
              style={{ background: palette.linerBg, borderColor: palette.trimColor }}
              className="h-9 w-12 rounded-l-full rounded-r-md border shadow-md"
            />
            <motion.span
              animate={{ x: isStarted ? 34 : p * 18, rotate: 18 + p * 14 }}
              transition={isDragging ? dragTrans : { duration: 0.5 }}
              style={{ background: palette.linerBg, borderColor: palette.trimColor }}
              className="h-9 w-12 rounded-r-full rounded-l-md border shadow-md"
            />
            <div
              style={{
                background: palette.waxOuter,
                boxShadow: `0 10px 26px ${palette.waxGlow}`,
              }}
              className="absolute flex h-14 w-14 items-center justify-center rounded-full border border-white/50"
            >
              <div
                style={{ background: palette.waxInner, color: palette.waxText }}
                className="flex h-11 w-11 items-center justify-center rounded-full"
              >
                {renderWaxEmblem()}
              </div>
            </div>
          </div>
          {/* Dangling Ribbon Tails */}
          <div className="mt-0.5 flex gap-3">
            <motion.span
              animate={{ y: p * 16, rotate: 14 + p * 12 }}
              transition={isDragging ? dragTrans : { duration: 0.45 }}
              style={{ background: palette.linerBg }}
              className="h-12 w-3.5 rounded-b-sm shadow"
            />
            <motion.span
              animate={{ y: p * 16, rotate: -14 - p * 12 }}
              transition={isDragging ? dragTrans : { duration: 0.45 }}
              style={{ background: palette.linerBg }}
              className="h-12 w-3.5 rounded-b-sm shadow"
            />
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 18: LOTUS BLOOM 8 PETALS 3D (Đóa Sen 8 Cánh Nở Rộ 3D)
  // --------------------------------------------------------------------
  if (architecture === 'lotus-bloom-3d') {
    const petalAngles = [0, 45, 90, 135, 180, 225, 270, 315];
    return (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.85, rotateX: 16 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.08 : 1,
          rotateX: isStarted ? 4 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative flex w-full items-center justify-center overflow-visible ${stageSize}`}
      >
        {/* Emerging Invitation Card from Lotus Core */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.08 : isLifting ? 1.02 : isStarted ? 0.92 : 0.72 + p * 0.16,
            opacity: isStarted ? 1 : 0.25 + p * 0.65,
            z: isLifting ? 42 : isStarted ? 18 : -10,
          }}
          transition={isDragging ? dragTrans : { duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            boxShadow: '0 26px 64px rgba(0,0,0,0.42)',
          }}
          className="absolute inset-2 z-20 overflow-hidden rounded-[24px] border-2"
        >
          {renderInnerInvitationFace()}
          {renderSparkleBurst()}
        </motion.div>

        {/* 8 Sculptural Radial Lotus Petals Opening Outward in 3D */}
        <div className="pointer-events-none relative z-30 flex h-[270px] w-[270px] items-center justify-center sm:h-[300px] sm:w-[300px]">
          {petalAngles.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const spread = isLifting ? 148 : isStarted ? 112 : 18 + p * 74;
            const tx = Math.cos(rad) * spread;
            const ty = Math.sin(rad) * spread;
            return (
              <motion.div
                key={deg}
                animate={{
                  x: tx,
                  y: ty,
                  rotate: deg + (isStarted ? 16 : p * 10),
                  scale: isLifting ? 0.76 : 1 - p * 0.1,
                  opacity: isFinishing ? 0 : isLifting ? 0.25 : 0.96,
                }}
                transition={
                  isDragging
                    ? dragTrans
                    : { duration: 0.92, delay: idx * 0.025, ease: [0.22, 1, 0.36, 1] }
                }
                style={{
                  background: idx % 2 === 0 ? palette.envTopFlap : palette.envBase,
                  borderColor: palette.trimColor,
                  boxShadow: '0 10px 26px rgba(0,0,0,0.22)',
                }}
                className="absolute h-28 w-16 rounded-t-full rounded-b-[45%] border"
              />
            );
          })}

          {/* Lotus Heart Crest */}
          <motion.div
            animate={{
              scale: isStarted ? 0.2 : 1 - p * 0.35,
              opacity: isStarted ? 0 : 1 - p * 0.7,
            }}
            transition={isDragging ? dragTrans : { duration: 0.45 }}
            style={{
              background: palette.waxOuter,
              boxShadow: `0 0 34px ${palette.waxGlow}`,
            }}
            className="relative z-40 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-white/60 text-center"
          >
            <span
              style={{ ...SERIF_FONT, color: palette.waxText }}
              className="text-lg font-bold tracking-wider"
            >
              {initials}
            </span>
            <span style={{ color: palette.waxText }} className="mt-0.5 text-[8px] font-semibold opacity-90">
              {shortDate}
            </span>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 19: VINTAGE GOLD LOCKET 3D (Mề Đay Khắc Tên Mở Bản Lề 3D)
  // --------------------------------------------------------------------
  if (architecture === 'vintage-locket') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.86, rotateX: 14 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.08 : 1,
          rotateX: isStarted ? 4 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative mx-auto w-full overflow-visible ${
          contained ? 'h-[296px] max-w-[270px]' : 'h-[335px] max-w-[304px] sm:h-[365px] sm:max-w-[332px]'
        }`}
      >
        {/* Top Heirloom Locket Bail Ring */}
        <div
          style={{ borderColor: palette.trimColor }}
          className="pointer-events-none absolute -top-5 left-1/2 z-0 h-8 w-8 -translate-x-1/2 rounded-full border-[3px] shadow-md"
        />

        {/* Locket Velvet Interior Chamber holding the Invitation Card */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.07 : isLifting ? 1.02 : 0.96,
            z: isLifting ? 22 : 0,
          }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.trimColor,
            boxShadow: `0 28px 66px rgba(0,0,0,0.48), inset 0 0 0 3px ${palette.cardBorder}`,
          }}
          className="absolute inset-0 z-10 overflow-hidden rounded-[44%] border-[4px]"
        >
          <div className="h-full w-full p-2.5">{renderInnerInvitationFace(true)}</div>
          {renderSparkleBurst()}
        </motion.div>

        {/* Hinged Engraved Front Locket Lid (Swings open left around brass hinge!) */}
        <motion.div
          animate={{
            rotateY: isLifting ? -158 : isStarted ? -125 : -p * 74,
            opacity: isFinishing ? 0 : 1,
          }}
          transition={isDragging ? dragTrans : { duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transformOrigin: 'left center',
            backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
            background: palette.envBase,
            borderColor: palette.trimColor,
            boxShadow: `0 22px 54px rgba(0,0,0,0.45), inset 0 0 24px ${palette.ambientGlow}`,
          }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-[44%] border-[4px] px-6 text-center"
        >
          {/* Filigree Inner Oval Ring */}
          <div
            style={{ borderColor: palette.trimColor }}
            className="pointer-events-none absolute inset-3.5 rounded-[44%] border border-dashed opacity-65"
          />
          <div
            style={{ background: palette.waxOuter, boxShadow: `0 8px 22px ${palette.waxGlow}` }}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50"
          >
            <Heart className="h-5 w-5 fill-current" style={{ color: palette.waxText }} />
          </div>
          <p
            style={{ color: palette.accentText }}
            className="mt-3 text-[9px] font-bold uppercase tracking-[0.28em]"
          >
            {isBirthday ? 'KEEPSAKE LOCKET' : 'FOREVER LOCKET'}
          </p>
          <div
            className="mt-1.5 w-full px-2 text-xl font-bold sm:text-2xl"
            style={{ ...SERIF_FONT, color: palette.textOnEnv }}
          >
            {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
          </div>
          <p style={{ color: palette.accentText }} className="mt-2 text-[10px] font-semibold tracking-[0.2em]">
            {weddingDateDisplay}
          </p>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 20: SLIDING GLASS SHOJI DOORS 3D (Cửa Kính Lùa Cẩm Thạch 2 Cánh)
  // --------------------------------------------------------------------
  if (architecture === 'sliding-glass-shoji') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.88, rotateX: 12 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.08 : 1,
          rotateX: isStarted ? 3 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative w-full overflow-hidden rounded-[26px] border-2 shadow-[0_32px_74px_rgba(0,0,0,0.5)] ${stageSize}`}
      >
        <div
          style={{ borderColor: palette.trimColor, background: palette.envBase }}
          className="pointer-events-none absolute inset-0 z-0 rounded-[24px] border-2"
        />

        {/* Illuminated Center Invitation Revealed Behind Frosted Glass Doors */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.07 : isLifting ? 1.01 : 0.94 + p * 0.05,
            opacity: isStarted ? 1 : 0.72 + p * 0.25,
          }}
          transition={isDragging ? dragTrans : { duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
          }}
          className="absolute inset-2.5 z-10 overflow-hidden rounded-[18px] border"
        >
          {renderInnerInvitationFace()}
          {renderSparkleBurst()}
        </motion.div>

        {/* Left & Right Frosted-Glass Lattice Shoji Panels */}
        <motion.div
          animate={{
            x: isLifting ? '-102%' : isStarted ? '-84%' : `${-p * 62}%`,
          }}
          transition={isDragging ? dragTrans : { duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: palette.isDark
              ? 'linear-gradient(135deg, rgba(20,26,42,0.88), rgba(14,18,32,0.8))'
              : 'linear-gradient(135deg, rgba(255,253,249,0.9), rgba(246,238,224,0.82))',
            borderColor: palette.trimColor,
          }}
          className="absolute inset-y-1 left-1 z-20 w-[50%] rounded-l-[20px] border-r-2 backdrop-blur-md"
        >
          {/* Brass Shoji Mullion Grid */}
          <div
            style={{ borderColor: palette.trimColor }}
            className="grid h-full w-full grid-cols-2 grid-rows-3 border-r opacity-30"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} style={{ borderColor: palette.trimColor }} className="border-[0.5px]" />
            ))}
          </div>
          {/* Right Handle Pull */}
          <span
            style={{ background: palette.trimColor }}
            className="absolute right-2.5 top-1/2 h-12 w-1.5 -translate-y-1/2 rounded-full opacity-85"
          />
        </motion.div>

        <motion.div
          animate={{
            x: isLifting ? '102%' : isStarted ? '84%' : `${p * 62}%`,
          }}
          transition={isDragging ? dragTrans : { duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: palette.isDark
              ? 'linear-gradient(225deg, rgba(20,26,42,0.88), rgba(14,18,32,0.8))'
              : 'linear-gradient(225deg, rgba(255,253,249,0.9), rgba(246,238,224,0.82))',
            borderColor: palette.trimColor,
          }}
          className="absolute inset-y-1 right-1 z-20 w-[50%] rounded-r-[20px] border-l-2 backdrop-blur-md"
        >
          <div
            style={{ borderColor: palette.trimColor }}
            className="grid h-full w-full grid-cols-2 grid-rows-3 border-l opacity-30"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} style={{ borderColor: palette.trimColor }} className="border-[0.5px]" />
            ))}
          </div>
          {/* Left Handle Pull */}
          <span
            style={{ background: palette.trimColor }}
            className="absolute left-2.5 top-1/2 h-12 w-1.5 -translate-y-1/2 rounded-full opacity-85"
          />
        </motion.div>

        {/* Center Monogram Clasp Splitting on Open */}
        <motion.div
          animate={{
            scale: isStarted ? 0.4 : 1 - p * 0.4,
            opacity: isStarted ? 0 : 1 - p * 0.85,
          }}
          transition={isDragging ? dragTrans : { duration: 0.42 }}
          style={{
            background: palette.waxOuter,
            borderColor: palette.trimColor,
            boxShadow: `0 10px 28px ${palette.waxGlow}`,
          }}
          className="pointer-events-none absolute left-1/2 top-1/2 z-30 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2"
        >
          <span style={{ ...SERIF_FONT, color: palette.waxText }} className="text-sm font-bold">
            {initials}
          </span>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 21: POLAROID FAN DEAL 3D (Xấp Ảnh Polaroid Xòe Quạt 3D)
  // --------------------------------------------------------------------
  if (architecture === 'polaroid-fan-deal') {
    const fallbackPhoto =
      coverPhoto ||
      '/images/vn-wedding/couple-studio-ivory.webp';
    return (
      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.88, rotateX: 12 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.08 : 1,
          rotateX: isStarted ? 3 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative flex w-full items-center justify-center overflow-visible ${stageSize}`}
      >
        {/* Main Center Wedding Card Rising to Spotlight */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.08 : isLifting ? 1.03 : 0.9 + p * 0.08,
            y: isLifting ? -10 : 0,
            z: isLifting ? 40 : 0,
          }}
          transition={isDragging ? dragTrans : { duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            boxShadow: '0 26px 64px rgba(0,0,0,0.4)',
          }}
          className="absolute inset-2 z-20 overflow-hidden rounded-[20px] border-2"
        >
          {renderInnerInvitationFace()}
          {renderSparkleBurst()}
        </motion.div>

        {/* Top Left Polaroid Fanning Out Left */}
        <motion.div
          animate={{
            x: isLifting ? -168 : isStarted ? -128 : -16 - p * 90,
            y: isLifting ? -18 : 6,
            rotate: isLifting ? -28 : isStarted ? -22 : -7 - p * 15,
            opacity: isFinishing ? 0 : isLifting ? 0.2 : 1,
          }}
          transition={isDragging ? dragTrans : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute z-30 w-[76%] rounded-[14px] border border-[#E6DDD0] bg-[#FFFFFF] p-2.5 pb-7 shadow-[0_22px_50px_rgba(0,0,0,0.34)]"
        >
          <div className="aspect-[4/3.6] overflow-hidden rounded-[8px] bg-[#F4EFE6]">
            <img src={fallbackPhoto} alt={groomName} className="h-full w-full object-cover" />
          </div>
          <p
            style={{ ...SERIF_FONT }}
            className="mt-2.5 text-center text-sm italic font-semibold text-[#493C30]"
          >
            {isBirthday ? `Happy Birthday ${groomName}` : `${groomName} & ${brideName}`}
          </p>
        </motion.div>

        {/* Top Front Polaroid Fanning Out Right */}
        <motion.div
          animate={{
            x: isLifting ? 172 : isStarted ? 132 : 10 + p * 95,
            y: isLifting ? 14 : -4,
            rotate: isLifting ? 26 : isStarted ? 20 : 5 + p * 14,
            opacity: isFinishing ? 0 : isLifting ? 0.18 : 1,
          }}
          transition={isDragging ? dragTrans : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute z-40 w-[78%] rounded-[14px] border border-[#E6DDD0] bg-[#FFFDF9] p-2.5 pb-7 shadow-[0_24px_56px_rgba(0,0,0,0.38)]"
        >
          <div className="relative aspect-[4/3.6] overflow-hidden rounded-[8px] bg-[#F4EFE6]">
            <img src={fallbackPhoto} alt={brideName} className="h-full w-full object-cover" />
            <span
              style={{ background: palette.waxOuter, color: palette.waxText }}
              className="absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider shadow"
            >
              {shortDate}
            </span>
          </div>
          <p
            style={{ ...SERIF_FONT }}
            className="mt-2.5 text-center text-base font-semibold text-[#493C30]"
          >
            Save The Date · {initials}
          </p>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 22: GLASS BELL JAR / CRYSTAL CLOCHE 3D (Lồng Kính Pha Lê Nhấc Mở)
  // --------------------------------------------------------------------
  if (architecture === 'glass-bell-jar') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.88, rotateX: 14 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.08 : 1,
          rotateX: isStarted ? 3 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative mx-auto flex w-full flex-col items-center justify-end overflow-visible ${
          contained ? 'h-[305px] max-w-[280px]' : 'h-[348px] max-w-[318px] sm:h-[378px] sm:max-w-[348px]'
        }`}
      >
        {/* Invitation Card Resting Inside Crystal Cloche */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.08 : isLifting ? 1.03 : 0.88 + p * 0.08,
            y: isLifting ? -22 : -14,
            z: isLifting ? 34 : 0,
          }}
          transition={isDragging ? dragTrans : { duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            boxShadow: '0 22px 54px rgba(0,0,0,0.35)',
          }}
          className="relative z-20 h-[250px] w-[82%] overflow-hidden rounded-t-[120px] rounded-b-[16px] border-2 sm:h-[282px]"
        >
          {renderInnerInvitationFace(true)}
          {renderSparkleBurst()}
        </motion.div>

        {/* Antique Brass Cloche Pedestal Base */}
        <div
          style={{
            background: palette.linerBg,
            borderColor: palette.trimColor,
            boxShadow: '0 16px 36px rgba(0,0,0,0.45)',
          }}
          className="relative z-30 h-5 w-[94%] rounded-full border"
        />

        {/* Transparent Crystal Bell Dome Lifting Skyward! */}
        <motion.div
          animate={{
            y: isLifting ? -250 : isStarted ? -180 : -p * 115,
            opacity: isLifting ? 0 : isStarted ? 0.25 : 1 - p * 0.4,
            scale: isStarted ? 1.04 : 1,
          }}
          transition={isDragging ? dragTrans : { duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            borderColor: 'rgba(255,255,255,0.68)',
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.1) 42%, rgba(255,255,255,0.28) 100%)',
            boxShadow: `inset 0 10px 28px rgba(255,255,255,0.42), 0 14px 40px ${palette.ambientGlow}`,
          }}
          className="pointer-events-none absolute inset-x-3 bottom-4 top-2 z-40 flex flex-col items-center justify-between rounded-t-[160px] rounded-b-[14px] border-2 backdrop-blur-[2px]"
        >
          {/* Top Crystal Knob */}
          <div
            style={{ background: palette.waxOuter, boxShadow: `0 0 22px ${palette.waxGlow}` }}
            className="-mt-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/80"
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: palette.waxText }} />
          </div>
          {/* Curved Specular Highlight */}
          <div className="pointer-events-none absolute left-5 top-12 h-32 w-4 rounded-full bg-white/35 blur-[2px]" />
          <span
            style={{ color: palette.textOnEnv }}
            className="mb-4 rounded-full bg-white/75 px-3 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.22em] shadow-xs"
          >
            ↑ Nhấc Lồng Pha Lê
          </span>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 23: HOURGLASS VERTICAL GIMBAL FLIP 3D (Khung Xoay Trục Đứng 180°)
  // --------------------------------------------------------------------
  if (architecture === 'hourglass-flip') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 46, scale: 0.88 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.08 : 1,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ perspective: '1600px' }}
        className={`relative flex w-full items-center justify-center overflow-visible ${stageSize}`}
      >
        {/* Outer Brass Gimbal Frame Axis Pins */}
        <div
          style={{ borderColor: palette.trimColor }}
          className="pointer-events-none absolute inset-0 rounded-[28px] border border-dashed opacity-55"
        />
        <span
          style={{ background: palette.trimColor }}
          className="pointer-events-none absolute -left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full shadow"
        />
        <span
          style={{ background: palette.trimColor }}
          className="pointer-events-none absolute -right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full shadow"
        />

        {/* Rotating 3D Double-Sided Plaque (Vertical X-axis 180° Flip!) */}
        <motion.div
          animate={{
            rotateX: isLifting ? 180 : isStarted ? 150 : p * 118 + tilt.rx,
            rotateY: isStarted ? 0 : tilt.ry,
          }}
          transition={isDragging ? dragTrans : { duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative h-[92%] w-[92%]"
        >
          {/* FRONT MONOGRAM PLAQUE */}
          <div
            style={{
              backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
              background: palette.envBase,
              borderColor: palette.trimColor,
              boxShadow: '0 28px 62px rgba(0,0,0,0.44)',
            }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-[22px] border-2 px-6 text-center"
          >
            <div
              style={{ borderColor: palette.trimColor }}
              className="pointer-events-none absolute inset-3 rounded-[16px] border opacity-45"
            />
            <div
              style={{ background: palette.waxOuter, boxShadow: `0 10px 26px ${palette.waxGlow}` }}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-white/60"
            >
              {renderWaxEmblem()}
            </div>
            <p
              style={{ color: palette.accentText }}
              className="mt-3 text-[10px] font-bold uppercase tracking-[0.28em]"
            >
              {isBirthday ? 'INVITATION PLAQUE' : 'SAVE THE DATE'}
            </p>
            <div
              className="mt-1.5 w-full text-2xl font-bold sm:text-3xl"
              style={{ ...SERIF_FONT, color: palette.textOnEnv }}
            >
              {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
            </div>
            <p style={{ color: palette.accentText }} className="mt-2.5 text-[11px] font-semibold tracking-[0.2em]">
              {weddingDateDisplay}
            </p>
          </div>

          {/* REVERSE INVITATION FACE (Rotated 180deg on X so it reads upright when flipped!) */}
          <div
            style={{
              backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateX(180deg)',
              background: palette.cardBg,
              borderColor: palette.cardBorder,
              boxShadow: '0 28px 66px rgba(0,0,0,0.45)',
            }}
            className="absolute inset-0 overflow-hidden rounded-[22px] border-2"
          >
            {renderInnerInvitationFace()}
            {renderSparkleBurst()}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 24: ZIPPER POUCH PEEL 3D (Túi Lụa Kéo Khóa Ánh Kim 3D)
  // --------------------------------------------------------------------
  const zipPercent = isLifting ? 100 : isStarted ? 96 : Math.round(p * 86);
  return (
    <motion.div
      initial={{ opacity: 0, y: 48, scale: 0.88, rotateX: 14 }}
      animate={{
        opacity: isFinishing ? 0 : 1,
        scale: isFinishing ? 1.08 : 1,
        rotateX: isStarted ? 4 : tilt.rx,
        rotateY: isStarted ? 0 : tilt.ry,
      }}
      transition={{ duration: phase === 'sealed' ? 0.55 : 0.85, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformStyle: 'preserve-3d' }}
      className={`relative w-full overflow-visible ${stageSize}`}
    >
      {/* Rising Wedding Invitation Emerging Out of Unzipped Satin Clutch */}
      <motion.div
        animate={{
          y: isFinishing ? -92 : isLifting ? -58 : isStarted ? -24 : 8 - p * 20,
          scale: isFinishing ? 1.06 : isLifting ? 1.01 : 0.92,
          z: isLifting ? 34 : 0,
        }}
        transition={isDragging ? dragTrans : { duration: 0.92, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: palette.cardBg,
          borderColor: palette.cardBorder,
          boxShadow: '0 22px 54px rgba(0,0,0,0.38)',
        }}
        className="absolute inset-x-3 bottom-3 top-6 z-10 overflow-hidden rounded-[20px] border-2"
      >
        {renderInnerInvitationFace()}
        {renderSparkleBurst()}
      </motion.div>

      {/* Couture Satin Clutch Front Body */}
      <motion.div
        animate={{
          y: isLifting ? 46 : 0,
          opacity: isFinishing ? 0 : 1,
        }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background: palette.envBase,
          borderColor: palette.trimColor,
          boxShadow: '0 28px 66px rgba(0,0,0,0.48)',
        }}
        className="absolute inset-x-0 bottom-0 top-12 z-20 flex flex-col items-center justify-center rounded-[24px] border-2 px-5 text-center"
      >
        {/* Top Metallic Zipper Track */}
        <div
          style={{ borderColor: palette.trimColor }}
          className="absolute inset-x-4 top-3.5 h-3 overflow-hidden rounded-full border bg-black/15"
        >
          {/* Unzipped glowing gap from left to zipPercent */}
          <div
            style={{
              width: `${zipPercent}%`,
              background: palette.linerBg,
            }}
            className="h-full transition-[width] duration-75"
          />
          {/* Remaining metallic zipper teeth */}
          <div
            style={{
              left: `${zipPercent}%`,
              backgroundImage: `repeating-linear-gradient(90deg, ${palette.trimColor} 0 4px, transparent 4px 8px)`,
            }}
            className="absolute inset-y-0 right-0 opacity-85"
          />
        </div>

        {/* Interactive Gold Heart Zipper Pull-Tab Moving Left -> Right */}
        <motion.div
          animate={{ left: `calc(${Math.min(90, Math.max(6, zipPercent))}% - 18px)` }}
          transition={isDragging ? dragTrans : { duration: 0.45 }}
          style={{
            background: palette.waxOuter,
            boxShadow: `0 8px 22px ${palette.waxGlow}`,
          }}
          className="pointer-events-none absolute top-1 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/70"
        >
          <Heart className="h-4 w-4 fill-current" style={{ color: palette.waxText }} />
        </motion.div>

        <div className="mt-6 w-full">
          <p
            style={{ color: palette.accentText }}
            className="text-[9.5px] font-bold uppercase tracking-[0.28em]"
          >
            COUTURE SILK CLUTCH
          </p>
          <div
            className="mt-1.5 text-xl font-bold sm:text-2xl"
            style={{ ...SERIF_FONT, color: palette.textOnEnv }}
          >
            {isBirthday ? groomName : <SmartCoupleNames left={groomName} right={brideName} />}
          </div>
          <p style={{ color: palette.accentText }} className="mt-2 text-[10px] font-semibold tracking-[0.2em]">
            {shortDate} · KÉO KHÓA SANG PHẢI →
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
