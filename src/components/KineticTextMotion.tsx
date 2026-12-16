import React, { createContext, useContext, useRef } from 'react';
import { motion, Target, TargetAndTransition, Transition, useReducedMotion } from 'framer-motion';
import { TemplateCoverLayout } from '../types/wedding';
import { CardVisualStyle } from '../utils/cardDesignSystem';
import { useBidirectionalInView, useCardAutoScroll, useCardScrollRoot } from './CardMotionReveal';

export type TextMotionStyle =
  | 'gold-shimmer-rise'
  | 'calligraphy-ink-reveal'
  | 'editorial-letter-glide'
  | 'romantic-bloom-float'
  | 'cinema-spotlight-glow'
  | 'playful-bounce-pop'
  | 'neon-cyber-pulse'
  | 'press-curtain-drop';

export type KineticTextRole = 'hero-name' | 'eyebrow' | 'heading' | 'detail';

interface CardTextMotionConfig {
  style: TextMotionStyle;
  bidirectional: boolean;
  replayNonce: number;
  disabled: boolean;
}

const DEFAULT_CONFIG: CardTextMotionConfig = {
  style: 'editorial-letter-glide',
  bidirectional: false,
  replayNonce: 0,
  disabled: false,
};

const CardTextMotionContext = createContext<CardTextMotionConfig>(DEFAULT_CONFIG);

/**
 * Automatically selects the most fitting kinetic typography choreography
 * for each invitation template & visual style.
 */
