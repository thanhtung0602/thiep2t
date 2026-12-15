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
    desc: 'Ánh sáng bung tỏa, từng mục rõ dần êm ái như phim điện ảnh',
    openingStyleLabel: 'Tỏa sáng & Rõ dần',
  },
  {
    id: 'royal-curtain',
    label: 'Mở Cánh Cổng 3D',
    emoji: '👑',
    desc: 'Hai cánh rèm tách sang hai bên, thiệp lật 3D sang trọng',
    openingStyleLabel: 'Rèm cổng mở đôi 3D',
  },
  {
    id: 'romantic-float',
    label: 'Lãng mạn Lên & Xuống',
    emoji: '🌸',
    desc: 'Vén màn lụa nhẹ, các khối trôi lên xuống mềm mại',
    openingStyleLabel: 'Vén màn lụa mềm',
  },
  {
    id: 'playful-pop',
    label: 'Bung Nảy Gen Z / Anime',
    emoji: '🎉',
    desc: 'Vòng sáng bung nổ, thẻ nảy đàn hồi rộn ràng',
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
    desc: 'Mờ dần rõ nét êm dịu, tiết chế tối giản',
    openingStyleLabel: 'Hòa tan dịu nhẹ',
  },
];

/**
 * Resolves 'auto' to the signature choreography that best fits each template's visual style.
 */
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
 * Pure GPU-composited (transform + opacity) keyframes for locked 60-120fps silky smoothness on mobile & desktop.
 * Avoids heavy per-frame CSS blur repaints during scroll so every section glides effortlessly.
 */
