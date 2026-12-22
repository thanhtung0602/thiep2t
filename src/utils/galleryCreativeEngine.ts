import type React from 'react';
import { GalleryPhotoShapeOption, GalleryTransitionOption } from '../types/wedding';

export interface CreativePhotoShapeSurface {
  shellClass: string;
  shellStyle?: React.CSSProperties;
  innerClass: string;
  innerStyle?: React.CSSProperties;
  isClipShape?: boolean;
  showFilmSprockets?: boolean;
  showPolaroidBar?: boolean;
  showStampPostmark?: boolean;
}

const HEART_CLIP_PATH =
  'polygon(50% 94%, 43% 88%, 32% 80%, 20% 70%, 10% 58%, 4% 45%, 2% 33%, 4% 21%, 10% 12%, 18% 6%, 28% 4%, 38% 7%, 45% 13%, 50% 21%, 55% 13%, 62% 7%, 72% 4%, 82% 6%, 90% 12%, 96% 21%, 98% 33%, 96% 45%, 90% 58%, 80% 70%, 68% 80%, 57% 88%)';

const DIAMOND_OCTAGON_CLIP_PATH =
  'polygon(16% 0%, 84% 0%, 100% 14%, 100% 86%, 84% 100%, 16% 100%, 0% 86%, 0% 14%)';

const TORN_PAPER_CLIP_PATH =
  'polygon(2% 3%, 10% 0%, 20% 2%, 31% 0%, 42% 3%, 54% 0%, 66% 2%, 78% 0%, 89% 3%, 98% 1%, 100% 14%, 98% 30%, 100% 48%, 98% 66%, 100% 84%, 97% 98%, 85% 100%, 72% 98%, 58% 100%, 44% 98%, 30% 100%, 16% 98%, 3% 99%, 0% 86%, 2% 68%, 0% 48%, 2% 28%, 0% 12%)';

/**
 * Generates unmistakably distinct artistic photo frame silhouettes & CSS masks
 * so changing Album Style or Photo Shape visually transforms every photo frame.
 */