export function resolveTemplateTextMotionStyle(
  visualStyle: CardVisualStyle,
  coverLayout?: TemplateCoverLayout,
  isBirthday = false
): TextMotionStyle {
  if (coverLayout) {
    // 1. Vietnamese calligraphy, scroll, folk heritage -> brush-ink unfurl
    if (
      coverLayout === 'calligraphy-crimson' ||
      coverLayout === 'calligraphy-emerald' ||
      coverLayout === 'vn-trau-cau-xanh' ||
      coverLayout === 'vn-sen-hong-thuan-viet' ||
      coverLayout === 'vn-ao-dai-do-son' ||
      coverLayout === 'vn-tre-ngoc-lang-que' ||
      coverLayout === 'vn-cuon-thu-hoang-gia' ||
      coverLayout === 'vn-bach-hop-khung-vang' ||
      coverLayout === 'vn-vu-quy-hoa-hong' ||
      coverLayout === 'vn-do-hong-gap-ba'
    ) {
      return 'calligraphy-ink-reveal';
    }

    // 2. Royal Gold / Imperial / Lacquer / Heritage -> gilded shimmer rise
    if (
      coverLayout === 'arch-crimson' ||
      coverLayout === 'song-hy-arch' ||
      coverLayout === 'heritage-gold' ||
      coverLayout === 'double-happiness-ivory' ||
      coverLayout === 'vn-cung-dinh-hue' ||
      coverLayout === 'vn-long-phung-son-mai' ||
      coverLayout === 'vn-hoa-mai-nam-bo' ||
      coverLayout === 'vn-dong-son-lac-viet' ||
      coverLayout === 'vn-den-long-hoi-an'
    ) {
      return 'gold-shimmer-rise';
    }

    // 3. Newspaper / Film / Kraft / Manga -> crisp press curtain drop
    if (
      coverLayout === 'newspaper-vogue' ||
      coverLayout === 'split-vertical-noir' ||
      coverLayout === 'film-strip-retro' ||
      coverLayout === 'wax-seal-kraft' ||
      coverLayout === 'manga-panel-story' ||
      coverLayout === 'genz-breaking-news' ||
      coverLayout === 'genz-het-e-bill' ||
      coverLayout === 'cartoon-pirate-wanted'
    ) {
      return 'press-curtain-drop';
    }

    // 4. Gen Z / Neon / Cyber / Vinyl -> neon cyber pulse
    if (
      coverLayout === 'genz-y2k-cd' ||
      coverLayout === 'genz-ig-story' ||
      coverLayout === 'genz-vinyl-playlist' ||
      coverLayout === 'genz-meme-groupchat' ||
      coverLayout === 'genz-concert-slay' ||
      coverLayout === 'birthday-y2k-neon' ||
      coverLayout === 'cartoon-electric-cute'
    ) {
      return 'neon-cyber-pulse';
    }

    // 5. Midnight Gala / Velvet Halo / Sapphire / Glass -> cinema spotlight glow
    if (
      coverLayout === 'midnight-gala' ||
      coverLayout === 'golden-circle-velvet' ||
      coverLayout === 'royal-blue-silver' ||
      coverLayout === 'glass-blur-modern' ||
      coverLayout === 'birthday-champagne-gala' ||
      coverLayout === 'cartoon-magic-moon'
    ) {
      return 'cinema-spotlight-glow';
    }

    // 6. Chibi / Cartoon / Kids Birthday -> playful bounce pop
    if (
      coverLayout === 'chibi-couple-sticker' ||
      coverLayout === 'chibi-tea-ceremony' ||
      coverLayout === 'webtoon-pastel-chat' ||
      coverLayout === 'birthday-pastel-balloon' ||
      coverLayout === 'birthday-kids-chibi' ||
      coverLayout === 'cartoon-robocat-door' ||
      coverLayout === 'cartoon-birthday-party'
    ) {
      return 'playful-bounce-pop';
    }

    // 7. Floral / Garden / Pastel / Romance -> dreamy romantic bloom float
    if (
      coverLayout === 'envelope-olive' ||
      coverLayout === 'sage-lotus' ||
      coverLayout === 'lavender-blush' ||
      coverLayout === 'peach-blossom-tet' ||
      coverLayout === 'anime-sakura-sky' ||
      coverLayout === 'tropical-palm' ||
      coverLayout === 'terracotta-boho' ||
      coverLayout === 'birthday-floral-brunch' ||
      coverLayout === 'birthday-rose-couture' ||
      coverLayout === 'cartoon-forest-spirit' ||
      coverLayout === 'vn-hoa-mau-don-vuon-xuan' ||
      coverLayout === 'vn-hoa-xanh-navy'
    ) {
      return 'romantic-bloom-float';
    }
  }

  // VisualStyle fallbacks
  switch (visualStyle) {
    case 'imperial-royal':
      return 'gold-shimmer-rise';
    case 'editorial-newspaper':
      return 'press-curtain-drop';
    case 'genz-y2k':
      return 'neon-cyber-pulse';
    case 'gala-cinema':
    case 'birthday-luxury':
      return 'cinema-spotlight-glow';
    case 'chibi-kawaii':
    case 'birthday-party':
      return 'playful-bounce-pop';
    case 'botanical-garden':
    case 'anime-manga':
      return 'romantic-bloom-float';
    default:
      return isBirthday ? 'playful-bounce-pop' : 'editorial-letter-glide';
  }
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
  const style = resolveTemplateTextMotionStyle(visualStyle, coverLayout, isBirthday);
  return (
    <CardTextMotionContext.Provider
      value={{ style, bidirectional, replayNonce, disabled }}
    >
      {children}
    </CardTextMotionContext.Provider>
  );
};

export function useCardTextMotion(): CardTextMotionConfig {
  return useContext(CardTextMotionContext);
}

