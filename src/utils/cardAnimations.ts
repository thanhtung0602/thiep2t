import { CardAnimationPreset, ThemeId } from '../types/wedding';
import { CardVisualStyle } from './cardDesignSystem';

export type ResolvedAnimationPreset = Exclude<CardAnimationPreset, 'auto'>;

export interface AnimationPresetOption {
  id: CardAnimationPreset;
  label: string;
  emoji: string;
  desc: string;
  openingStyleLabel: string;
}

export const CARD_ANIMATION_PRESETS: AnimationPresetOption[] = [
  {
    id: 'auto',
    label: 'Tự động theo phong cách',
    emoji: '✨',
    desc: 'Tự khớp hiệu ứng mượt mà nhất với từng mẫu thiệp',
    openingStyleLabel: 'Tự động thông minh',
  },
  {
    id: 'cinematic-blur',
    label: 'Điện ảnh Mờ → Rõ nét',
    emoji: '🎬',
    desc: 'Ánh sáng bung tỏa chậm rãi, từng mục rõ dần như phim điện ảnh',
    openingStyleLabel: 'Tỏa sáng & Rõ dần',
  },
  {
    id: 'royal-curtain',
    label: 'Mở Cánh Cổng Hoàng Gia',
    emoji: '👑',
    desc: 'Hai cánh rèm tách chậm sang hai bên, thiệp mở sang trọng',
    openingStyleLabel: 'Rèm cổng mở đôi',
  },
  {
    id: 'romantic-float',
    label: 'Lãng mạn Lên & Xuống',
    emoji: '🌸',
    desc: 'Vén màn lụa nhẹ, các khối trôi lên xuống khoan thai',
    openingStyleLabel: 'Vén màn lụa mềm',
  },
  {
    id: 'playful-pop',
    label: 'Bung Nảy Gen Z / Anime',
    emoji: '🎉',
    desc: 'Vòng sáng bung nở, thẻ nảy đàn hồi rõ nhịp rộn ràng',
    openingStyleLabel: 'Bung nổ đàn hồi',
  },
  {
    id: 'editorial-slide',
    label: 'Tạp chí Trượt Trái / Phải',
    emoji: '📰',
    desc: 'Cửa chớp tách dọc, từng mục trượt chéo hai bên tinh tế',
    openingStyleLabel: 'Mở cửa chớp tạp chí',
  },
  {
    id: 'gentle-minimal',
    label: 'Tinh tế Nhẹ nhàng',
    emoji: '🤍',
    desc: 'Mờ dần rõ nét êm dịu, khoan thai tối giản',
    openingStyleLabel: 'Hòa tan dịu nhẹ',
  },
];

export function resolveAnimationPreset(
  preset: CardAnimationPreset | undefined,
  visualStyle: CardVisualStyle,
  themeId: ThemeId,
  isBirthday: boolean
): ResolvedAnimationPreset {
  if (preset && preset !== 'auto') {
    return preset;
  }
  if (isBirthday || visualStyle === 'birthday-party') {
    return 'playful-pop';
  }
  if (
    visualStyle === 'genz-y2k' ||
    visualStyle === 'chibi-kawaii' ||
    visualStyle === 'anime-manga' ||
    themeId === 'genz-y2k-pop' ||
    themeId === 'chibi-pastel'
  ) {
    return 'playful-pop';
  }
  if (visualStyle === 'imperial-royal' || themeId === 'royal-crimson') {
    return 'royal-curtain';
  }
  if (visualStyle === 'editorial-newspaper' || themeId === 'monochrome-noir') {
    return 'editorial-slide';
  }
  if (
    visualStyle === 'gala-cinema' ||
    visualStyle === 'birthday-luxury' ||
    themeId === 'midnight-velvet'
  ) {
    return 'cinematic-blur';
  }
  if (
    visualStyle === 'botanical-garden' ||
    visualStyle === 'architectural-arch' ||
    themeId === 'garden-floral' ||
    themeId === 'lotus-pastel' ||
    themeId === 'ocean-azure'
  ) {
    return 'romantic-float';
  }
  return 'cinematic-blur';
}

