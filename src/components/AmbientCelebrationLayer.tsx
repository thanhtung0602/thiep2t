import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeId, VipAmbientEffect } from '../types/wedding';
import { CardVisualStyle } from '../utils/cardDesignSystem';

export interface FloatingHeartItem {
  id: number;
  x: number; // percentage 12..88
  size: number;
  color: string;
}

interface AmbientCelebrationLayerProps {
  isOpen: boolean;
  themeId: ThemeId;
  visualStyle: CardVisualStyle;
  isBirthday?: boolean;
  contained?: boolean;
  floatingHearts?: FloatingHeartItem[];
  vipEffect?: VipAmbientEffect;
  disabled?: boolean;
}

interface ParticleSpec {
  id: number;
  leftPct: number;
  delay: number;
  duration: number;
  size: number;
  driftX: number;
  rotate: number;
  color: string;
}

function getPaletteForStyle(
  themeId: ThemeId,
  visualStyle: CardVisualStyle,
  isBirthday: boolean,
  vipEffect?: VipAmbientEffect
): { kind: 'petal' | 'gold' | 'confetti' | 'star' | 'heart' | 'snow'; colors: string[] } {
  if (vipEffect && vipEffect !== 'auto') {
    if (vipEffect === 'petals') {
      return { kind: 'petal', colors: ['#F9A8D4', '#FDA4AF', '#FBCFE8', '#FFE4E6', '#FB7185'] };
    }
    if (vipEffect === 'gold-sparkle') {
      return { kind: 'star', colors: ['#F5DFA9', '#E5C158', '#FFF8DC', '#D4AF37', '#FDE047'] };
    }
    if (vipEffect === 'hearts') {
      return { kind: 'heart', colors: ['#F43F5E', '#FB7185', '#EC4899', '#F472B6', '#FDA4AF'] };
    }
    if (vipEffect === 'snow') {
      return { kind: 'snow', colors: ['#FFFFFF', '#E0F2FE', '#BAE6FD', '#F8FAFC'] };
    }
    if (vipEffect === 'confetti') {
      return {
        kind: 'confetti',
        colors: ['#F43F5E', '#FACC15', '#38BDF8', '#F472B6', '#A855F7', '#34D399'],
      };
    }
  }
  if (isBirthday || visualStyle === 'birthday-party') {
    return {
      kind: 'confetti',
      colors: ['#F43F5E', '#FACC15', '#38BDF8', '#F472B6', '#A855F7', '#34D399'],
    };
  }
  if (visualStyle === 'genz-y2k' || themeId === 'genz-y2k-pop') {
    return { kind: 'star', colors: ['#FF3D9A', '#22D3EE', '#FDE047', '#C084FC'] };
  }
  if (
    visualStyle === 'anime-manga' ||
    themeId === 'anime-sakura' ||
    themeId === 'lotus-pastel'
  ) {
    return { kind: 'petal', colors: ['#F9A8D4', '#FBCFE8', '#FDA4AF', '#FFFFFF'] };
  }
  if (
    visualStyle === 'gala-cinema' ||
    visualStyle === 'birthday-luxury' ||
    themeId === 'midnight-velvet'
  ) {
    return { kind: 'star', colors: ['#F5DFA9', '#E5C158', '#FFF8DC', '#C5A059'] };
  }
  if (visualStyle === 'chibi-kawaii' || themeId === 'chibi-pastel') {
    return { kind: 'confetti', colors: ['#FF6B8B', '#FDE047', '#93C5FD', '#FDA4AF'] };
  }
  if (visualStyle === 'imperial-royal' || themeId === 'royal-crimson') {
    return { kind: 'gold', colors: ['#F3D78B', '#E5C158', '#FCA5A5', '#D4AF37'] };
  }
  if (visualStyle === 'botanical-garden' || themeId === 'garden-floral') {
    return { kind: 'petal', colors: ['#A3B18A', '#FBCFE8', '#E9DEC9', '#C5A059'] };
  }
  return { kind: 'gold', colors: ['#E5C158', '#F3E5C8', '#C5A059', '#FFFFFF'] };
}