function getKineticSpec(
  style: TextMotionStyle,
  role: KineticTextRole,
  enterFrom: 'top' | 'bottom',
  isAutoScrolling: boolean,
  delay: number
): {
  hidden: Target;
  visible: TargetAndTransition;
  transition: Transition;
  ambientClass: string;
} {
  const dir = enterFrom === 'top' ? -1 : 1;
  const speedScale = isAutoScrolling ? 1.45 : 1;
  const syncedDelay = isAutoScrolling ? Math.min(delay * 0.72, 0.3) : delay;
  const isHero = role === 'hero-name';
  const isHeading = role === 'heading' || isHero;
  const easeVelvet: [number, number, number, number] = [0.16, 1, 0.3, 1];
  const easeCinema: [number, number, number, number] = [0.22, 1, 0.36, 1];

  switch (style) {
    case 'calligraphy-ink-reveal':
      return {
        hidden: {
          opacity: 0,
          clipPath: 'inset(-14% 100% -14% -10%)',
          x: -10,
        },
        visible: {
          opacity: 1,
          clipPath: 'inset(-14% -10% -14% -10%)',
          x: 0,
        },
        transition: {
          duration: (isHero ? 1.35 : 1.05) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
        ambientClass: isHero ? 'thiep-text-float' : '',
      };

    case 'gold-shimmer-rise':
      return {
        hidden: {
          opacity: 0,
          y: dir * (isHero ? 24 : 16),
          scale: isHeading ? 0.95 : 0.98,
        },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
        },
        transition: {
          duration: (isHero ? 1.25 : 0.98) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
        ambientClass: isHero ? 'thiep-text-gold-glow' : '',
      };

    case 'romantic-bloom-float':
      return {
        hidden: {
          opacity: 0,
          y: dir * (isHero ? 20 : 14),
          scale: isHero ? 0.9 : 0.95,
        },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
        },
        transition: {
          duration: (isHero ? 1.32 : 1.05) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
        ambientClass: isHero ? 'thiep-text-float' : '',
      };

    case 'cinema-spotlight-glow':
      return {
        hidden: {
          opacity: 0,
          scale: isHeading ? 1.08 : 1.03,
          y: dir * 12,
        },
        visible: {
          opacity: 1,
          scale: 1,
          y: 0,
        },
        transition: {
          duration: (isHero ? 1.35 : 1.05) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
        ambientClass: isHero ? 'thiep-text-spotlight' : '',
      };

    case 'playful-bounce-pop':
      return {
        hidden: {
          opacity: 0,
          scale: isHeading ? 0.84 : 0.92,
          y: dir * 16,
          rotate: isHero ? -2.2 : 0,
        },
        visible: {
          opacity: 1,
          scale: 1,
          y: 0,
          rotate: 0,
        },
        transition: isAutoScrolling
          ? {
              duration: (isHero ? 1.2 : 0.95) * speedScale,
              delay: syncedDelay,
              ease: easeVelvet,
            }
          : {
              type: 'spring',
              stiffness: 170,
              damping: 15,
              delay: syncedDelay,
            },
        ambientClass: isHero ? 'thiep-text-pop' : '',
      };

    case 'neon-cyber-pulse':
      return {
        hidden: {
          opacity: 0,
          x: -20,
          skewX: isHeading ? -6 : -3,
        },
        visible: {
          opacity: 1,
          x: 0,
          skewX: 0,
        },
        transition: {
          duration: (isHero ? 0.95 : 0.78) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
        ambientClass: isHero ? 'thiep-text-neon' : '',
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
          duration: (isHero ? 1.15 : 0.92) * speedScale,
          delay: syncedDelay,
          ease: easeCinema,
        },
        ambientClass: '',
      };

    case 'editorial-letter-glide':
    default:
      return {
        hidden: {
          opacity: 0,
          y: dir * (isHero ? 20 : 14),
          scaleX: isHeading ? 1.04 : 1,
        },
        visible: {
          opacity: 1,
          y: 0,
          scaleX: 1,
        },
        transition: {
          duration: (isHero ? 1.25 : 0.96) * speedScale,
          delay: syncedDelay,
          ease: easeVelvet,
        },
        ambientClass: isHero ? 'thiep-text-float' : '',
      };
  }
}

interface KineticTextBlockProps {
  role?: KineticTextRole;
  delay?: number;
  inline?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Animates typography in harmony with the invitation's theme style,
 * bidirectional scrolling, and gentle auto-scroll cadence.
 */
export const KineticTextBlock: React.FC<KineticTextBlockProps> = ({
  role = 'heading',
  delay = 0,
  inline = false,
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

  const spec = getKineticSpec(config.style, role, enterFrom, isAutoScrolling, delay);

  return (
    <div
      ref={ref}
      className={`${inline ? 'inline-block max-w-full' : 'block max-w-full'} ${className}`}
    >
      <motion.div
        initial={spec.hidden}
        animate={isVisible ? spec.visible : spec.hidden}
        transition={isVisible ? spec.transition : { duration: 0.22, ease: 'easeOut' }}
        style={{ willChange: isVisible ? 'auto' : 'transform, opacity' }}
        className={`${inline ? 'inline-block max-w-full' : 'block max-w-full'} ${
          isVisible ? spec.ambientClass : ''
        }`}
      >
        {children}
      </motion.div>
    </div>
  );
};
