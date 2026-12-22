import React, { useState } from 'react';
import { SubElementOverride } from '../types/wedding';

export interface SmartAutoFitResult {
  objectFit: 'cover' | 'contain';
  objectPosition: string;
}

/**
 * Automatically computes face-safe, distortion-free image framing whenever a user uploads
 * any portrait, square, or wide landscape wedding photo into any frame aspect ratio.
 * - Portrait photo inside a wider/square frame -> upper-third focus (50% 20%) so heads/faces are never cropped.
 * - Wide landscape photo inside a tall portrait frame -> gentle center-upper focus (50% 34%) so couple stays centered.
 * - Explicit user override (imageFit / imagePosX / imagePosY) always takes precedence.
 */
export function computeSmartPhotoFraming(
  naturalWidth: number,
  naturalHeight: number,
  frameWidth: number,
  frameHeight: number,
  override?: Pick<SubElementOverride, 'imageFit' | 'imagePosX' | 'imagePosY'>
): SmartAutoFitResult {
  const fit: 'cover' | 'contain' = override?.imageFit || 'cover';

  if (typeof override?.imagePosX === 'number' || typeof override?.imagePosY === 'number') {
    const px = Math.max(0, Math.min(100, override.imagePosX ?? 50));
    const py = Math.max(0, Math.min(100, override.imagePosY ?? 26));
    return { objectFit: fit, objectPosition: `${px}% ${py}%` };
  }

  if (naturalWidth <= 0 || naturalHeight <= 0 || frameWidth <= 0 || frameHeight <= 0) {
    return { objectFit: fit, objectPosition: '50% 24%' };
  }

  const imgRatio = naturalWidth / naturalHeight;
  const frameRatio = frameWidth / frameHeight;
  const ratioDiff = imgRatio / frameRatio;

  // Portrait image inside a noticeably wider frame -> anchor upper-third so faces & veil stay visible!
  if (ratioDiff < 0.82) {
    return { objectFit: fit, objectPosition: '50% 18%' };
  }
  // Slightly taller image -> soft upper-center
  if (ratioDiff < 0.96) {
    return { objectFit: fit, objectPosition: '50% 26%' };
  }
  // Very wide landscape image inside a tall portrait frame -> center couple cleanly
  if (ratioDiff > 1.38) {
    return { objectFit: fit, objectPosition: '50% 36%' };
  }
  return { objectFit: fit, objectPosition: '50% 30%' };
}

interface SmartFittedImageProps {
  src: string;
  alt: string;
  override?: Pick<SubElementOverride, 'imageFit' | 'imagePosX' | 'imagePosY' | 'imageZoom'>;
  className?: string;
  draggable?: boolean;
}

/**
 * Drop-in <img> that inspects uploaded image natural dimensions vs frame box on load
 * and automatically adjusts object-position & scaling so any user photo fits gracefully
 * without awkward cropping or stretching.
 */
export const SmartFittedImage: React.FC<SmartFittedImageProps> = ({
  src,
  alt,
  override,
  className = 'h-full w-full',
  draggable = false,
}) => {
  const [autoFit, setAutoFit] = useState<SmartAutoFitResult>({
    objectFit: override?.imageFit || 'cover',
    objectPosition:
      typeof override?.imagePosX === 'number' || typeof override?.imagePosY === 'number'
        ? `${override?.imagePosX ?? 50}% ${override?.imagePosY ?? 24}%`
        : '50% 24%',
  });

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const rect = img.getBoundingClientRect();
    const next = computeSmartPhotoFraming(
      img.naturalWidth,
      img.naturalHeight,
      rect.width || img.clientWidth || 300,
      rect.height || img.clientHeight || 360,
      override
    );
    setAutoFit(next);
  };

  const resolvedFit = override?.imageFit || autoFit.objectFit;
  const resolvedPos =
    typeof override?.imagePosX === 'number' || typeof override?.imagePosY === 'number'
      ? `${Math.max(0, Math.min(100, override.imagePosX ?? 50))}% ${Math.max(
          0,
          Math.min(100, override.imagePosY ?? 24)
        )}%`
      : autoFit.objectPosition;
  const zoom =
    typeof override?.imageZoom === 'number'
      ? Math.max(1, Math.min(2.4, override.imageZoom))
      : 1;

  return (
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      onLoad={handleLoad}
      style={{
        objectFit: resolvedFit,
        objectPosition: resolvedPos,
        transform: zoom > 1.005 ? `scale(${zoom})` : undefined,
        transformOrigin: resolvedPos,
        transition: 'transform 160ms ease, object-position 160ms ease',
      }}
      className={`${className} ${resolvedFit === 'contain' ? 'bg-[#F3EFE8]' : ''}`}
    />
  );
};