export function getCreativePhotoShapeSurface(
  shape: Exclude<GalleryPhotoShapeOption, 'auto'>,
  isCenter = true
): CreativePhotoShapeSurface {
  const elevatedShadow = isCenter
    ? '0 24px 52px -12px rgba(32, 22, 12, 0.36), 0 6px 18px rgba(32, 22, 12, 0.14)'
    : '0 14px 28px -10px rgba(32, 22, 12, 0.24)';

  switch (shape) {
    case 'cathedral-arch':
      return {
        shellClass:
          'rounded-t-[999px] rounded-b-[18px] border-[1.5px] border-[#DFC389]/90 bg-gradient-to-b from-[#FFFDF9] to-[#F6EEDF] p-1.5',
        shellStyle: { boxShadow: elevatedShadow },
        innerClass: 'rounded-t-[999px] rounded-b-[13px] border border-[#EAD9B5]/85',
      };

    case 'oval-cameo':
      return {
        shellClass:
          'rounded-[50%] border-2 border-[#D9BA7B]/90 bg-gradient-to-b from-[#FFFDF9] to-[#F4EBDC] p-2',
        shellStyle: { boxShadow: elevatedShadow },
        innerClass: 'rounded-[50%] border border-white/90',
      };

    case 'heart-locket':
      return {
        shellClass: 'bg-gradient-to-b from-[#F5C6D0] via-[#E8A0B0] to-[#D88498] p-[5px]',
        shellStyle: {
          clipPath: HEART_CLIP_PATH,
          filter: isCenter
            ? 'drop-shadow(0 18px 26px rgba(176, 68, 98, 0.34))'
            : 'drop-shadow(0 10px 16px rgba(176, 68, 98, 0.2))',
        },
        innerClass: '',
        innerStyle: { clipPath: HEART_CLIP_PATH },
        isClipShape: true,
      };

    case 'diamond-octagon':
      return {
        shellClass: 'bg-gradient-to-br from-[#F2DFB4] via-[#C8A158] to-[#9B7532] p-[3.5px]',
        shellStyle: {
          clipPath: DIAMOND_OCTAGON_CLIP_PATH,
          filter: isCenter
            ? 'drop-shadow(0 18px 28px rgba(42, 30, 12, 0.34))'
            : 'drop-shadow(0 10px 16px rgba(42, 30, 12, 0.2))',
        },
        innerClass: '',
        innerStyle: { clipPath: DIAMOND_OCTAGON_CLIP_PATH },
        isClipShape: true,
      };

    case 'petal-bloom':
      return {
        shellClass:
          'border-[1.5px] border-[#DEC48F]/90 bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDC] p-1.5',
        shellStyle: {
          borderRadius: '42% 10% 42% 10% / 28% 8% 28% 8%',
          boxShadow: elevatedShadow,
        },
        innerClass: 'border border-white/85',
        innerStyle: {
          borderRadius: '40% 8% 40% 8% / 26% 6% 26% 6%',
        },
      };

    case 'scallop-stamp':
      return {
        shellClass: 'rounded-[6px] p-2.5',
        shellStyle: {
          backgroundImage:
            'radial-gradient(circle at 0 50%, transparent 4.5px, #FBF6EC 5px), radial-gradient(circle at 100% 50%, transparent 4.5px, #FBF6EC 5px), radial-gradient(circle at 50% 0, transparent 4.5px, #FBF6EC 5px), radial-gradient(circle at 50% 100%, transparent 4.5px, #FBF6EC 5px)',
          backgroundSize: '16px 16px',
          backgroundColor: '#FBF6EC',
          border: '2px dashed rgba(176, 142, 92, 0.65)',
          boxShadow: elevatedShadow,
        },
        innerClass: 'rounded-[3px] border border-[#D8C5A3]',
        showStampPostmark: true,
      };

    case 'polaroid-print':
      return {
        shellClass: 'rounded-[4px] border border-[#E6DFD2] bg-[#FFFFFF] p-2 pb-8',
        shellStyle: { boxShadow: elevatedShadow },
        innerClass: 'rounded-[2px] border border-black/5',
        showPolaroidBar: true,
      };

    case 'film-cinema':
      return {
        shellClass: 'rounded-[10px] border-2 border-[#3C342D] bg-[#161310] px-2 py-4',
        shellStyle: {
          boxShadow: isCenter
            ? '0 24px 56px -12px rgba(14, 10, 6, 0.56), 0 0 18px rgba(226, 194, 117, 0.2)'
            : elevatedShadow,
        },
        innerClass: 'rounded-[3px] border border-[#E5C68B]/35',
        showFilmSprockets: true,
      };

    case 'clover-quatrefoil':
      return {
        shellClass:
          'border-2 border-[#D4B475]/90 bg-gradient-to-b from-[#FFFDF9] via-[#FAF3E6] to-[#F3E7D2] p-2',
        shellStyle: {
          borderRadius: '46% 46% 42% 42% / 18% 18% 15% 15%',
          boxShadow: elevatedShadow,
        },
        innerClass: 'border border-[#E6D1A6]/80',
        innerStyle: {
          borderRadius: '44% 44% 40% 40% / 16% 16% 13% 13%',
        },
      };

    case 'torn-paper':
    default:
      return {
        shellClass: 'bg-[#FAF5EB] p-2',
        shellStyle: {
          clipPath: TORN_PAPER_CLIP_PATH,
          filter: isCenter
            ? 'drop-shadow(0 16px 26px rgba(38, 30, 18, 0.3))'
            : 'drop-shadow(0 10px 16px rgba(38, 30, 18, 0.18))',
        },
        innerClass: 'rounded-[2px]',
        isClipShape: true,
      };
  }
}

export interface CreativeTransitionSpec {
  initial: Record<string, string | number>;
  animate: Record<string, string | number>;
  exit: Record<string, string | number>;
  transition: { duration: number; ease: [number, number, number, number] };
  transformOrigin?: string;
}

/**
 * Generates genuinely distinct, creative Framer Motion transition choreography
 * (Iris Circle Bloom, Curtain Split, 3D Book Page Turn, Diamond Unfold, Diagonal Sweep,
 * Polaroid Toss, Zoom Portal, Vertical Film Roll, 3D Cube Flip, Blinds Shutter, Silk Crossfade).
 */
