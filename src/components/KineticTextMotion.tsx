import React, { createContext, useContext, useMemo, useRef } from 'react';
import { motion, Target, TargetAndTransition, Transition, useReducedMotion } from 'framer-motion';
import { TemplateCoverLayout } from '../types/wedding';
import { CardVisualStyle } from '../utils/cardDesignSystem';
import {
  getLivingMotionForRole,
  KineticTextRole,
  LivingTextMotionId,
  resolveTemplateTextMotionSignature,
  TemplateTextMotionSignature,
  TextEntranceStyle,
} from '../utils/templateTextMotionSignatures';
import { useBidirectionalInView, useCardAutoScroll, useCardScrollRoot } from './CardMotionReveal';

export type { KineticTextRole, LivingTextMotionId, TemplateTextMotionSignature };
export type TextMotionStyle = TextEntranceStyle;

interface CardTextMotionConfig {
  style: TextEntranceStyle;
  signature: TemplateTextMotionSignature;
  bidirectional: boolean;
  replayNonce: number;
  disabled: boolean;
}

const DEFAULT_SIGNATURE = resolveTemplateTextMotionSignature('architectural-arch');

const DEFAULT_CONFIG: CardTextMotionConfig = {
  style: DEFAULT_SIGNATURE.entranceStyle,
  signature: DEFAULT_SIGNATURE,
  bidirectional: false,
  replayNonce: 0,
  disabled: false,
};

const CardTextMotionContext = createContext<CardTextMotionConfig>(DEFAULT_CONFIG);

export function resolveTemplateTextMotionStyle(
  visualStyle: CardVisualStyle,
  coverLayout?: TemplateCoverLayout,
  isBirthday = false
): TextEntranceStyle {
  return resolveTemplateTextMotionSignature(visualStyle, coverLayout, isBirthday).entranceStyle;
}

export const CardTextMotionProvider: React.FC<{
  visualStyle: CardVisualStyle;
  coverLayout?: TemplateCoverLayout;
  isBirthday?: boolean;
  bidirectional?: boolean;
  replayNonce?: number;
  disabled?: boolean;
  children: React.ReactNode;
}> = ({
  visualStyle,
  coverLayout,
  isBirthday = false,
  bidirectional = false,
  replayNonce = 0,
  disabled = false,
  children,
}) => {
  const signature = useMemo(
    () => resolveTemplateTextMotionSignature(visualStyle, coverLayout, isBirthday),
    [visualStyle, coverLayout, isBirthday]
  );
  const value = useMemo(
    () => ({
      style: signature.entranceStyle,
      signature,
      bidirectional,
      replayNonce,
      disabled,
    }),
    [signature, bidirectional, replayNonce, disabled]
  );
  return (
    <CardTextMotionContext.Provider value={value}>
      {children}
    </CardTextMotionContext.Provider>
  );
};

export function useCardTextMotion(): CardTextMotionConfig {
  return useContext(CardTextMotionContext);
}

export function getLivingMotionCssClass(motionId: LivingTextMotionId): string {
  switch (motionId) {
    case 'wave-words':
      return 'thiep-live-wave-float';
    case 'wave-float':
      return 'thiep-live-wave-float';
    case 'wave-counter':
      return 'thiep-live-wave-counter';
    case 'silk-sway':
      return 'thiep-live-silk-sway';
    case 'breath-bloom':
      return 'thiep-live-breath-bloom';
    case 'ribbon-drift':
      return 'thiep-live-ribbon-drift';
    case 'orbital-glide':
      return 'thiep-live-orbital-glide';
    case 'calligraphy-brush':
      return 'thiep-live-calligraphy-brush';
    case 'elastic-bob':
      return 'thiep-live-elastic-bob';
    case 'pendulum-tilt':
      return 'thiep-live-pendulum-tilt';
    case 'gold-shimmer':
      return 'thiep-live-gold-shimmer';
    case 'spotlight-pulse':
      return 'thiep-live-spotlight-pulse';
    case 'neon-beat':
      return 'thiep-live-neon-beat';
    case 'heartbeat-pulse':
      return 'thiep-live-heartbeat-pulse';
    default:
      return 'thiep-live-wave-float';
  }
}

