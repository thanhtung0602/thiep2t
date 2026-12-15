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
    desc: 'Tự khớp hiệu ứng đẹp nhất với từng mẫu thiệp',
    openingStyleLabel: 'Tự động thông minh',
  },
  {
    id: 'cinematic-blur',
    label: 'Điện ảnh Mờ → Rõ nét',
    emoji: '🎬',
    desc: 'Ánh sáng bung tỏa, từng mục rõ dần từ làn sương mềm',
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
    desc: 'Vén màn lụa nhẹ, các khối trôi lên xuống mượt mà',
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

/**
 * Returns tailored hidden → visible keyframes for each section role + active animation preset.
 * Uses GPU-accelerated transform, opacity, and gentle blur for silky 60fps enter/exit on mobile & desktop.
 */
export function getRevealMotionSpec(
  preset: ResolvedAnimationPreset,
  role: RevealRole
): MotionSpec {
  // 1. PLAYFUL POP (Gen Z / Anime / Chibi / Birthday)
  if (preset === 'playful-pop') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, scale: 0.9, y: 24 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 0.72,
          ease: [0.22, 1, 0.36, 1],
          spring: { type: 'spring', stiffness: 170, damping: 16 },
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -32, scale: 0.92 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.62,
          ease: [0.22, 1, 0.36, 1],
          spring: { type: 'spring', stiffness: 210, damping: 18 },
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -48, rotate: -3, scale: 0.94 },
          visible: { opacity: 1, x: 0, rotate: 0, scale: 1 },
          duration: 0.68,
          ease: [0.22, 1, 0.36, 1],
          spring: { type: 'spring', stiffness: 180, damping: 17 },
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 48, rotate: 3, scale: 0.94 },
          visible: { opacity: 1, x: 0, rotate: 0, scale: 1 },
          duration: 0.68,
          ease: [0.22, 1, 0.36, 1],
          spring: { type: 'spring', stiffness: 180, damping: 17 },
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, scale: 0.78, y: 26, rotate: -2 },
          visible: { opacity: 1, scale: 1, y: 0, rotate: 0 },
          duration: 0.58,
          ease: [0.22, 1, 0.36, 1],
          spring: { type: 'spring', stiffness: 220, damping: 18 },
        };
      case 'flip-up':
        return {
          hidden: { opacity: 0, scale: 0.86, y: 36, rotate: 2 },
          visible: { opacity: 1, scale: 1, y: 0, rotate: 0 },
          duration: 0.65,
          ease: [0.22, 1, 0.36, 1],
          spring: { type: 'spring', stiffness: 185, damping: 16 },
        };
      default:
        return {
          hidden: { opacity: 0, scale: 0.88, y: 34 },
          visible: { opacity: 1, scale: 1, y: 0 },
          duration: 0.64,
          ease: [0.22, 1, 0.36, 1],
          spring: { type: 'spring', stiffness: 190, damping: 17 },
        };
    }
  }

  // 2. ROYAL CURTAIN (Imperial Crimson & Gold — 3D Unfold + Grand Symmetry)
  if (preset === 'royal-curtain') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, scale: 1.06, filter: 'blur(8px)' },
          visible: { opacity: 1, scale: 1, filter: 'blur(0px)' },
          duration: 0.95,
          ease: [0.16, 1, 0.3, 1],
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -26, scale: 0.96 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.72,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -52, rotateY: 10 },
          visible: { opacity: 1, x: 0, rotateY: 0 },
          duration: 0.82,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 52, rotateY: -10 },
          visible: { opacity: 1, x: 0, rotateY: 0 },
          duration: 0.82,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'flip-up':
        return {
          hidden: { opacity: 0, y: 36, rotateX: 16, scale: 0.95 },
          visible: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
          duration: 0.84,
          ease: [0.16, 1, 0.3, 1],
        };
      case 'zoom-blur':
        return {
          hidden: { opacity: 0, scale: 0.92, y: 24, filter: 'blur(6px)' },
          visible: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' },
          duration: 0.82,
          ease: [0.16, 1, 0.3, 1],
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, scale: 0.9, y: 24, filter: 'blur(5px)' },
          visible: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' },
          duration: 0.7,
          ease: [0.22, 1, 0.36, 1],
        };
      default:
        return {
          hidden: { opacity: 0, y: 34, rotateX: 8 },
          visible: { opacity: 1, y: 0, rotateX: 0 },
          duration: 0.78,
          ease: [0.16, 1, 0.3, 1],
        };
    }
  }

  // 3. EDITORIAL SLIDE (Newspaper / Monochrome — Crisp Alternating Left/Right)
  if (preset === 'editorial-slide') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, y: -22, scale: 0.98 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.78,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -28 },
          visible: { opacity: 1, y: 0 },
          duration: 0.65,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'slide-left':
      case 'fade-blur':
        return {
          hidden: { opacity: 0, x: -46 },
          visible: { opacity: 1, x: 0 },
          duration: 0.72,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'slide-right':
      case 'flip-up':
        return {
          hidden: { opacity: 0, x: 46 },
          visible: { opacity: 1, x: 0 },
          duration: 0.72,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, y: 24, scale: 0.95 },
          visible: { opacity: 1, y: 0, scale: 1 },
          duration: 0.62,
          ease: [0.22, 1, 0.36, 1],
        };
      default:
        return {
          hidden: { opacity: 0, y: 30 },
          visible: { opacity: 1, y: 0 },
          duration: 0.68,
          ease: [0.22, 1, 0.36, 1],
        };
    }
  }

  // 4. ROMANTIC FLOAT (Garden / Lotus / Ocean — Gentle Up & Down + Soft Fade)
  if (preset === 'romantic-float') {
    switch (role) {
      case 'hero':
        return {
          hidden: { opacity: 0, y: 28, scale: 0.97, filter: 'blur(6px)' },
          visible: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
          duration: 0.92,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'slide-down':
        return {
          hidden: { opacity: 0, y: -32, filter: 'blur(4px)' },
          visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
          duration: 0.78,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: -38, y: 14 },
          visible: { opacity: 1, x: 0, y: 0 },
          duration: 0.82,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: 38, y: 14 },
          visible: { opacity: 1, x: 0, y: 0 },
          duration: 0.82,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'zoom-blur':
        return {
          hidden: { opacity: 0, y: 30, scale: 0.94, filter: 'blur(6px)' },
          visible: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
          duration: 0.84,
          ease: [0.22, 1, 0.36, 1],
        };
      case 'gallery-item':
        return {
          hidden: { opacity: 0, y: 28, scale: 0.92, filter: 'blur(4px)' },
          visible: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
          duration: 0.72,
          ease: [0.22, 1, 0.36, 1],
        };
      default:
        return {
          hidden: { opacity: 0, y: 36, filter: 'blur(4px)' },
          visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
          duration: 0.82,
          ease: [0.22, 1, 0.36, 1],
        };
    }
  }

  // 5. GENTLE MINIMAL (Clean Fade-Up)
  if (preset === 'gentle-minimal') {
    return {
      hidden: { opacity: 0, y: role === 'slide-down' ? -16 : 18 },
      visible: { opacity: 1, y: 0 },
      duration: 0.62,
      ease: [0.22, 1, 0.36, 1],
    };
  }

  // 6. CINEMATIC BLUR (Default Luxury — Dreamy Blur → Sharp + Depth Zoom)
  switch (role) {
    case 'hero':
      return {
        hidden: { opacity: 0, scale: 1.07, filter: 'blur(12px)' },
        visible: { opacity: 1, scale: 1, filter: 'blur(0px)' },
        duration: 1.05,
        ease: [0.16, 1, 0.3, 1],
      };
    case 'slide-down':
      return {
        hidden: { opacity: 0, y: -30, filter: 'blur(6px)' },
        visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
        duration: 0.78,
        ease: [0.16, 1, 0.3, 1],
      };
    case 'slide-left':
      return {
        hidden: { opacity: 0, x: -46, filter: 'blur(6px)' },
        visible: { opacity: 1, x: 0, filter: 'blur(0px)' },
        duration: 0.82,
        ease: [0.16, 1, 0.3, 1],
      };
    case 'slide-right':
      return {
        hidden: { opacity: 0, x: 46, filter: 'blur(6px)' },
        visible: { opacity: 1, x: 0, filter: 'blur(0px)' },
        duration: 0.82,
        ease: [0.16, 1, 0.3, 1],
      };
    case 'flip-up':
      return {
        hidden: { opacity: 0, y: 34, rotateX: 12, scale: 0.95, filter: 'blur(5px)' },
        visible: { opacity: 1, y: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' },
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1],
      };
    case 'gallery-item':
      return {
        hidden: { opacity: 0, scale: 0.88, y: 24, filter: 'blur(8px)' },
        visible: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' },
        duration: 0.74,
        ease: [0.16, 1, 0.3, 1],
      };
    default:
      return {
        hidden: { opacity: 0, y: 34, scale: 0.96, filter: 'blur(8px)' },
        visible: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
        duration: 0.84,
        ease: [0.16, 1, 0.3, 1],
      };
  }
}