export function getRevealMotionSpec(
  preset: ResolvedAnimationPreset,
  role: RevealRole
): MotionSpec {
  // 1. PLAYFUL POP (Gen Z / Anime / Chibi / Birthday — Soft Elastic Spring)
  if (preset === 'playful-pop') {
    const softSpring = { type: 'spring' as const, stiffness: 125, damping: 20, mass: 0.9 };
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, scale: 0.94, y: 20 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 0.85,
          ease: SILK_EASE,
          spring: softSpring,
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -24, scale: 0.96 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.72,
          ease: SILK_EASE,
          spring: { type: 'spring', stiffness: 140, damping: 22, mass: 0.85 },
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -30, rotate: -1.5, scale: 0.96 },
          visible: { opacity: 1, x: 0, rotate: 0, scale: 1 },
          duration: 0.78,
          ease: SILK_EASE,
          spring: softSpring,
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 30, rotate: 1.5, scale: 0.96 },
          visible: { opacity: 1, x: 0, rotate: 0, scale: 1 },
          duration: 0.78,
          ease: SILK_EASE,
          spring: softSpring,
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, scale: 0.88, y: 18 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 0.68,
          ease: SILK_EASE,
          spring: { type: 'spring', stiffness: 145, damping: 21, mass: 0.85 },
        };
      case 'flip-up':
        return {
          hidden: { opacity: 0, scale: 0.92, y: 26, rotate: 1 },
          visible: { opacity: 1, scale: 1, y: 0, rotate: 0 },
          duration: 0.78,
          ease: SILK_EASE,
          spring: softSpring,
        };
      default:
        return {
          hidden: { opacity: 0, scale: 0.93, y: 24 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 0.76,
          ease: SILK_EASE,
          spring: softSpring,
        };
    }
  }

  // 2. ROYAL CURTAIN (Imperial Crimson & Gold — Subtle 3D Unfold + Grand Symmetry)
  if (preset === 'royal-curtain') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, scale: 1.045, y: 12 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 1.05,
          ease: SILK_EASE,
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -22, scale: 0.97 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.82,
          ease: SILK_EASE,
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -32, rotateY: 6 },
          visible: { opacity: 1, x: 0, rotateY: 0 },
          duration: 0.92,
          ease: SILK_EASE,
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 32, rotateY: -6 },
          visible: { opacity: 1, x: 0, rotateY: 0 },
          duration: 0.92,
          ease: SILK_EASE,
        };
      case 'flip-up':
        return {
          hidden: { opacity: 0, y: 26, rotateX: 10, scale: 0.97 },
          visible: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
          duration: 0.94,
          ease: SILK_EASE,
        };
      case 'zoom-blur':
        return {
          hidden: { opacity: 0, scale: 0.94, y: 20 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 0.9,
          ease: SILK_EASE,
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, scale: 0.92, y: 20 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 0.82,
          ease: SMOOTH_EASE,
        };
      default:
        return {
          hidden: { opacity: 0, y: 26, rotateX: 5 },
          visible: { opacity: 1, y: 0, rotateX: 0 },
          duration: 0.88,
          ease: SILK_EASE,
        };
    }
  }

  // 3. EDITORIAL SLIDE (Newspaper / Monochrome — Crisp Alternating Left/Right)
  if (preset === 'editorial-slide') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, y: -16, scale: 0.985 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.88,
          ease: SILK_EASE,
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -22 },
          visible: { opacity: 1, y: 0 },
          duration: 0.78,
          ease: SILK_EASE,
        };
      case 'slide-left':
      case 'fade-blur':
        return {
          hidden: { opacity: 0, x: -30 },
          visible: { opacity: 1, x: 0 },
          duration: 0.84,
          ease: SILK_EASE,
        };
      case 'slide-right':
      case 'flip-up':
        return {
          hidden: { opacity: 0, x: 30 },
          visible: { opacity: 1, x: 0 },
          duration: 0.84,
          ease: SILK_EASE,
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, y: 20, scale: 0.96 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.74,
          ease: SMOOTH_EASE,
        };
      default:
        return {
          hidden: { opacity: 0, y: 24 },
          visible: { opacity: 1, y: 0 },
          duration: 0.8,
          ease: SILK_EASE,
        };
    }
  }

  // 4. ROMANTIC FLOAT (Garden / Lotus / Ocean — Gentle Up & Down + Soft Drift)
  if (preset === 'romantic-float') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, y: 22, scale: 0.975 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 1.0,
          ease: SILK_EASE,
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -24 },
          visible: { opacity: 1, y: 0 },
          duration: 0.86,
          ease: SILK_EASE,
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -26, y: 12 },
          visible: { opacity: 1, x: 0, y: 0 },
          duration: 0.9,
          ease: SILK_EASE,
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 26, y: 12 },
          visible: { opacity: 1, x: 0, y: 0 },
          duration: 0.9,
          ease: SILK_EASE,
        };
      case 'zoom-blur':
        return {
          hidden: { opacity: 0, y: 22, scale: 0.955 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.9,
          ease: SILK_EASE,
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, y: 22, scale: 0.94 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.8,
          ease: SMOOTH_EASE,
        };
      default:
        return {
          hidden: { opacity: 0, y: 26 },
          visible: { opacity: 1, y: 0 },
          duration: 0.9,
          ease: SILK_EASE,
        };
    }
  }

  // 5. GENTLE MINIMAL (Clean Soft Fade-Up)
  if (preset === 'gentle-minimal') {
    return {
      hidden: { opacity: 0, y: role === 'slide-down' ? -14 : 16 },
      visible: { opacity: 1, y: 0 },
      duration: 0.78,
      ease: SMOOTH_EASE,
    };
  }

  // 6. CINEMATIC BLUR (Default Luxury — Depth Zoom + Airy Dissolve)
  switch (role) {
    case 'hero':
      return {
        hidden: { opacity: 0, scale: 1.05, y: 10 },
        visible: { opacity: 1, scale: 1, y: 0 },
        duration: 1.1,
        ease: SILK_EASE,
      };
    case 'slide-down':
      return {
        hidden: { opacity: 0, y: -24, scale: 0.98 },
        visible: { opacity: 1, y: 0, scale: 1 },
        duration: 0.86,
        ease: SILK_EASE,
      };
    case 'slide-left':
      return {
        hidden: { opacity: 0, x: -30, scale: 0.975 },
        visible: { opacity: 1, x: 0, scale: 1 },
        duration: 0.9,
        ease: SILK_EASE,
      };
    case 'slide-right':
      return {
        hidden: { opacity: 0, x: 30, scale: 0.975 },
        visible: { opacity: 1, x: 0, scale: 1 },
        duration: 0.9,
        ease: SILK_EASE,
      };
    case 'flip-up':
      return {
        hidden: { opacity: 0, y: 26, rotateX: 8, scale: 0.97 },
        visible: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
        duration: 0.92,
        ease: SILK_EASE,
      };
    case 'gallery-item':
      return {
        hidden: { opacity: 0, scale: 0.92, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0 },
        duration: 0.82,
        ease: SILK_EASE,
      };
    default:
      return {
        hidden: { opacity: 0, y: 26, scale: 0.975 },
        visible: { opacity: 1, y: 0, scale: 1 },
        duration: 0.92,
        ease: SILK_EASE,
      };
  }
}