function getRolePhaseOffsetSec(role: KineticTextRole): number {
  switch (role) {
    case 'eyebrow':
      return 0;
    case 'hero-name':
      return 0.18;
    case 'heading':
      return 0.32;
    case 'groom-name':
      return 0.12;
    case 'bride-name':
      return 0.56;
    case 'subheading':
      return 0.44;
    case 'detail':
    default:
      return 0.68;
  }
}

function getKineticEntranceSpec(
  style: TextEntranceStyle,
  role: KineticTextRole,
  enterFrom: 'top' | 'bottom',
  isAutoScrolling: boolean,
  delay: number
): {
  hidden: Target;
  visible: TargetAndTransition;
  transition: Transition;
} {
  const dir = enterFrom === 'top' ? -1 : 1;
  const speedScale = isAutoScrolling ? 1.1 : 1;
  const syncedDelay = isAutoScrolling ? Math.min(delay * 0.55, 0.18) : delay;
  const isHero = role === 'hero-name';
  const isName = role === 'hero-name' || role === 'groom-name' || role === 'bride-name';
  const isHeading = role === 'heading' || role === 'subheading' || isName;
  const easeVelvet: [number, number, number, number] = [0.16, 1, 0.3, 1];
  const easeCinema: [number, number, number, number] = [0.22, 1, 0.36, 1];

  // Subtle directional difference between groom & bride so they enter gracefully from opposite sides!
  const sideBias = role === 'groom-name' ? -14 : role === 'bride-name' ? 14 : 0;

  switch (style) {
    case 'calligraphy-ink-reveal':
      return {
        hidden: {
          opacity: 0,
          clipPath: 'inset(-14% 100% -14% -10%)',
          x: sideBias || -10,
        },
        visible: {
          opacity: 1,
          clipPath: 'inset(-14% -10% -14% -10%)',
          x: 0,
        },
        transition: {
          duration: (isHero ? 1.32 : 1.02) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
      };

    case 'gold-shimmer-rise':
      return {
        hidden: {
          opacity: 0,
          x: sideBias,
          y: dir * (isHero ? 24 : 16),
          scale: isHeading ? 0.96 : 0.98,
        },
        visible: { opacity: 1, x: 0, y: 0, scale: 1 },
        transition: {
          duration: (isHero ? 1.24 : 0.96) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
      };

    case 'romantic-bloom-float':
      return {
        hidden: {
          opacity: 0,
          x: sideBias,
          y: dir * (isHero ? 20 : 14),
          scale: isName ? 0.92 : 0.96,
        },
        visible: { opacity: 1, x: 0, y: 0, scale: 1 },
        transition: {
          duration: (isHero ? 1.3 : 1.02) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
      };

    case 'cinema-spotlight-glow':
      return {
        hidden: {
          opacity: 0,
          x: sideBias,
          scale: isHeading ? 1.06 : 1.02,
          y: dir * 12,
        },
        visible: { opacity: 1, x: 0, scale: 1, y: 0 },
        transition: {
          duration: (isHero ? 1.32 : 1.02) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
      };

    case 'playful-bounce-pop':
      return {
        hidden: {
          opacity: 0,
          x: sideBias,
          scale: isHeading ? 0.88 : 0.94,
          y: dir * 16,
          rotate: isHero ? -2.2 : role === 'bride-name' ? 1.8 : role === 'groom-name' ? -1.8 : 0,
        },
        visible: { opacity: 1, x: 0, scale: 1, y: 0, rotate: 0 },
        transition: {
          duration: (isHero ? 1.02 : 0.84) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
      };

    case 'neon-cyber-pulse':
      return {
        hidden: { opacity: 0, x: sideBias || -18, skewX: isHeading ? -4 : 0 },
        visible: { opacity: 1, x: 0, skewX: 0 },
        transition: {
          duration: (isHero ? 0.94 : 0.78) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
      };

    case 'press-curtain-drop':
      return {
        hidden: {
          opacity: 0,
          clipPath: 'inset(100% -8% -12% -8%)',
          y: dir * 14,
        },
        visible: {
          opacity: 1,
          clipPath: 'inset(-12% -8% -12% -8%)',
          y: 0,
        },
        transition: {
          duration: (isHero ? 1.12 : 0.9) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
      };

    case 'wave-cascade-up':
      return {
        hidden: {
          opacity: 0,
          x: sideBias,
          y: dir * (isHero ? 26 : 18),
          rotate: role === 'eyebrow' ? -1 : 0,
        },
        visible: { opacity: 1, x: 0, y: 0, rotate: 0 },
        transition: {
          duration: (isHero ? 1.28 : 0.98) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
      };

    case 'silk-ribbon-unfurl':
      return {
        hidden: {
          opacity: 0,
          x: sideBias || (role === 'eyebrow' ? 14 : -14),
          y: dir * 10,
          scale: 0.97,
        },
        visible: { opacity: 1, x: 0, y: 0, scale: 1 },
        transition: {
          duration: (isHero ? 1.25 : 0.98) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
      };

    case 'diagonal-prism-sweep':
      return {
        hidden: {
          opacity: 0,
          x: sideBias || (dir * -14),
          y: dir * 16,
          scale: 0.95,
        },
        visible: { opacity: 1, x: 0, y: 0, scale: 1 },
        transition: {
          duration: (isHero ? 1.1 : 0.88) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
      };

    case 'arch-feather-settle':
      return {
        hidden: {
          opacity: 0,
          x: sideBias,
          y: dir * (isHero ? -18 : 14),
          scale: 0.96,
        },
        visible: { opacity: 1, x: 0, y: 0, scale: 1 },
        transition: {
          duration: (isHero ? 1.3 : 1.0) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
      };

    case 'editorial-letter-glide':
    default:
      return {
        hidden: { opacity: 0, x: sideBias, y: dir * (isHero ? 20 : 14) },
        visible: { opacity: 1, x: 0, y: 0 },
        transition: {
          duration: (isHero ? 1.22 : 0.94) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
      };
  }
}

/**
 * Turns a plain string into smoothly undulating per-word wave spans while preserving
 * 100% of Vietnamese diacritics and cursive script ligatures!
 */
function renderWaveString(
  text: string,
  tempoSec: number,
  baseDelaySec: number,
  counter: { idx: number }
): React.ReactNode {
  if (!text.trim()) return text;
  // Split preserving whitespace so spacing stays pixel-identical
  const tokens = text.split(/(\s+)/);
  const nonEmptyWordCount = tokens.filter((t) => t.trim().length > 0).length;
  if (nonEmptyWordCount < 2) {
    const delay = baseDelaySec + counter.idx * 0.14;
    counter.idx += 1;
    return (
      <span
        className="thiep-live-wave-word"
        style={
          {
            '--tk-tempo': `${tempoSec}s`,
            '--tk-delay': `${delay.toFixed(2)}s`,
          } as React.CSSProperties
        }
      >
        {text}
      </span>
    );
  }

  return tokens.map((tok, i) => {
    if (!tok.trim()) {
      return <React.Fragment key={`sp-${i}`}>{tok}</React.Fragment>;
    }
    const delay = baseDelaySec + counter.idx * 0.16;
    counter.idx += 1;
    return (
      <span
        key={`w-${i}-${counter.idx}`}
        className="thiep-live-wave-word"
        style={
          {
            '--tk-tempo': `${tempoSec}s`,
            '--tk-delay': `${delay.toFixed(2)}s`,
          } as React.CSSProperties
        }
      >
        {tok}
      </span>
    );
  });
}

const WAVE_SAFE_INTRINSIC_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'p',
  'span',
  'strong',
  'em',
  'small',
  'div',
]);

/**
 * Safely enhances plain text nodes inside headings/spans into staggered rolling wave words.
 * Never mutates custom React components (like SmartCoupleNames which has its own wave engine).
 */
function enhanceChildrenWithWordWave(
  node: React.ReactNode,
  tempoSec: number,
  baseDelaySec: number,
  counter: { idx: number },
  depth = 0
): { rendered: React.ReactNode; applied: boolean } {
  if (depth > 3 || node === null || node === undefined || typeof node === 'boolean') {
    return { rendered: node, applied: false };
  }

  if (typeof node === 'string') {
    if (!node.trim()) return { rendered: node, applied: false };
    return {
      rendered: renderWaveString(node, tempoSec, baseDelaySec, counter),
      applied: true,
    };
  }

  if (Array.isArray(node)) {
    let anyApplied = false;
    const mapped = node.map((child, idx) => {
      const res = enhanceChildrenWithWordWave(child, tempoSec, baseDelaySec, counter, depth + 1);
      if (res.applied) anyApplied = true;
      return React.isValidElement(res.rendered)
        ? React.cloneElement(res.rendered, { key: res.rendered.key ?? `arr-${idx}` })
        : <React.Fragment key={`arr-${idx}`}>{res.rendered}</React.Fragment>;
    });
    return { rendered: mapped, applied: anyApplied };
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    // Only recurse into safe intrinsic text containers (skip icons, SVGs, SmartCoupleNames, buttons, etc.)
    if (typeof node.type === 'string' && WAVE_SAFE_INTRINSIC_TAGS.has(node.type)) {
      const childRes = enhanceChildrenWithWordWave(
        node.props.children,
        tempoSec,
        baseDelaySec,
        counter,
        depth + 1
      );
      if (childRes.applied) {
        return {
          rendered: React.cloneElement(node, undefined, childRes.rendered),
          applied: true,
        };
      }
    }
  }

  return { rendered: node, applied: false };
}

interface KineticTextBlockProps {
  role?: KineticTextRole;
  delay?: number;
  inline?: boolean;
  /** Optional section index/key ("01", "02", "03"...) so headings across sections also vary smoothly */
  sectionSeed?: string | number;
  /** Set true when children already run their own split living motion (e.g. SmartCoupleNames) */
  skipLivingWrapper?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Animates typography with:
 *  1) Scroll-reveal entrance choreography tailored to the template.
 *  2) Continuous GPU-composited living wave/sway/bloom/shimmer motion unique per line & per template!
 */
export const KineticTextBlock: React.FC<KineticTextBlockProps> = ({
  role = 'heading',
  delay = 0,
  inline = false,
  sectionSeed,
  skipLivingWrapper = false,
  className = '',
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const scrollRoot = useCardScrollRoot();
  const isAutoScrolling = useCardAutoScroll();
  const config = useCardTextMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const active = !config.disabled && !prefersReduced;

  const { isVisible, enterFrom } = useBidirectionalInView(ref, scrollRoot, {
    enabled: active,
    bidirectional: config.bidirectional,
    replayNonce: config.replayNonce,
  });

  if (!active) {
    return (
      <div className={`${inline ? 'inline-block max-w-full' : 'block max-w-full'} ${className}`}>
        {children}
      </div>
    );
  }

  const entranceSpec = getKineticEntranceSpec(
    config.style,
    role,
    enterFrom,
    isAutoScrolling,
    delay
  );

  const livingMotion = getLivingMotionForRole(config.signature, role, sectionSeed);
  const tempoSec = config.signature.tempoSec;
  const phaseDelaySec = getRolePhaseOffsetSec(role);

  let innerContent: React.ReactNode = children;
  let wrapperLivingClass = skipLivingWrapper ? '' : getLivingMotionCssClass(livingMotion);

  if (!skipLivingWrapper && livingMotion === 'wave-words') {
    const waveResult = enhanceChildrenWithWordWave(
      children,
      Math.max(3.2, tempoSec - 0.5),
      phaseDelaySec,
      { idx: 0 }
    );
    if (waveResult.applied) {
      innerContent = waveResult.rendered;
      // Individual words carry the rolling wave; don't double-animate the container!
      wrapperLivingClass = '';
    }
  }

  return (
    <div
      ref={ref}
      className={`${inline ? 'inline-block max-w-full' : 'block max-w-full'} ${className}`}
    >
      <motion.div
        initial={entranceSpec.hidden}
        animate={isVisible ? entranceSpec.visible : entranceSpec.hidden}
        transition={isVisible ? entranceSpec.transition : { duration: 0.22, ease: 'easeOut' }}
        style={{ willChange: isVisible ? 'auto' : 'transform, opacity' }}
        className={inline ? 'inline-block max-w-full' : 'block max-w-full'}
      >
        <div
          style={
            wrapperLivingClass
              ? ({
                  '--tk-tempo': `${tempoSec}s`,
                  '--tk-delay': `${phaseDelaySec}s`,
                } as React.CSSProperties)
              : undefined
          }
          className={`${inline ? 'inline-block max-w-full' : 'block max-w-full'} ${
            isVisible ? wrapperLivingClass : ''
          }`}
        >
          {innerContent}
        </div>
      </motion.div>
    </div>
  );
};