export function getCreativePhotoTransitionMotion(
  mode: Exclude<GalleryTransitionOption, 'auto'>
): CreativeTransitionSpec {
  const silkyEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

  switch (mode) {
    case 'iris-circle-bloom':
      return {
        initial: { clipPath: 'circle(0% at 50% 50%)', scale: 1.08, opacity: 0.7 },
        animate: { clipPath: 'circle(100% at 50% 50%)', scale: 1, opacity: 1 },
        exit: { clipPath: 'circle(0% at 50% 50%)', scale: 0.96, opacity: 0.3 },
        transition: { duration: 0.72, ease: silkyEase },
      };

    case 'curtain-split':
      return {
        initial: { clipPath: 'inset(0% 50% 0% 50%)', scale: 1.06, opacity: 0.6 },
        animate: { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 },
        exit: { clipPath: 'inset(0% 50% 0% 50%)', scale: 0.98, opacity: 0.25 },
        transition: { duration: 0.68, ease: silkyEase },
      };

    case 'book-page-turn':
      return {
        initial: { rotateY: -86, opacity: 0.3, scale: 0.96 },
        animate: { rotateY: 0, opacity: 1, scale: 1 },
        exit: { rotateY: 68, opacity: 0.15, scale: 0.95 },
        transition: { duration: 0.75, ease: silkyEase },
        transformOrigin: 'left center',
      };

    case 'diamond-unfold':
      return {
        initial: {
          clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
          scale: 1.1,
          opacity: 0.6,
        },
        animate: {
          clipPath: 'polygon(50% -50%, 150% 50%, 50% 150%, -50% 50%)',
          scale: 1,
          opacity: 1,
        },
        exit: {
          clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
          scale: 0.95,
          opacity: 0.25,
        },
        transition: { duration: 0.76, ease: silkyEase },
      };

    case 'diagonal-sweep':
      return {
        initial: {
          clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)',
          x: -18,
          opacity: 0.6,
        },
        animate: {
          clipPath: 'polygon(0% 0%, 135% 0%, 100% 100%, 0% 100%)',
          x: 0,
          opacity: 1,
        },
        exit: {
          clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)',
          x: 18,
          opacity: 0.25,
        },
        transition: { duration: 0.68, ease: silkyEase },
      };

    case 'polaroid-toss':
      return {
        initial: { x: 88, y: -22, rotate: 11, scale: 0.92, opacity: 0 },
        animate: { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 },
        exit: { x: -110, y: 18, rotate: -14, scale: 0.9, opacity: 0 },
        transition: { duration: 0.64, ease: silkyEase },
      };

    case 'zoom-portal':
      return {
        initial: { scale: 1.24, opacity: 0, filter: 'blur(8px)' },
        animate: { scale: 1, opacity: 1, filter: 'blur(0px)' },
        exit: { scale: 0.88, opacity: 0, filter: 'blur(6px)' },
        transition: { duration: 0.68, ease: silkyEase },
      };

    case 'vertical-elevator':
      return {
        initial: { y: '68%', scale: 0.95, opacity: 0.15 },
        animate: { y: '0%', scale: 1, opacity: 1 },
        exit: { y: '-68%', scale: 0.95, opacity: 0.15 },
        transition: { duration: 0.64, ease: silkyEase },
      };

    case 'cube-flip-3d':
      return {
        initial: { rotateY: 78, scale: 0.86, opacity: 0.25 },
        animate: { rotateY: 0, scale: 1, opacity: 1 },
        exit: { rotateY: -78, scale: 0.86, opacity: 0.25 },
        transition: { duration: 0.72, ease: silkyEase },
        transformOrigin: 'center center',
      };

    case 'blinds-shutter':
      return {
        initial: { clipPath: 'inset(48% 0% 48% 0%)', scale: 1.07, opacity: 0.55 },
        animate: { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 },
        exit: { clipPath: 'inset(48% 0% 48% 0%)', scale: 0.97, opacity: 0.25 },
        transition: { duration: 0.66, ease: silkyEase },
      };

    case 'silk-crossfade':
    default:
      return {
        initial: { opacity: 0, scale: 1.05 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.98 },
        transition: { duration: 0.62, ease: silkyEase },
      };
  }
}
