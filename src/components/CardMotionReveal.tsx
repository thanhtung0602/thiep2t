import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ThemeId } from '../types/wedding';
import {
  getRevealMotionSpec,
  ResolvedAnimationPreset,
  RevealRole,
} from '../utils/cardAnimations';

interface OpeningTransitionStageProps {
  isOpen: boolean;
  replayNonce?: number;
  preset: ResolvedAnimationPreset;
  themeId: ThemeId;
  groomName: string;
  brideName: string;
  isBirthday?: boolean;
  contained?: boolean;
}

function getOpeningThemeColors(themeId: ThemeId): {
  panelBg: string;
  panelBorder: string;
  glowColor: string;
  ringColor: string;
  accentText: string;
} {
  switch (themeId) {
    case 'royal-crimson':
      return {
        panelBg: 'linear-gradient(135deg, #5A0E14 0%, #8B1E24 55%, #4A0B10 100%)',
        panelBorder: '#E5C158',
        glowColor: 'rgba(245, 223, 169, 0.85)',
        ringColor: '#F5DFA9',
        accentText: '#F5DFA9',
      };
    case 'midnight-velvet':
      return {
        panelBg: 'linear-gradient(135deg, #090E1A 0%, #141E36 55%, #080C17 100%)',
        panelBorder: '#E2C275',
        glowColor: 'rgba(226, 194, 117, 0.78)',
        ringColor: '#E2C275',
        accentText: '#F5DFA9',
      };
    case 'genz-y2k-pop':
      return {
        panelBg: 'linear-gradient(135deg, #160A2C 0%, #3B125E 55%, #0F172A 100%)',
        panelBorder: '#FF3D9A',
        glowColor: 'rgba(255, 61, 154, 0.72)',
        ringColor: '#22D3EE',
        accentText: '#FEF08A',
      };
    case 'anime-sakura':
    case 'chibi-pastel':
    case 'lotus-pastel':
      return {
        panelBg: 'linear-gradient(135deg, #FFF5F8 0%, #FCE7F3 55%, #FFFDF9 100%)',
        panelBorder: '#F472B6',
        glowColor: 'rgba(244, 114, 182, 0.55)',
        ringColor: '#EC4899',
        accentText: '#BE185D',
      };
    case 'ocean-azure':
      return {
        panelBg: 'linear-gradient(135deg, #0C4A6E 0%, #0284C7 55%, #082F49 100%)',
        panelBorder: '#BAE6FD',
        glowColor: 'rgba(186, 230, 253, 0.75)',
        ringColor: '#7DD3FC',
        accentText: '#E0F2FE',
      };
    case 'garden-floral':
      return {
        panelBg: 'linear-gradient(135deg, #2D3A27 0%, #4A5D41 55%, #24301F 100%)',
        panelBorder: '#DFC07D',
        glowColor: 'rgba(223, 192, 125, 0.72)',
        ringColor: '#E8CFA0',
        accentText: '#F5E6C4',
      };
    case 'monochrome-noir':
      return {
        panelBg: 'linear-gradient(135deg, #121212 0%, #262626 55%, #0D0D0D 100%)',
        panelBorder: '#D4D4D4',
        glowColor: 'rgba(255, 255, 255, 0.65)',
        ringColor: '#FFFFFF',
        accentText: '#FAFAFA',
      };
    default:
      return {
        panelBg: 'linear-gradient(135deg, #FAF6EE 0%, #F3E9D8 55%, #FFFDF9 100%)',
        panelBorder: '#C5A059',
        glowColor: 'rgba(212, 175, 55, 0.68)',
        ringColor: '#C5A059',
        accentText: '#8F6E2C',
      };
  }
}

/**
 * Dramatic non-blocking transition layer that plays right when the envelope opens
 * (or when the user clicks "Xem lại hiệu ứng mở thiệp" in Studio).
 */
