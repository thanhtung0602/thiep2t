import React from 'react';
import { motion } from 'framer-motion';
import { Aperture, Gem, Layers, Sparkles } from 'lucide-react';
import { Envelope3DArchitectureId } from '../utils/templateEnvelopeSignatures';
import { SmartCoupleNames } from './SmartCoupleNames';

export interface ExtraEnvelopePalette {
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

interface Envelope3DExtraStylesProps {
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
  dragProgress?: number;
  isDragging?: boolean;
  triggerOpenSequence: () => void;
  renderInnerInvitationFace: (compact?: boolean) => React.ReactNode;
  renderSparkleBurst: () => React.ReactNode;
  renderWaxEmblem: () => React.ReactNode;
}

export const Envelope3DExtraStyles: React.FC<Envelope3DExtraStylesProps> = ({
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
  dragProgress = 0,
  isDragging = false,
  triggerOpenSequence,
  renderInnerInvitationFace,
  renderSparkleBurst,
  renderWaxEmblem,
}) => {
  const isStarted = phase !== 'sealed';
  const isLifting = phase === 'lifting' || phase === 'finishing';
  const isFinishing = phase === 'finishing';
  const p = isStarted ? 0 : Math.max(0, Math.min(1, dragProgress));
  const dragTrans = { duration: 0.04, ease: 'linear' as const };

  // --------------------------------------------------------------------
  // STYLE 11: 3D THEATER VELVET CURTAIN PARTING (Rèm nhung sân khấu kéo vén 3D)
  // --------------------------------------------------------------------
  if (architecture === 'velvet-curtain') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 54, scale: 0.85, rotateX: 16 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.09 : 1,
          rotateX: isStarted ? 4 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.88, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative w-full overflow-visible ${
          contained ? 'h-[285px] max-w-[305px]' : 'h-[324px] max-w-[355px] sm:h-[354px] sm:max-w-[390px]'
        }`}
      >
        {/* Stage Proscenium Arch Back Frame */}
        <div
          style={{
            background: palette.envBase,
            borderColor: palette.trimColor,
            transform: 'translateZ(-12px)',
            boxShadow: '0 36px 80px rgba(0,0,0,0.68)',
          }}
          className="absolute inset-0 z-0 overflow-hidden rounded-t-[40px] rounded-b-[20px] border-2"
        >
          {/* Warm Volumetric Stage Spotlight Cone */}
          <motion.div
            animate={{
              opacity: isStarted ? 0.95 : 0.2 + p * 0.65,
              scaleY: isLifting ? 1.2 : 0.7 + p * 0.35,
            }}
            transition={isDragging ? dragTrans : { duration: 0.85 }}
            style={{
              background: `conic-gradient(from 180deg at 50% 0%, transparent 140deg, ${palette.ambientGlow} 180deg, transparent 220deg)`,
            }}
            className="pointer-events-none absolute inset-0"
          />
        </div>

        {/* CENTER STAGE ILLUMINATED INVITATION CARD (Glides forward in 3D Z-space!) */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.12 : isLifting ? 1.04 : 0.88 + p * 0.08,
            z: isFinishing ? 46 : isLifting ? 26 : -4 + p * 14,
            y: isLifting ? 0 : 10 - p * 6,
          }}
          transition={isDragging ? dragTrans : { duration: 0.92, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            color: palette.cardText,
            boxShadow: isLifting
              ? `0 28px 68px rgba(0,0,0,0.58), 0 0 50px ${palette.ambientGlow}`
              : '0 14px 36px rgba(0,0,0,0.45)',
          }}
          className="absolute inset-x-4 bottom-4 top-10 z-10 flex flex-col items-center justify-center rounded-2xl border-2 px-4 py-5"
        >
          {renderInnerInvitationFace(true)}
        </motion.div>

        {/* LEFT PLEATED 3D VELVET CURTAIN DRAPE */}
        <motion.div
          initial={false}
          animate={{
            scaleX: isStarted ? 0.16 : 1 - p * 0.56,
            x: isStarted ? -12 : -(p * 8),
            rotateY: isStarted ? -28 : -(p * 18),
            z: 12,
          }}
          transition={
            isDragging ? dragTrans : { duration: 1.02, delay: isStarted ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] }
          }
          style={{
            transformOrigin: 'left center',
            background: palette.envLeftFlap,
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(0,0,0,0.28) 0px, rgba(255,255,255,0.12) 14px, rgba(0,0,0,0.34) 28px)',
            borderColor: palette.trimColor,
          }}
          className={`absolute bottom-0 left-0 top-8 z-30 w-[51%] rounded-bl-[18px] border-r-2 shadow-2xl ${
            phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          {/* Left Golden Silk Pull Cord & Tassel */}
          <span
            style={{ background: palette.trimColor }}
            className="pointer-events-none absolute right-2 top-6 h-[56%] w-1 rounded-full opacity-80 shadow"
          />
          <span
            style={{ background: palette.waxOuter }}
            className="pointer-events-none absolute right-1 top-[64%] h-7 w-3 rounded-b-full border border-white/40 shadow-md"
          />
        </motion.div>

        {/* RIGHT PLEATED 3D VELVET CURTAIN DRAPE */}
        <motion.div
          initial={false}
          animate={{
            scaleX: isStarted ? 0.16 : 1 - p * 0.56,
            x: isStarted ? 12 : p * 8,
            rotateY: isStarted ? 28 : p * 18,
            z: 12,
          }}
          transition={
            isDragging ? dragTrans : { duration: 1.02, delay: isStarted ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] }
          }
          style={{
            transformOrigin: 'right center',
            background: palette.envRightFlap,
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(0,0,0,0.28) 0px, rgba(255,255,255,0.12) 14px, rgba(0,0,0,0.34) 28px)',
            borderColor: palette.trimColor,
          }}
          className={`absolute bottom-0 right-0 top-8 z-30 w-[51%] rounded-br-[18px] border-l-2 shadow-2xl ${
            phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          {/* Right Golden Silk Pull Cord & Tassel */}
          <span
            style={{ background: palette.trimColor }}
            className="pointer-events-none absolute left-2 top-6 h-[56%] w-1 rounded-full opacity-80 shadow"
          />
          <span
            style={{ background: palette.waxOuter }}
            className="pointer-events-none absolute left-1 top-[64%] h-7 w-3 rounded-b-full border border-white/40 shadow-md"
          />
        </motion.div>

        {/* TOP GILDED PROSCENIUM PELMET VALANCE WITH SCALLOPED GOLD FRINGE */}
        <div
          style={{
            background: palette.envTopFlap,
            borderColor: palette.trimColor,
            color: palette.accentText,
            transform: 'translateZ(14px)',
          }}
          className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-11 items-center justify-center rounded-t-[38px] border-2 border-b-2 shadow-xl"
        >
          <span className="text-[9.5px] font-extrabold uppercase tracking-[0.28em]">
            ★ GRAND PREMIERE • {initials} ★
          </span>
          {/* Golden Fringe Trim under Valance */}
          <span
            style={{
              backgroundImage: `repeating-linear-gradient(90deg, ${palette.trimColor} 0 4px, transparent 4px 8px)`,
            }}
            className="absolute -bottom-2 inset-x-3 h-2 opacity-85"
          />
        </div>

        {/* WARM STAGE FOOTLIGHTS AT BOTTOM */}
        <div
          style={{
            background: `radial-gradient(ellipse at bottom, ${palette.ambientGlow} 0%, transparent 72%)`,
            transform: 'translateZ(12px)',
          }}
          className="pointer-events-none absolute inset-x-4 bottom-0 z-35 h-8 opacity-75 blur-sm"
        />

        {/* CENTER GOLDEN TASSEL TIEBACK BUTTON */}
        <div
          style={{ transform: 'translate(-50%, -50%) translateZ(20px)' }}
          className="absolute left-1/2 top-[54%] z-50"
        >
          {renderSparkleBurst()}
          <motion.button
            type="button"
            onClick={triggerOpenSequence}
            disabled={phase !== 'sealed'}
            animate={
              isStarted
                ? { scale: 1.45, opacity: 0, y: -16 }
                : { scale: [1, 1.07, 1], opacity: 1 }
            }
            transition={
              isStarted ? { duration: 0.35 } : { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
            }
            whileHover={phase === 'sealed' ? { scale: 1.12 } : undefined}
            whileTap={phase === 'sealed' ? { scale: 0.92 } : undefined}
            style={{
              background: palette.waxOuter,
              color: palette.waxText,
              boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 30px ${palette.waxGlow}`,
            }}
            aria-label="Kéo vén rèm nhung sân khấu"
            className="flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full border-2 border-[#FFF1B8]/80 sm:h-[82px] sm:w-[82px]"
          >
            <span
              style={{ background: palette.waxInner }}
              className="flex h-[56px] w-[56px] items-center justify-center rounded-full border border-white/40 sm:h-[62px] sm:w-[62px]"
            >
              {renderWaxEmblem()}
            </span>
          </motion.button>
        </div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 12: 3D VERTICAL Z-FOLD ACCORDION FAN (Thiệp gập đàn Z-Fold 3D)
  // --------------------------------------------------------------------
  if (architecture === 'fan-accordion') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.86, rotateX: 22 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 6 : tilt.rx + 4,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.88, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative flex w-full items-center justify-center ${
          contained ? 'h-[280px] max-w-[305px]' : 'h-[320px] max-w-[350px] sm:h-[346px] sm:max-w-[380px]'
        }`}
      >
        {/* CENTER ACCORDION PANEL (Holds the main illuminated card!) */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.1 : isLifting ? 1.03 : 0.96,
            z: isLifting ? 18 : 0,
          }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            color: palette.cardText,
            transformStyle: 'preserve-3d',
            boxShadow: isLifting
              ? `0 26px 64px rgba(0,0,0,0.52), 0 0 44px ${palette.ambientGlow}`
              : '0 18px 42px rgba(0,0,0,0.45)',
          }}
          className="relative z-10 flex h-[176px] w-full flex-col items-center justify-center rounded-2xl border-2 px-4 py-3 sm:h-[194px]"
        >
          {renderInnerInvitationFace(true)}

          {/* TOP ACCORDION Z-PANEL (Folded OVER top half -> hinges UP +174deg!) */}
          <motion.div
            initial={false}
            animate={{ rotateX: isStarted ? 174 : p * 92, z: 10 }}
            transition={
              isDragging ? dragTrans : { duration: 0.92, delay: isStarted ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }
            }
            style={{
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
            }}
            onClick={triggerOpenSequence}
            className={`absolute inset-x-0 top-0 z-30 h-[52%] ${
              phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
            }`}
          >
            {/* Front Folded Face */}
            <div
              style={{
                background: palette.envTopFlap,
                borderColor: palette.trimColor,
                color: palette.textOnEnv,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-t-2xl border-2 border-b shadow-lg"
            >
              <span
                style={{ color: palette.accentText }}
                className="inline-flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.28em]"
              >
                <Layers className="h-3.5 w-3.5" /> Z-FOLD ACCORDION
              </span>
              <p className="mt-1 font-serif text-lg font-bold">
                {isBirthday ? (
                  groomName
                ) : (
                  <SmartCoupleNames left={groomName} sep="&" sepText="&" right={brideName} />
                )}
              </p>
            </div>
            {/* Inner Unfolded Top Panel Face */}
            <div
              style={{
                background: palette.linerBg,
                borderColor: palette.trimColor,
                transform: 'rotateX(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 flex items-center justify-center rounded-b-2xl border-2 text-white shadow-inner"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-90">
                TRÂN TRỌNG KÍNH MỜI
              </span>
            </div>
          </motion.div>

          {/* BOTTOM ACCORDION Z-PANEL (Folded OVER bottom half -> hinges DOWN -174deg!) */}
          <motion.div
            initial={false}
            animate={{ rotateX: isStarted ? -174 : -(p * 92), z: 8 }}
            transition={
              isDragging ? dragTrans : { duration: 0.96, delay: isStarted ? 0.22 : 0, ease: [0.22, 1, 0.36, 1] }
            }
            style={{
              transformOrigin: 'bottom center',
              transformStyle: 'preserve-3d',
            }}
            onClick={triggerOpenSequence}
            className={`absolute inset-x-0 bottom-0 z-30 h-[52%] ${
              phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
            }`}
          >
            {/* Front Folded Face */}
            <div
              style={{
                background: palette.envBottomFlap,
                borderColor: palette.trimColor,
                color: palette.textOnEnv,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-b-2xl border-2 border-t shadow-lg"
            >
              <p className="text-[11px] font-semibold tracking-[0.2em] opacity-85">
                {shortDate || weddingDateDisplay}
              </p>
              <span
                style={{ color: palette.accentText }}
                className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em]"
              >
                Chạm bung 3 tầng đàn ↕
              </span>
            </div>
            {/* Inner Unfolded Bottom Panel Face */}
            <div
              style={{
                background: palette.linerBg,
                borderColor: palette.trimColor,
                transform: 'rotateX(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 flex items-center justify-center rounded-t-2xl border-2 text-white shadow-inner"
            >
              <span className="font-serif text-xs italic opacity-90">
                Rất hân hạnh được đón tiếp!
              </span>
            </div>
          </motion.div>

          {/* CENTER ACCORDION CLASP SEAL */}
          <div
            style={{ transform: 'translate(-50%, -50%) translateZ(16px)' }}
            className="absolute left-1/2 top-1/2 z-50"
          >
            {renderSparkleBurst()}
            <motion.button
              type="button"
              onClick={triggerOpenSequence}
              disabled={phase !== 'sealed'}
              animate={
                isStarted
                  ? { scale: 1.4, opacity: 0, rotate: 180 }
                  : { scale: [1, 1.07, 1], opacity: 1 }
              }
              transition={
                isStarted ? { duration: 0.32 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{
                background: palette.waxOuter,
                color: palette.waxText,
                boxShadow: `0 10px 26px rgba(0,0,0,0.45), 0 0 26px ${palette.waxGlow}`,
              }}
              aria-label="Mở thiệp xếp đàn Z-Fold"
              className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-white/70 sm:h-16 sm:w-16"
            >
              {renderWaxEmblem()}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 13: 3D STAINED-GLASS BUTTERFLY WINGS FLUTTER OPEN (Cánh bướm thủy tinh vỗ mở 3D)
  // --------------------------------------------------------------------
  if (architecture === 'butterfly-wings') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 54, scale: 0.85, rotateX: 16 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.1 : 1,
          rotateX: isStarted ? 8 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.9, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative w-full ${
          contained ? 'h-[280px] max-w-[300px]' : 'h-[316px] max-w-[345px] sm:h-[344px] sm:max-w-[375px]'
        }`}
      >
        {/* INNER BLOOMING CARD */}
        <motion.div
          animate={{
            scale: isFinishing ? 1.12 : isLifting ? 1.04 : 0.88,
            z: isFinishing ? 42 : isLifting ? 24 : -6,
          }}
          transition={{ duration: 0.92, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            color: palette.cardText,
            boxShadow: isLifting
              ? `0 28px 66px rgba(0,0,0,0.52), 0 0 48px ${palette.ambientGlow}`
              : '0 14px 36px rgba(0,0,0,0.38)',
          }}
          className="absolute inset-4 z-10 flex flex-col items-center justify-center rounded-[28px] border-2 px-4 py-5"
        >
          {renderInnerInvitationFace(true)}
        </motion.div>

        {/* LEFT SCULPTED BUTTERFLY WING (Organic 3D Flutter + Wide Open!) */}
        <motion.div
          initial={false}
          animate={{
            rotateY: isLifting ? -156 : isStarted ? -64 : -(p * 74),
            rotateZ: isStarted ? -6 : -(p * 5),
            z: 12,
          }}
          transition={isDragging ? dragTrans : { duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          onClick={triggerOpenSequence}
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
          }}
          className={`absolute inset-y-1 left-0 z-30 w-[52%] ${
            phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          <div
            style={{
              background: palette.envLeftFlap,
              borderColor: palette.trimColor,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              clipPath:
                'polygon(0% 10%, 42% 0%, 96% 18%, 100% 50%, 84% 72%, 95% 88%, 55% 100%, 0% 88%)',
            }}
            className="absolute inset-0 border-2 shadow-2xl"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_35%,rgba(255,255,255,0.34),transparent_60%)]" />
            {/* Intricate Stained-Glass Butterfly Wing Veins SVG */}
            <svg viewBox="0 0 140 260" className="pointer-events-none absolute inset-0 h-full w-full opacity-55" fill="none" stroke={palette.trimColor} strokeWidth="1.2">
              <path d="M136 130 C95 85, 55 48, 14 36" />
              <path d="M136 130 C92 108, 48 92, 12 104" />
              <path d="M136 130 C96 156, 56 190, 18 214" />
              <ellipse cx="64" cy="76" rx="22" ry="14" transform="rotate(-22 64 76)" strokeOpacity="0.65" />
              <ellipse cx="68" cy="186" rx="18" ry="12" transform="rotate(18 68 186)" strokeOpacity="0.65" />
            </svg>
            <span
              style={{ color: palette.accentText }}
              className="absolute left-4 top-1/2 -translate-y-1/2 font-serif text-sm font-bold italic"
            >
              {groomName}
            </span>
          </div>
          <div
            style={{
              background: palette.linerBg,
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              clipPath:
                'polygon(100% 10%, 58% 0%, 4% 18%, 0% 50%, 16% 72%, 5% 88%, 45% 100%, 100% 88%)',
            }}
            className="absolute inset-0 opacity-90"
          />
        </motion.div>

        {/* RIGHT SCULPTED BUTTERFLY WING (Organic 3D Flutter + Wide Open!) */}
        <motion.div
          initial={false}
          animate={{
            rotateY: isLifting ? 156 : isStarted ? 64 : p * 74,
            rotateZ: isStarted ? 6 : p * 5,
            z: 12,
          }}
          transition={isDragging ? dragTrans : { duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          onClick={triggerOpenSequence}
          style={{
            transformOrigin: 'right center',
            transformStyle: 'preserve-3d',
          }}
          className={`absolute inset-y-1 right-0 z-30 w-[52%] ${
            phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          <div
            style={{
              background: palette.envRightFlap,
              borderColor: palette.trimColor,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              clipPath:
                'polygon(100% 10%, 58% 0%, 4% 18%, 0% 50%, 16% 72%, 5% 88%, 45% 100%, 100% 88%)',
            }}
            className="absolute inset-0 border-2 shadow-2xl"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_65%_35%,rgba(255,255,255,0.34),transparent_60%)]" />
            {/* Intricate Stained-Glass Butterfly Wing Veins SVG */}
            <svg viewBox="0 0 140 260" className="pointer-events-none absolute inset-0 h-full w-full opacity-55" fill="none" stroke={palette.trimColor} strokeWidth="1.2">
              <path d="M4 130 C45 85, 85 48, 126 36" />
              <path d="M4 130 C48 108, 92 92, 128 104" />
              <path d="M4 130 C44 156, 84 190, 122 214" />
              <ellipse cx="76" cy="76" rx="22" ry="14" transform="rotate(22 76 76)" strokeOpacity="0.65" />
              <ellipse cx="72" cy="186" rx="18" ry="12" transform="rotate(-18 72 186)" strokeOpacity="0.65" />
            </svg>
            <span
              style={{ color: palette.accentText }}
              className="absolute right-4 top-1/2 -translate-y-1/2 font-serif text-sm font-bold italic"
            >
              {brideName}
            </span>
          </div>
          <div
            style={{
              background: palette.linerBg,
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              clipPath:
                'polygon(0% 10%, 42% 0%, 96% 18%, 100% 50%, 84% 72%, 95% 88%, 55% 100%, 0% 88%)',
            }}
            className="absolute inset-0 opacity-90"
          />
        </motion.div>

        {/* CENTER GOLDEN BUTTERFLY BODY CLASP */}
        <div
          style={{ transform: 'translate(-50%, -50%) translateZ(18px)' }}
          className="absolute left-1/2 top-1/2 z-50"
        >
          {renderSparkleBurst()}
          <motion.button
            type="button"
            onClick={triggerOpenSequence}
            disabled={phase !== 'sealed'}
            animate={
              isStarted
                ? { scale: 1.5, opacity: 0, y: -24 }
                : { scale: [1, 1.09, 1], opacity: 1 }
            }
            transition={
              isStarted ? { duration: 0.36 } : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            }
            style={{
              background: palette.waxOuter,
              color: palette.waxText,
              boxShadow: `0 12px 30px rgba(0,0,0,0.45), 0 0 28px ${palette.waxGlow}`,
            }}
            aria-label="Vỗ mở cánh bướm thủy tinh"
            className="flex h-[70px] w-[70px] cursor-pointer items-center justify-center rounded-full border-2 border-white/75 sm:h-[76px] sm:w-[76px]"
          >
            {renderWaxEmblem()}
          </motion.button>
        </div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 14: 3D CAMERA APERTURE SHUTTER IRIS (Ống kính xoay mở khẩu độ 3D)
  // --------------------------------------------------------------------
  if (architecture === 'camera-shutter') {
    const blades = [0, 60, 120, 180, 240, 300];
    return (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.85, rotateX: 16 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.12 : 1,
          rotateX: isStarted ? 0 : tilt.rx,
          rotateY: isStarted ? 0 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.88, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative flex items-center justify-center ${
          contained ? 'h-[275px] w-[275px]' : 'h-[310px] w-[310px] sm:h-[340px] sm:w-[340px]'
        }`}
      >
        {/* Camera Flash Burst on Shutter Release! */}
        {phase === 'unsealing' && (
          <motion.div
            initial={{ opacity: 0.95, scale: 0.5 }}
            animate={{ opacity: 0, scale: 1.9 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 z-50 rounded-full bg-white shadow-[0_0_90px_#FFFFFF]"
          />
        )}

        {/* Outer Knurled Metallic 3D Lens Barrel */}
        <div
          style={{
            background:
              'conic-gradient(from 0deg, #1E1E1E, #3A3A3A, #161616, #4A4A4A, #1E1E1E)',
            borderColor: palette.trimColor,
            boxShadow: `0 30px 70px rgba(0,0,0,0.7), 0 0 36px ${palette.ambientGlow}`,
          }}
          className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 p-3.5"
        >
          {/* Red Lens Mount Dot & Engraved Vintage Optical Markings */}
          <span className="pointer-events-none absolute top-1.5 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#EF4444] shadow" />
          <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[7px] font-bold uppercase tracking-[0.26em] text-white/60">
            50MM • f/1.4 • FOREVER
          </span>
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-white/25 bg-[#0A0A0A]">
            {/* INNER INVITATION CARD (Zooms forward through open aperture!) */}
            <motion.div
              animate={{
                scale: isFinishing ? 1.12 : isLifting ? 1 : 0.72,
                opacity: isStarted ? 1 : 0.25,
                z: isLifting ? 22 : -4,
              }}
              transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
              style={{
                background: palette.cardBg,
                color: palette.cardText,
              }}
              className="absolute inset-2 z-10 flex flex-col items-center justify-center rounded-full px-5 py-4 text-center"
            >
              {renderInnerInvitationFace(true)}
            </motion.div>

            {/* 6 OVERLAPPING ROTATING 3D APERTURE BLADES */}
            {blades.map((deg) => (
              <motion.div
                key={deg}
                initial={false}
                animate={{
                  rotate: isStarted ? deg + 78 : deg + p * 44,
                  x: isStarted
                    ? Math.cos(((deg + 45) * Math.PI) / 180) * 155
                    : Math.cos(((deg + 45) * Math.PI) / 180) * (p * 74),
                  y: isStarted
                    ? Math.sin(((deg + 45) * Math.PI) / 180) * 155
                    : Math.sin(((deg + 45) * Math.PI) / 180) * (p * 74),
                  opacity: isLifting ? 0 : 1,
                }}
                transition={
                  isDragging
                    ? dragTrans
                    : { duration: 0.78, delay: isStarted ? 0.08 : 0, ease: [0.22, 1, 0.36, 1] }
                }
                style={{
                  background: palette.envTopFlap,
                  borderColor: palette.trimColor,
                  transformOrigin: 'center center',
                }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-[56%] w-[56%] -translate-x-1/2 -translate-y-1/2 rounded-tr-[80px] border opacity-95 shadow-lg"
              />
            ))}

            {/* CENTER SHUTTER RELEASE BUTTON */}
            <div className="relative z-40">
              {renderSparkleBurst()}
              <motion.button
                type="button"
                onClick={triggerOpenSequence}
                disabled={phase !== 'sealed'}
                animate={
                  isStarted
                    ? { scale: 1.5, rotate: 90, opacity: 0 }
                    : { scale: [1, 1.08, 1], opacity: 1 }
                }
                transition={
                  isStarted ? { duration: 0.3 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                }
                style={{
                  background: palette.waxOuter,
                  color: palette.waxText,
                  boxShadow: `0 10px 28px rgba(0,0,0,0.55), 0 0 28px ${palette.waxGlow}`,
                }}
                aria-label="Xoay ống kính mở khẩu độ thiệp"
                className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-white/75"
              >
                <Aperture className="h-7 w-7" />
                <span className="mt-0.5 text-[8px] font-black uppercase tracking-widest">f/1.4</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 15: 3D HORIZONTAL MATCHBOX SLIDE (Hộp trượt ngang 2 chiều 3D)
  // --------------------------------------------------------------------
  if (architecture === 'slider-matchbox') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.86, rotateX: 16 }}
        animate={{
          opacity: isFinishing ? 0 : 1,
          scale: isFinishing ? 1.07 : 1,
          rotateX: isStarted ? 4 : tilt.rx,
          rotateY: isStarted ? 6 : tilt.ry,
        }}
        transition={{ duration: phase === 'sealed' ? 0.55 : 0.88, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative w-full ${contained ? 'h-[230px]' : 'h-[260px] sm:h-[286px]'}`}
      >
        {/* INNER GOLD-RIMMED RIGID TRAY (Slides RIGHT & lifts forward in 3D!) */}
        <motion.div
          initial={false}
          animate={{
            x: isFinishing ? 0 : isLifting ? 24 : 14 + p * 54,
            scale: isFinishing ? 1.1 : isLifting ? 1.04 : 0.94 + p * 0.07,
            rotateY: 0,
            z: isLifting ? 26 : -14 + p * 22,
          }}
          transition={isDragging ? dragTrans : { duration: 0.94, ease: [0.16, 1, 0.3, 1] }}
          onClick={triggerOpenSequence}
          style={{
            background: palette.cardBg,
            borderColor: palette.cardBorder,
            color: palette.cardText,
            boxShadow: isLifting
              ? `0 28px 64px rgba(0,0,0,0.56), 0 0 46px ${palette.ambientGlow}`
              : '0 12px 28px rgba(0,0,0,0.35)',
          }}
          className={`absolute inset-y-2 left-4 right-2 z-20 flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-5 py-4 ${
            phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
        >
          {renderInnerInvitationFace(true)}
          {/* Satin Ribbon Pull Tab sticking out on the right edge */}
          <motion.span
            animate={phase === 'sealed' ? { x: isDragging ? p * 12 : [0, 5, 0] } : { opacity: 0 }}
            transition={
              isDragging
                ? dragTrans
                : { duration: 1.6, repeat: phase === 'sealed' ? Infinity : 0 }
            }
            style={{ background: palette.linerBg }}
            className="pointer-events-none absolute -right-1 top-1/2 flex h-12 w-7 -translate-y-1/2 items-center justify-center rounded-l-full text-xs font-black text-white shadow-md"
          >
            →
          </motion.span>
        </motion.div>

        {/* OUTER RIGID EMBOSSED MATCHBOX SLEEVE (Glides LEFT & rotates away in 3D!) */}
        <motion.div
          initial={false}
          animate={{
            x: isLifting ? -225 : isStarted ? -85 : -(p * 110),
            rotateY: isLifting ? -24 : isStarted ? -8 : -(p * 12),
            opacity: isLifting ? 0 : 1 - p * 0.12,
            z: 14,
          }}
          transition={isDragging ? dragTrans : { duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
          onClick={triggerOpenSequence}
          style={{
            background: palette.envTopFlap,
            borderColor: palette.trimColor,
            color: palette.textOnEnv,
            boxShadow: '16px 28px 60px rgba(0,0,0,0.55)',
          }}
          className={`absolute inset-y-0 left-0 right-8 z-30 flex flex-col justify-between overflow-hidden rounded-2xl border-2 p-5 ${
            phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              style={{ color: palette.accentText }}
              className="text-[9.5px] font-extrabold uppercase tracking-[0.26em]"
            >
              SLIDING KEEPSAKE BOX
            </span>
            <span
              style={{ background: palette.waxOuter, color: palette.waxText }}
              className="flex h-8 w-8 items-center justify-center rounded-full shadow"
            >
              {renderWaxEmblem()}
            </span>
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase tracking-[0.24em] opacity-70">{initials}</p>
            <h2 className="mt-1 font-serif text-lg font-bold leading-tight text-balance sm:text-2xl">
              {isBirthday ? groomName : `${groomName} & ${brideName}`}
            </h2>
            <p className="mt-0.5 text-[11px] font-medium opacity-80">
              {shortDate || weddingDateDisplay}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-current/15 pt-2.5 text-[10px] font-bold uppercase tracking-widest">
            <span style={{ color: palette.accentText }}>← KÉO TRƯỢT MỞ HỘP →</span>
            <Sparkles className="h-3.5 w-3.5 opacity-80" />
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // --------------------------------------------------------------------
  // STYLE 16: 3D DIAGONAL SPLIT DIAMOND VAULT (Hộp kim cương tách đôi chéo 3D)
  // --------------------------------------------------------------------
  return (
    <motion.div
      initial={{ opacity: 0, y: 52, scale: 0.85, rotateX: 16 }}
      animate={{
        opacity: isFinishing ? 0 : 1,
        scale: isFinishing ? 1.1 : 1,
        rotateX: isStarted ? 4 : tilt.rx,
        rotateY: isStarted ? 0 : tilt.ry,
      }}
      transition={{ duration: phase === 'sealed' ? 0.55 : 0.88, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformStyle: 'preserve-3d' }}
      className={`relative w-full ${
        contained ? 'h-[275px] max-w-[275px]' : 'h-[312px] max-w-[312px] sm:h-[340px] sm:w-[340px]'
      }`}
    >
      {/* Diagonal Prism Light Beam shining through split seam */}
      <motion.div
        animate={{ opacity: isStarted ? 0.9 : 0, scale: isLifting ? 1.35 : 0.6 }}
        transition={{ duration: 0.7 }}
        style={{
          background: `linear-gradient(135deg, transparent 35%, ${palette.ambientGlow} 50%, transparent 65%)`,
        }}
        className="pointer-events-none absolute -inset-6 z-0 blur-xl"
      />

      {/* INNER INVITATION CARD (Un-tilts from 14deg -> 0deg & zooms forward!) */}
      <motion.div
        animate={{
          scale: isFinishing ? 1.12 : isLifting ? 1.04 : 0.84,
          rotateZ: isLifting ? 0 : -10,
          z: isFinishing ? 42 : isLifting ? 24 : -6,
        }}
        transition={{ duration: 0.92, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: palette.cardBg,
          borderColor: palette.cardBorder,
          color: palette.cardText,
          boxShadow: isLifting
            ? `0 28px 66px rgba(0,0,0,0.56), 0 0 48px ${palette.ambientGlow}`
            : '0 14px 36px rgba(0,0,0,0.42)',
        }}
        className="absolute inset-2 z-10 flex flex-col items-center justify-center rounded-3xl border-2 px-4 py-5"
      >
        {renderInnerInvitationFace(true)}
      </motion.div>

      {/* TOP-LEFT DIAGONAL VAULT HALF (Slides NW in 3D!) */}
      <motion.div
        initial={false}
        animate={{
          x: isLifting ? -125 : isStarted ? -45 : -(p * 52),
          y: isLifting ? -125 : isStarted ? -45 : -(p * 52),
          rotateZ: isLifting ? -14 : -(p * 6),
          opacity: isLifting ? 0 : 1,
          z: 12,
        }}
        transition={
          isDragging ? dragTrans : { duration: 0.92, delay: isStarted ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }
        }
        onClick={triggerOpenSequence}
        style={{
          background: palette.envTopFlap,
          borderColor: palette.trimColor,
          color: palette.textOnEnv,
          clipPath: 'polygon(0 0, 100% 0, 0 100%)',
        }}
        className={`absolute inset-0 z-30 rounded-3xl border-2 shadow-2xl ${
          phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
        }`}
      >
        <div className="p-5 text-left">
          <p style={{ color: palette.accentText }} className="text-[9px] font-extrabold uppercase tracking-[0.26em]">
            DIAMOND VAULT
          </p>
          <p className="mt-1 font-serif text-lg font-bold">{groomName}</p>
        </div>
      </motion.div>

      {/* BOTTOM-RIGHT DIAGONAL VAULT HALF (Slides SE in 3D!) */}
      <motion.div
        initial={false}
        animate={{
          x: isLifting ? 125 : isStarted ? 45 : p * 52,
          y: isLifting ? 125 : isStarted ? 45 : p * 52,
          rotateZ: isLifting ? 14 : p * 6,
          opacity: isLifting ? 0 : 1,
          z: 12,
        }}
        transition={
          isDragging ? dragTrans : { duration: 0.92, delay: isStarted ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }
        }
        onClick={triggerOpenSequence}
        style={{
          background: palette.envBottomFlap,
          borderColor: palette.trimColor,
          color: palette.textOnEnv,
          clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
        }}
        className={`absolute inset-0 z-30 flex items-end justify-end rounded-3xl border-2 p-5 text-right shadow-2xl ${
          phase === 'sealed' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
        }`}
      >
        <div>
          <p className="font-serif text-lg font-bold">{brideName}</p>
          <p style={{ color: palette.accentText }} className="mt-0.5 text-[10px] font-semibold tracking-widest">
            {shortDate || weddingDateDisplay}
          </p>
        </div>
      </motion.div>

      {/* Glowing 45° Diagonal Gold Seam Line (Flares right before Vault splits!) */}
      <motion.svg
        viewBox="0 0 200 200"
        animate={{ opacity: isLifting ? 0 : isStarted ? 1 : 0.75, z: 14 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-none absolute inset-0 z-40 h-full w-full"
      >
        <line
          x1="196"
          y1="4"
          x2="4"
          y2="196"
          stroke={palette.trimColor}
          strokeWidth={isStarted ? '3' : '1.6'}
        />
      </motion.svg>

      {/* CENTER FACETED DIAMOND GEM LOCK */}
      <div
        style={{ transform: 'translate(-50%, -50%) translateZ(18px)' }}
        className="absolute left-1/2 top-1/2 z-50"
      >
        {renderSparkleBurst()}
        <motion.button
          type="button"
          onClick={triggerOpenSequence}
          disabled={phase !== 'sealed'}
          animate={
            isStarted
              ? { scale: 1.55, rotate: 180, opacity: 0 }
              : { scale: [1, 1.09, 1], rotate: 45, opacity: 1 }
          }
          transition={
            isStarted ? { duration: 0.35 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{
            background: palette.waxOuter,
            color: palette.waxText,
            boxShadow: `0 12px 30px rgba(0,0,0,0.5), 0 0 30px ${palette.waxGlow}`,
          }}
          aria-label="Tách đôi hộp kim cương 3D"
          className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-2xl border-2 border-white/80"
        >
          <span className="-rotate-45">
            <Gem className="h-6 w-6" />
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
};