export type RevealRole =
  | 'hero'
  | 'slide-down'
  | 'slide-up'
  | 'slide-left'
  | 'slide-right'
  | 'zoom-blur'
  | 'flip-up'
  | 'fade-blur'
  | 'pop-card'
  | 'gallery-item';

export interface MotionSpec {
  hidden: Record<string, number | string>;
  visible: Record<string, number | string>;
  duration: number;
  ease: [number, number, number, number] | 'easeOut';
  spring?: { type: 'spring'; stiffness: number; damping: number; mass?: number };
}

const SILK_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Unhurried, clearly visible, GPU-composited keyframes (1.25s–1.65s) so every motion is easy to admire.
 */
export function getRevealMotionSpec(
  preset: ResolvedAnimationPreset,
  role: RevealRole
): MotionSpec {
  // 1. PLAYFUL POP (Gen Z / Anime / Chibi / Birthday — Deliberate Elastic Spring)
  if (preset === 'playful-pop') {
    const gentleSpring = { type: 'spring' as const, stiffness: 68, damping: 16, mass: 1.1 };
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, scale: 0.9, y: 30 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 1.35,
          ease: SILK_EASE,
          spring: gentleSpring,
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -34, scale: 0.94 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.25,
          ease: SILK_EASE,
          spring: { type: 'spring', stiffness: 76, damping: 18, mass: 1.05 },
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -42, rotate: -2, scale: 0.94 },
          visible: { opacity: 1, x: 0, rotate: 0, scale: 1 },
          duration: 1.3,
          ease: SILK_EASE,
          spring: gentleSpring,
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 42, rotate: 2, scale: 0.94 },
          visible: { opacity: 1, x: 0, rotate: 0, scale: 1 },
          duration: 1.3,
          ease: SILK_EASE,
          spring: gentleSpring,
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, scale: 0.84, y: 26 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 1.15,
          ease: SILK_EASE,
          spring: { type: 'spring', stiffness: 82, damping: 18, mass: 1.0 },
        };
      case 'flip-up':
        return {
          hidden: { opacity: 0, scale: 0.88, y: 36, rotate: 1.5 },
          visible: { opacity: 1, scale: 1, y: 0, rotate: 0 },
          duration: 1.3,
          ease: SILK_EASE,
          spring: gentleSpring,
        };
      default:
        return {
          hidden: { opacity: 0, scale: 0.9, y: 34 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 1.28,
          ease: SILK_EASE,
          spring: gentleSpring,
        };
    }
  }

  // 2. ROYAL CURTAIN (Imperial Crimson & Gold — Unhurried 3D Unfold + Grand Symmetry)
  if (preset === 'royal-curtain') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, scale: 1.06, y: 20 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 1.6,
          ease: SILK_EASE,
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -32, scale: 0.95 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.35,
          ease: SILK_EASE,
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -44, rotateY: 8 },
          visible: { opacity: 1, x: 0, rotateY: 0 },
          duration: 1.45,
          ease: SILK_EASE,
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 44, rotateY: -8 },
          visible: { opacity: 1, x: 0, rotateY: 0 },
          duration: 1.45,
          ease: SILK_EASE,
        };
      case 'flip-up':
        return {
          hidden: { opacity: 0, y: 38, rotateX: 12, scale: 0.94 },
          visible: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
          duration: 1.48,
          ease: SILK_EASE,
        };
      case 'zoom-blur':
        return {
          hidden: { opacity: 0, scale: 0.91, y: 30 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 1.42,
          ease: SILK_EASE,
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, scale: 0.88, y: 28 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 1.28,
          ease: SMOOTH_EASE,
        };
      default:
        return {
          hidden: { opacity: 0, y: 34, scale: 0.94, rotateX: 5 },
          visible: { opacity: 1, y: 0, scale: 1, rotateX: 0 },
          duration: 1.38,
          ease: SILK_EASE,
        };
    }
  }

  // 3. EDITORIAL SLIDE (Newspaper / Monochrome — Deliberate Alternating Left/Right)
  if (preset === 'editorial-slide') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, y: -24, scale: 0.97 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.45,
          ease: SILK_EASE,
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -32 },
          visible: { opacity: 1, y: 0 },
          duration: 1.3,
          ease: SILK_EASE,
        };
      case 'slide-left':
      case 'fade-blur':
        return {
          hidden: { opacity: 0, x: -42 },
          visible: { opacity: 1, x: 0 },
          duration: 1.38,
          ease: SILK_EASE,
        };
      case 'slide-right':
      case 'flip-up':
        return {
          hidden: { opacity: 0, x: 42 },
          visible: { opacity: 1, x: 0 },
          duration: 1.38,
          ease: SILK_EASE,
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, y: 28, scale: 0.93 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.22,
          ease: SMOOTH_EASE,
        };
      default:
        return {
          hidden: { opacity: 0, y: 32, scale: 0.95 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.3,
          ease: SILK_EASE,
        };
    }
  }

  // 4. ROMANTIC FLOAT (Garden / Lotus / Ocean — Slow Airy Up & Down Drift)
  if (preset === 'romantic-float') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, y: 32, scale: 0.95 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.55,
          ease: SILK_EASE,
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -34 },
          visible: { opacity: 1, y: 0 },
          duration: 1.38,
          ease: SILK_EASE,
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -38, y: 18 },
          visible: { opacity: 1, x: 0, y: 0 },
          duration: 1.45,
          ease: SILK_EASE,
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 38, y: 18 },
          visible: { opacity: 1, x: 0, y: 0 },
          duration: 1.45,
          ease: SILK_EASE,
        };
      case 'zoom-blur':
        return {
          hidden: { opacity: 0, y: 32, scale: 0.92 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.45,
          ease: SILK_EASE,
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, y: 30, scale: 0.9 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.28,
          ease: SMOOTH_EASE,
        };
      default:
        return {
          hidden: { opacity: 0, y: 32, scale: 0.95 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.38,
          ease: SILK_EASE,
        };
    }
  }

  // 5. GENTLE MINIMAL (Slow Calm Fade-Up + Subtle Scale)
  if (preset === 'gentle-minimal') {
    return {
      hidden: { opacity: 0, y: role === 'slide-down' ? -22 : 26, scale: 0.95 },
      visible: { opacity: 1, y: 0, scale: 1 },
      duration: 1.28,
      ease: SMOOTH_EASE,
    };
  }

  // 6. CINEMATIC BLUR (Default Luxury — Slow Cinema Depth Zoom + Airy Dissolve)
  switch (role) {
    case 'hero':
      return {
        hidden: { opacity: 0, scale: 1.07, y: 18 },
        visible: { opacity: 1, scale: 1, y: 0 },
        duration: 1.65,
        ease: SILK_EASE,
      };
    case 'slide-down':
      return {
        hidden: { opacity: 0, y: -34, scale: 0.96 },
        visible: { opacity: 1, y: 0, scale: 1 },
        duration: 1.38,
        ease: SILK_EASE,
      };
    case 'slide-left':
      return {
        hidden: { opacity: 0, x: -42, scale: 0.95 },
        visible: { opacity: 1, x: 0, scale: 1 },
        duration: 1.45,
        ease: SILK_EASE,
      };
    case 'slide-right':
      return {
        hidden: { opacity: 0, x: 42, scale: 0.95 },
        visible: { opacity: 1, x: 0, scale: 1 },
        duration: 1.45,
        ease: SILK_EASE,
      };
    case 'flip-up':
      return {
        hidden: { opacity: 0, y: 36, rotateX: 10, scale: 0.94 },
        visible: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
        duration: 1.48,
        ease: SILK_EASE,
      };
    case 'gallery-item':
      return {
        hidden: { opacity: 0, scale: 0.88, y: 28 },
        visible: { opacity: 1, scale: 1, y: 0 },
        duration: 1.3,
        ease: SILK_EASE,
      };
    default:
      return {
        hidden: { opacity: 0, y: 38, scale: 0.95 },
        visible: { opacity: 1, y: 0, scale: 1 },
        duration: 1.45,
        ease: SILK_EASE,
      };
  }
}