export const AmbientCelebrationLayer: React.FC<AmbientCelebrationLayerProps> = React.memo(({
  isOpen,
  themeId,
  visualStyle,
  isBirthday = false,
  contained = false,
  floatingHearts = [],
  vipEffect,
  disabled = false,
}) => {
  const [showOpeningBurst, setShowOpeningBurst] = useState(false);
  const palette = useMemo(
    () => getPaletteForStyle(themeId, visualStyle, isBirthday, vipEffect),
    [themeId, visualStyle, isBirthday, vipEffect]
  );

  // Trigger a lush celebratory burst right when the envelope opens
  useEffect(() => {
    if (!isOpen) {
      setShowOpeningBurst(false);
      return;
    }
    setShowOpeningBurst(true);
    const timer = window.setTimeout(() => setShowOpeningBurst(false), 2800);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Pure GPU-composited ambient particles (0 JS animation loop frames during scrolling!)
  const particleCount = contained ? 8 : 10;
  const ambientParticles = useMemo<ParticleSpec[]>(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      leftPct: ((i * 23 + 7) % 90) + 5,
      delay: -((i * 1.15) % 8.5),
      duration: 8.5 + (i % 4) * 1.6,
      size: 10 + (i % 3) * 3,
      driftX: (i % 2 === 0 ? 1 : -1) * (16 + (i % 3) * 10),
      rotate: (i % 2 === 0 ? 1 : -1) * (140 + i * 24),
      color: palette.colors[i % palette.colors.length],
    }));
  }, [palette.colors, particleCount]);

  // Celebratory burst pieces emitted from center on envelope open
  const burstPieces = useMemo(() => {
    const count = contained ? 14 : 20;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const distance = 90 + (i % 4) * 44;
      return {
        id: i,
        tx: Math.cos(angle) * distance,
        ty: Math.sin(angle) * distance - 30,
        rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
        color: palette.colors[i % palette.colors.length],
        size: 8 + (i % 3) * 4,
      };
    });
  }, [palette.colors, contained]);

  if (!isOpen || disabled) return null;

  const wrapperPos = contained
    ? 'pointer-events-none absolute inset-0 z-30 overflow-hidden'
    : 'pointer-events-none fixed inset-0 z-30 overflow-hidden';

  const renderShape = (kind: typeof palette.kind, color: string, size: number) => {
    if (kind === 'petal') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C16.5 6.5 20 11 18 16.5C16.2 21.2 12 22 12 22C12 22 7.8 21.2 6 16.5C4 11 7.5 6.5 12 2Z"
            fill={color}
            opacity="0.88"
          />
        </svg>
      );
    }
    if (kind === 'star') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
            fill={color}
            opacity="0.9"
          />
        </svg>
      );
    }
    if (kind === 'heart') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.08C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.03L12 21.35Z"
            fill={color}
            opacity="0.9"
          />
        </svg>
      );
    }
    if (kind === 'snow') {
      return (
        <span
          className="block rounded-full"
          style={{
            width: size * 0.72,
            height: size * 0.72,
            backgroundColor: color,
            boxShadow: `0 0 10px ${color}`,
          }}
        />
      );
    }
    if (kind === 'confetti') {
      return (
        <span
          className="block rounded-sm"
          style={{ width: size, height: Math.max(5, size * 0.55), backgroundColor: color }}
        />
      );
    }
    // gold leaf flake
    return (
      <span
        className="block rotate-45 rounded-[2px]"
        style={{
          width: size * 0.72,
          height: size * 0.72,
          backgroundColor: color,
          boxShadow: `0 0 8px ${color}80`,
        }}
      />
    );
  };

  return (
    <div className={wrapperPos} style={{ contain: 'strict' }} aria-hidden="true">
      {/* 1. Opening Celebratory Burst */}
      <AnimatePresence>
        {showOpeningBurst && (
          <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2">
            {burstPieces.map((piece) => (
              <motion.div
                key={`burst-${piece.id}`}
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                animate={{
                  x: piece.tx,
                  y: piece.ty + 90,
                  scale: [0.4, 1.15, 0.85],
                  opacity: [1, 1, 0],
                  rotate: piece.rotate,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.1, ease: [0.16, 1, 0.3, 1] }}
                className="absolute"
              >
                {renderShape(palette.kind, piece.color, piece.size)}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* 2. Continuous Gentle Ambient Drift (Pure GPU CSS animation — zero JS main-thread cost on scroll) */}
      {ambientParticles.map((p) => (
        <div
          key={`amb-${p.id}`}
          style={
            {
              left: `${p.leftPct}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--drift-x': `${p.driftX}px`,
              '--drift-rot': `${p.rotate}deg`,
            } as React.CSSProperties
          }
          className="animate-ambient-drift absolute top-0"
        >
          {renderShape(palette.kind, p.color, p.size)}
        </div>
      ))}

      {/* 3. Interactive Tap-to-Rise Hearts ("Thả Tim") */}
      <AnimatePresence>
        {floatingHearts.map((heart) => (
          <motion.div
            key={heart.id}
            initial={{ y: '88vh', x: 0, scale: 0.5, opacity: 0 }}
            animate={{
              y: '18vh',
              x: [0, -16, 18, -10],
              scale: [0.6, 1.25, 1, 0.85],
              opacity: [0, 1, 0.95, 0],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
            style={{ left: `${heart.x}%`, color: heart.color, fontSize: `${heart.size}px` }}
            className="absolute top-0 select-none drop-shadow-md"
          >
            ♥
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
});