export const OpeningTransitionStage: React.FC<OpeningTransitionStageProps> = ({
  isOpen,
  replayNonce = 0,
  preset,
  themeId,
  groomName,
  brideName,
  isBirthday = false,
  contained = false,
}) => {
  const prefersReduced = useReducedMotion();
  const [playId, setPlayId] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!isOpen || prefersReduced) {
      setActive(false);
      return;
    }
    setPlayId((n) => n + 1);
    setActive(true);
    const timer = window.setTimeout(() => setActive(false), 1350);
    return () => window.clearTimeout(timer);
  }, [isOpen, replayNonce, prefersReduced]);

  if (!active || prefersReduced) return null;

  const colors = getOpeningThemeColors(themeId);
  const wrapperClass = contained
    ? 'pointer-events-none absolute inset-0 z-40 overflow-hidden'
    : 'pointer-events-none fixed inset-0 z-50 overflow-hidden';

  const monogram = isBirthday
    ? `🎂 ${groomName.trim().charAt(0).toUpperCase() || 'H'}`
    : `${groomName.trim().charAt(0).toUpperCase() || 'N'} & ${brideName.trim().charAt(0).toUpperCase() || 'A'}`;

  return (
    <AnimatePresence>
      <div key={`open-fx-${playId}-${preset}`} className={wrapperClass} aria-hidden="true">
        {/* 1. ROYAL CURTAIN: Grand double doors smoothly parting left & right + golden seal bloom */}
        {preset === 'royal-curtain' && (
          <>
            <motion.div
              initial={{ x: '0%', opacity: 1 }}
              animate={{ x: '-105%', opacity: [1, 1, 0.7] }}
              transition={{ duration: 1.05, delay: 0.14, ease: [0.77, 0, 0.175, 1] }}
              style={{
                background: colors.panelBg,
                borderRight: `2px solid ${colors.panelBorder}`,
              }}
              className="absolute inset-y-0 left-0 w-1/2 shadow-[8px_0_32px_rgba(0,0,0,0.35)]"
            />
            <motion.div
              initial={{ x: '0%', opacity: 1 }}
              animate={{ x: '105%', opacity: [1, 1, 0.7] }}
              transition={{ duration: 1.05, delay: 0.14, ease: [0.77, 0, 0.175, 1] }}
              style={{
                background: colors.panelBg,
                borderLeft: `2px solid ${colors.panelBorder}`,
              }}
              className="absolute inset-y-0 right-0 w-1/2 shadow-[-8px_0_32px_rgba(0,0,0,0.35)]"
            />
            <motion.div
              initial={{ scale: 0.75, opacity: 1, rotate: -8 }}
              animate={{ scale: 1.85, opacity: 0, rotate: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{
                borderColor: colors.panelBorder,
                color: colors.accentText,
                boxShadow: `0 0 40px ${colors.glowColor}`,
              }}
              className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-black/25 font-serif text-xl font-bold backdrop-blur-md"
            >
              {monogram}
            </motion.div>
          </>
        )}

        {/* 2. CINEMATIC BLUR: Golden radial light bloom + dreamy glow dissolve */}
        {preset === 'cinematic-blur' && (
          <>
            <motion.div
              initial={{ opacity: 0.92 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: `radial-gradient(circle at 50% 42%, ${colors.glowColor} 0%, rgba(255,255,255,0.22) 48%, rgba(0,0,0,0) 80%)`,
              }}
              className="absolute inset-0"
            />
            <motion.div
              initial={{ scale: 0.25, opacity: 0.95 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
              style={{
                borderColor: colors.ringColor,
                boxShadow: `0 0 60px ${colors.glowColor}`,
              }}
              className="absolute left-1/2 top-[42%] h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            />
          </>
        )}

        {/* 3. ROMANTIC FLOAT: Ethereal silk veil lifting upward with golden rim */}
        {preset === 'romantic-float' && (
          <motion.div
            initial={{ y: '0%', opacity: 0.96 }}
            animate={{ y: '-105%', opacity: [0.96, 0.9, 0] }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: colors.panelBg,
              borderBottom: `2px solid ${colors.panelBorder}`,
            }}
            className="absolute inset-0 flex items-end justify-center pb-14 shadow-2xl"
          >
            <span
              style={{ color: colors.accentText }}
              className="font-serif text-lg italic tracking-[0.22em]"
            >
              {monogram}
            </span>
          </motion.div>
        )}

        {/* 4. PLAYFUL POP: Dual vibrant iris burst rings expanding explosively */}
        {preset === 'playful-pop' && (
          <>
            <motion.div
              initial={{ scale: 0.15, opacity: 0.95 }}
              animate={{ scale: 3.1, opacity: 0 }}
              transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
              style={{
                borderColor: colors.ringColor,
                boxShadow: `0 0 42px ${colors.glowColor}`,
              }}
              className="absolute left-1/2 top-[40%] h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-4"
            />
            <motion.div
              initial={{ scale: 0.1, opacity: 0.85 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 0.72, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ borderColor: colors.panelBorder }}
              className="absolute left-1/2 top-[40%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed"
            />
          </>
        )}

        {/* 5. EDITORIAL SLIDE: Crisp magazine double-shutter parting top & bottom */}
        {preset === 'editorial-slide' && (
          <>
            <motion.div
              initial={{ y: '0%' }}
              animate={{ y: '-104%' }}
              transition={{ duration: 0.92, delay: 0.08, ease: [0.76, 0, 0.24, 1] }}
              style={{
                background: colors.panelBg,
                borderBottom: `2px solid ${colors.panelBorder}`,
              }}
              className="absolute inset-x-0 top-0 h-1/2"
            />
            <motion.div
              initial={{ y: '0%' }}
              animate={{ y: '104%' }}
              transition={{ duration: 0.92, delay: 0.08, ease: [0.76, 0, 0.24, 1] }}
              style={{
                background: colors.panelBg,
                borderTop: `2px solid ${colors.panelBorder}`,
              }}
              className="absolute inset-x-0 bottom-0 h-1/2"
            />
          </>
        )}

        {/* 6. GENTLE MINIMAL: Soft pearl glow dissolve */}
        {preset === 'gentle-minimal' && (
          <motion.div
            initial={{ opacity: 0.75 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute inset-0 bg-white/80 backdrop-blur-xs"
          />
        )}
      </div>
    </AnimatePresence>
  );
};

interface CardMotionRevealProps {
  preset: ResolvedAnimationPreset;
  role: RevealRole;
  delay?: number;
  /** When true (e.g. Studio drag-and-drop edit mode is active), bypass scroll-hiding so editing never flickers */
  disabled?: boolean;
  /** When true, animates immediately on mount/open instead of waiting for IntersectionObserver (ideal for Hero) */
  immediate?: boolean;
  /** Re-trigger animation when scrolling in & out of view (ra vào, lên xuống, rõ/mờ dần) */
  bidirectional?: boolean;
  /** For very tall sections (e.g. Gallery, Events), use 'some' threshold so it never gets stuck hidden */
  tallSection?: boolean;
  /** Changing this key replays the entrance animation (for Studio preview replay) */
  replayNonce?: number;
  className?: string;
  children: React.ReactNode;
}

export const CardMotionReveal: React.FC<CardMotionRevealProps> = ({
  preset,
  role,
  delay = 0,
  disabled = false,
  immediate = false,
  bidirectional = true,
  tallSection = false,
  replayNonce = 0,
  className = '',
  children,
}) => {
  const prefersReduced = useReducedMotion();

  if (disabled || prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const spec = getRevealMotionSpec(preset, role);
  const needs3D =
    'rotateX' in spec.hidden || 'rotateY' in spec.hidden;

  const transition = spec.spring
    ? { ...spec.spring, delay }
    : { duration: spec.duration, delay, ease: spec.ease };

  const motionEl = immediate ? (
    <motion.div
      key={`imm-${preset}-${role}-${replayNonce}`}
      initial={spec.hidden}
      animate={spec.visible}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  ) : (
    <motion.div
      key={`scr-${preset}-${role}-${replayNonce}`}
      initial={spec.hidden}
      whileInView={spec.visible}
      viewport={{
        once: !bidirectional,
        amount: tallSection ? 'some' : 0.12,
      }}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );

  if (needs3D) {
    return <div style={{ perspective: 1000 }}>{motionEl}</div>;
  }

  return motionEl;
};
