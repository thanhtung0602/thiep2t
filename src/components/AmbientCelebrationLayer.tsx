import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TemplateCoverLayout, ThemeId, VipAmbientEffect } from '../types/wedding';
import { CardVisualStyle } from '../utils/cardDesignSystem';

export interface FloatingHeartItem {
  id: number;
  x: number; // percentage 12..88
  size: number;
  color: string;
}

export interface TapSparkleBurst {
  id: number;
  x: number; // viewport px
  y: number; // viewport px
}

interface AmbientCelebrationLayerProps {
  isOpen: boolean;
  themeId: ThemeId;
  visualStyle: CardVisualStyle;
  coverLayout?: TemplateCoverLayout;
  isBirthday?: boolean;
  contained?: boolean;
  floatingHearts?: FloatingHeartItem[];
  tapBursts?: TapSparkleBurst[];
  vipEffect?: VipAmbientEffect;
  disabled?: boolean;
}

type AmbientShapeKind = 'petal' | 'gold' | 'confetti' | 'star' | 'heart' | 'snow' | 'leaf' | 'lantern';

interface ParticleSpec {
  id: number;
  leftPct: number;
  delay: number;
  duration: number;
  size: number;
  driftX: number;
  rotate: number;
  color: string;
  shape: AmbientShapeKind;
}

function getPaletteForStyle(
  themeId: ThemeId,
  visualStyle: CardVisualStyle,
  isBirthday: boolean,
  vipEffect?: VipAmbientEffect,
  coverLayout?: TemplateCoverLayout
): {
  primary: AmbientShapeKind;
  secondary: AmbientShapeKind;
  colors: string[];
  bokehColor: string;
} {
  if (vipEffect && vipEffect !== 'auto') {
    if (vipEffect === 'petals') {
      return {
        primary: 'petal',
        secondary: 'heart',
        colors: ['#F9A8D4', '#FDA4AF', '#FBCFE8', '#FFE4E6', '#FB7185'],
        bokehColor: 'rgba(251, 113, 133, 0.34)',
      };
    }
    if (vipEffect === 'gold-sparkle') {
      return {
        primary: 'star',
        secondary: 'gold',
        colors: ['#F5DFA9', '#E5C158', '#FFF8DC', '#D4AF37', '#FDE047'],
        bokehColor: 'rgba(229, 193, 88, 0.36)',
      };
    }
    if (vipEffect === 'hearts') {
      return {
        primary: 'heart',
        secondary: 'petal',
        colors: ['#F43F5E', '#FB7185', '#EC4899', '#F472B6', '#FDA4AF'],
        bokehColor: 'rgba(244, 63, 94, 0.32)',
      };
    }
    if (vipEffect === 'snow') {
      return {
        primary: 'snow',
        secondary: 'star',
        colors: ['#FFFFFF', '#E0F2FE', '#BAE6FD', '#F8FAFC'],
        bokehColor: 'rgba(186, 230, 253, 0.38)',
      };
    }
    if (vipEffect === 'confetti') {
      return {
        primary: 'confetti',
        secondary: 'star',
        colors: ['#F43F5E', '#FACC15', '#38BDF8', '#F472B6', '#A855F7', '#34D399'],
        bokehColor: 'rgba(250, 204, 21, 0.32)',
      };
    }
  }

  // Bespoke layout-specific atmospheres for richer variety across all 67 templates!
  // Rich-saturation Metallic Gold Luxury Suites
  if (coverLayout === 'vn-hoang-gia-do-ruou') {
    return {
      primary: 'gold',
      secondary: 'petal',
      colors: ['#FBE6A6', '#E5B852', '#FFF4CE', '#FDA4AF', '#D4A03C'],
      bokehColor: 'rgba(242, 204, 114, 0.44)',
    };
  }
  if (coverLayout === 'vn-luc-bao-vang-dong') {
    return {
      primary: 'star',
      secondary: 'leaf',
      colors: ['#F6DF9F', '#DDA95B', '#6EE7B7', '#FFF5D6', '#B9843B'],
      bokehColor: 'rgba(221, 169, 91, 0.4)',
    };
  }
  if (coverLayout === 'vn-hong-dao-anh-nhu') {
    return {
      primary: 'petal',
      secondary: 'gold',
      colors: ['#F47292', '#FBE2C6', '#F8A5B8', '#E9B59E', '#FFF2E6'],
      bokehColor: 'rgba(235, 134, 154, 0.38)',
    };
  }
  if (coverLayout === 'vn-phong-cach-don-gian') {
    return {
      primary: 'petal',
      secondary: 'leaf',
      colors: ['#EBA9A2', '#F0BBB3', '#9DB693', '#C9A24E', '#F8DDD6'],
      bokehColor: 'rgba(183, 155, 92, 0.28)',
    };
  }
  if (coverLayout === 'vn-hien-dai-ky-uc-film') {
    return {
      primary: 'gold',
      secondary: 'star',
      colors: ['#C85A3A', '#E2A47E', '#F3D2B3', '#7A6B5C', '#FAF3E8'],
      bokehColor: 'rgba(200, 90, 58, 0.22)',
    };
  }
  if (coverLayout === 'vn-hien-dai-bo-bien-xanh') {
    return {
      primary: 'star',
      secondary: 'snow',
      colors: ['#3B82F6', '#93C5FD', '#DBEAFE', '#D9C5A3', '#FFFFFF'],
      bokehColor: 'rgba(59, 130, 246, 0.22)',
    };
  }
  if (coverLayout === 'vn-hien-dai-dia-than-tinh-yeu') {
    return {
      primary: 'star',
      secondary: 'gold',
      colors: ['#8B7AC7', '#C4B5FD', '#E2DDF5', '#F3E8FF', '#FFFFFF'],
      bokehColor: 'rgba(124, 111, 166, 0.24)',
    };
  }
  if (coverLayout === 'vn-canh-luon-tinh-khoi') {
    return {
      primary: 'petal',
      secondary: 'gold',
      colors: ['#FFFDF8', '#F2E5C6', '#F8D7DD', '#E8CFA0', '#FFFFFF'],
      bokehColor: 'rgba(220, 196, 148, 0.28)',
    };
  }
  if (coverLayout === 'vn-kinh-mo-suong-hong') {
    return {
      primary: 'petal',
      secondary: 'gold',
      colors: ['#F8BBD0', '#FCE4EC', '#F48FB1', '#F5D5C8', '#FFFFFF'],
      bokehColor: 'rgba(230, 152, 174, 0.3)',
    };
  }
  if (coverLayout === 'vn-kinh-mo-rung-thong') {
    return {
      primary: 'leaf',
      secondary: 'gold',
      colors: ['#A7C9B5', '#D4E8DC', '#7EA890', '#E6D3A3', '#FFFFFF'],
      bokehColor: 'rgba(126, 168, 144, 0.28)',
    };
  }
  if (coverLayout === 'vn-kinh-mo-hoang-hon') {
    return {
      primary: 'gold',
      secondary: 'petal',
      colors: ['#F3D59B', '#E5B96A', '#FFF4DC', '#DFB68B', '#FFFFFF'],
      bokehColor: 'rgba(218, 176, 108, 0.32)',
    };
  }
  if (coverLayout === 'vn-thu-tinh-hoa-sao') {
    return {
      primary: 'star',
      secondary: 'leaf',
      colors: ['#EED26D', '#B6C99B', '#F4A6B8', '#FFF8E2', '#97B078'],
      bokehColor: 'rgba(215, 176, 76, 0.32)',
    };
  }
  if (coverLayout === 'vn-ngoi-nha-ren-hong') {
    return {
      primary: 'petal',
      secondary: 'heart',
      colors: ['#F4B4C6', '#F8D4DF', '#B8CF98', '#FFF8EE', '#E490A8'],
      bokehColor: 'rgba(228, 144, 168, 0.3)',
    };
  }
  if (coverLayout === 'vn-doi-thien-nga-rococo') {
    return {
      primary: 'petal',
      secondary: 'gold',
      colors: ['#FFF9F0', '#F0C8CC', '#DFC085', '#F7E7CE', '#FFFFFF'],
      bokehColor: 'rgba(212, 176, 114, 0.3)',
    };
  }
  if (coverLayout === 'vn-vuon-hong-nhung-co-dien') {
    return {
      primary: 'petal',
      secondary: 'gold',
      colors: ['#A62C3C', '#E4A8B0', '#F8D7DB', '#D4B07A', '#8B1E2B'],
      bokehColor: 'rgba(166, 44, 60, 0.24)',
    };
  }
  if (coverLayout === 'vn-khung-truc-hoa-dao') {
    return {
      primary: 'petal',
      secondary: 'star',
      colors: ['#F4C1B2', '#F7E4A6', '#C8D8A6', '#FFF9EB', '#E08C79'],
      bokehColor: 'rgba(214, 170, 98, 0.28)',
    };
  }
  if (coverLayout === 'vn-giay-mau-nuoc-suong-mai') {
    return {
      primary: 'leaf',
      secondary: 'gold',
      colors: ['#A6C2B9', '#C7D9DE', '#EDE3B8', '#FFFFFF', '#7D9F94'],
      bokehColor: 'rgba(125, 159, 148, 0.24)',
    };
  }
  if (coverLayout === 'vn-vom-da-dia-trung-hai') {
    return {
      primary: 'petal',
      secondary: 'leaf',
      colors: ['#DE7C98', '#F2B8C7', '#B7C9A2', '#FFF8F4', '#C45A76'],
      bokehColor: 'rgba(202, 102, 128, 0.26)',
    };
  }
  if (coverLayout === 'vn-cong-hoa-trang-bau-troi') {
    return {
      primary: 'petal',
      secondary: 'leaf',
      colors: ['#FFFFFF', '#DCECF7', '#A5CAAE', '#F8F4E2', '#7BA888'],
      bokehColor: 'rgba(148, 194, 224, 0.28)',
    };
  }
  if (coverLayout === 'vn-lua-trang-hoa-bi') {
    return {
      primary: 'gold',
      secondary: 'petal',
      colors: ['#FFFDF8', '#E6CA8E', '#F4EBDA', '#C5A059', '#FFFFFF'],
      bokehColor: 'rgba(197, 160, 89, 0.28)',
    };
  }
  if (coverLayout === 'vn-thiep-giay-lua-ngoc-trai') {
    return {
      primary: 'petal',
      secondary: 'leaf',
      colors: ['#FFFFFF', '#F3EFE7', '#C8D3B8', '#E6DFD3', '#FAF8F4'],
      bokehColor: 'rgba(190, 182, 168, 0.22)',
    };
  }
  if (coverLayout === 'vn-den-long-hoi-an') {
    return {
      primary: 'lantern',
      secondary: 'gold',
      colors: ['#F59E0B', '#FDE68A', '#FB923C', '#EF4444', '#FEF08A'],
      bokehColor: 'rgba(245, 158, 11, 0.42)',
    };
  }
  if (coverLayout === 'vn-trau-cau-xanh' || coverLayout === 'vn-tre-ngoc-lang-que' || coverLayout === 'tropical-palm' || coverLayout === 'cartoon-forest-spirit') {
    return {
      primary: 'leaf',
      secondary: 'gold',
      colors: ['#6EE7B7', '#84A98C', '#A3B18A', '#E5C158', '#D1FAE5'],
      bokehColor: 'rgba(132, 169, 140, 0.36)',
    };
  }
  if (coverLayout === 'vn-hoa-xanh-navy' || coverLayout === 'santorini-arch' || coverLayout === 'royal-blue-silver') {
    return {
      primary: 'star',
      secondary: 'snow',
      colors: ['#93C5FD', '#E0F2FE', '#FFFFFF', '#E5C158', '#BAE6FD'],
      bokehColor: 'rgba(147, 197, 253, 0.36)',
    };
  }
  if (coverLayout === 'vn-vu-quy-hoa-hong' || coverLayout === 'vn-do-hong-gap-ba' || coverLayout === 'vn-hoa-mau-don-vuon-xuan' || coverLayout === 'vn-sen-hong-thuan-viet') {
    return {
      primary: 'petal',
      secondary: 'heart',
      colors: ['#FB7185', '#F9A8D4', '#FDA4AF', '#E5C158', '#FFE4E6'],
      bokehColor: 'rgba(251, 113, 133, 0.34)',
    };
  }
  if (coverLayout === 'vn-hoa-mai-nam-bo' || coverLayout === 'vn-dong-son-lac-viet' || coverLayout === 'vn-long-phung-son-mai' || coverLayout === 'vn-cung-dinh-hue') {
    return {
      primary: 'gold',
      secondary: 'star',
      colors: ['#FDE047', '#F5C451', '#FEF08A', '#F97316', '#E5C158'],
      bokehColor: 'rgba(245, 196, 81, 0.4)',
    };
  }

  if (isBirthday || visualStyle === 'birthday-party') {
    return {
      primary: 'confetti',
      secondary: 'star',
      colors: ['#F43F5E', '#FACC15', '#38BDF8', '#F472B6', '#A855F7', '#34D399'],
      bokehColor: 'rgba(244, 114, 182, 0.34)',
    };
  }
  if (visualStyle === 'genz-y2k' || themeId === 'genz-y2k-pop') {
    return {
      primary: 'star',
      secondary: 'heart',
      colors: ['#FF3D9A', '#22D3EE', '#FDE047', '#C084FC'],
      bokehColor: 'rgba(34, 211, 238, 0.36)',
    };
  }
  if (visualStyle === 'anime-manga' || themeId === 'anime-sakura' || themeId === 'lotus-pastel') {
    return {
      primary: 'petal',
      secondary: 'star',
      colors: ['#F9A8D4', '#FBCFE8', '#FDA4AF', '#FFFFFF'],
      bokehColor: 'rgba(249, 168, 212, 0.38)',
    };
  }
  if (visualStyle === 'gala-cinema' || visualStyle === 'birthday-luxury' || themeId === 'midnight-velvet') {
    return {
      primary: 'star',
      secondary: 'gold',
      colors: ['#F5DFA9', '#E5C158', '#FFF8DC', '#C5A059'],
      bokehColor: 'rgba(245, 223, 169, 0.38)',
    };
  }
  if (visualStyle === 'chibi-kawaii' || themeId === 'chibi-pastel') {
    return {
      primary: 'heart',
      secondary: 'confetti',
      colors: ['#FF6B8B', '#FDE047', '#93C5FD', '#FDA4AF'],
      bokehColor: 'rgba(255, 107, 139, 0.32)',
    };
  }
  if (visualStyle === 'imperial-royal' || themeId === 'royal-crimson') {
    return {
      primary: 'gold',
      secondary: 'petal',
      colors: ['#F3D78B', '#E5C158', '#FCA5A5', '#D4AF37'],
      bokehColor: 'rgba(229, 193, 88, 0.36)',
    };
  }
  if (visualStyle === 'botanical-garden' || themeId === 'garden-floral') {
    return {
      primary: 'leaf',
      secondary: 'petal',
      colors: ['#A3B18A', '#FBCFE8', '#E9DEC9', '#C5A059'],
      bokehColor: 'rgba(197, 160, 89, 0.32)',
    };
  }
  return {
    primary: 'petal',
    secondary: 'gold',
    colors: ['#E5C158', '#FBCFE8', '#F3E5C8', '#FFFFFF'],
    bokehColor: 'rgba(229, 193, 88, 0.34)',
  };
}

const BOKEH_ORBS = [
  { left: '12%', top: '16%', size: 110, x: 22, y: -28, dur: 9.2, delay: 0 },
  { left: '84%', top: '22%', size: 135, x: -24, y: 20, dur: 11.4, delay: -2.4 },
  { left: '20%', top: '62%', size: 96, x: 18, y: 24, dur: 10.2, delay: -4.1 },
  { left: '78%', top: '74%', size: 120, x: -20, y: -26, dur: 8.8, delay: -1.6 },
  { left: '50%', top: '42%', size: 145, x: 16, y: -18, dur: 12.2, delay: -5.2 },
];

const GOLD_DUST_SPARKS = [
  { left: '8%', top: '14%', size: 5, dur: 4.1, delay: -0.4 },
  { left: '22%', top: '28%', size: 4, dur: 4.8, delay: -1.9 },
  { left: '38%', top: '12%', size: 6, dur: 5.2, delay: -3.1 },
  { left: '64%', top: '18%', size: 5, dur: 4.4, delay: -0.8 },
  { left: '86%', top: '15%', size: 6, dur: 5.0, delay: -2.4 },
  { left: '91%', top: '36%', size: 4, dur: 4.2, delay: -1.3 },
  { left: '14%', top: '48%', size: 6, dur: 5.4, delay: -2.7 },
  { left: '46%', top: '44%', size: 4, dur: 4.6, delay: -0.5 },
  { left: '76%', top: '52%', size: 5, dur: 4.9, delay: -3.4 },
  { left: '28%', top: '68%', size: 5, dur: 4.3, delay: -1.6 },
  { left: '58%', top: '72%', size: 6, dur: 5.1, delay: -2.9 },
  { left: '84%', top: '66%', size: 4, dur: 4.5, delay: -0.9 },
  { left: '18%', top: '86%', size: 5, dur: 4.7, delay: -2.2 },
  { left: '72%', top: '88%', size: 6, dur: 5.3, delay: -3.6 },
];

export const AmbientCelebrationLayer: React.FC<AmbientCelebrationLayerProps> = React.memo(({
  isOpen,
  themeId,
  visualStyle,
  coverLayout,
  isBirthday = false,
  contained = false,
  floatingHearts = [],
  tapBursts = [],
  vipEffect,
  disabled = false,
}) => {
  const [showOpeningBurst, setShowOpeningBurst] = useState(false);
  const palette = useMemo(
    () => getPaletteForStyle(themeId, visualStyle, isBirthday, vipEffect, coverLayout),
    [themeId, visualStyle, isBirthday, vipEffect, coverLayout]
  );

  // Trigger a lush celebratory burst right when the envelope opens
  useEffect(() => {
    if (!isOpen) {
      setShowOpeningBurst(false);
      return;
    }
    setShowOpeningBurst(true);
    const timer = window.setTimeout(() => setShowOpeningBurst(false), 3000);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Rich pure GPU-composited ambient particles (0 JS animation loop frames during scrolling!)
  const particleCount = contained ? 12 : 18;
  const ambientParticles = useMemo<ParticleSpec[]>(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      leftPct: ((i * 19 + 5) % 92) + 4,
      delay: -((i * 0.92) % 9.5),
      duration: 7.4 + (i % 5) * 1.45,
      size: 11 + (i % 4) * 3,
      driftX: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10),
      rotate: (i % 2 === 0 ? 1 : -1) * (160 + i * 26),
      color: palette.colors[i % palette.colors.length],
      shape: i % 3 === 0 ? palette.secondary : palette.primary,
    }));
  }, [palette.colors, palette.primary, palette.secondary, particleCount]);

  // Celebratory burst pieces emitted from center on envelope open
  const burstPieces = useMemo(() => {
    const count = contained ? 16 : 24;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const distance = 95 + (i % 4) * 48;
      return {
        id: i,
        tx: Math.cos(angle) * distance,
        ty: Math.sin(angle) * distance - 32,
        rotate: (i % 2 === 0 ? 1 : -1) * (140 + i * 20),
        color: palette.colors[i % palette.colors.length],
        size: 9 + (i % 3) * 4,
        shape: i % 2 === 0 ? palette.primary : palette.secondary,
      };
    });
  }, [palette.colors, palette.primary, palette.secondary, contained]);

  if (!isOpen || disabled) return null;

  const wrapperPos = contained
    ? 'pointer-events-none absolute inset-0 z-30 overflow-hidden'
    : 'pointer-events-none fixed inset-0 z-30 overflow-hidden';

  const renderShape = (kind: AmbientShapeKind, color: string, size: number) => {
    if (kind === 'petal') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C16.5 6.5 20 11 18 16.5C16.2 21.2 12 22 12 22C12 22 7.8 21.2 6 16.5C4 11 7.5 6.5 12 2Z"
            fill={color}
            opacity="0.92"
          />
        </svg>
      );
    }
    if (kind === 'leaf') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M4 20C4 11 10 4 20 4C20 14 13 20 4 20Z"
            fill={color}
            opacity="0.88"
          />
          <path d="M5 19L16 8" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    }
    if (kind === 'lantern') {
      return (
        <span
          className="block rounded-full"
          style={{
            width: size * 0.85,
            height: size * 1.05,
            background: `radial-gradient(circle at 40% 35%, #FFFBEB 0%, ${color} 65%, rgba(180,83,9,0.9) 100%)`,
            boxShadow: `0 0 14px ${color}`,
          }}
        />
      );
    }
    if (kind === 'star') {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
            fill={color}
            opacity="0.95"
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
            opacity="0.92"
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
            boxShadow: `0 0 12px ${color}`,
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
    return (
      <span
        className="block rotate-45 rounded-[2px]"
        style={{
          width: size * 0.72,
          height: size * 0.72,
          backgroundColor: color,
          boxShadow: `0 0 10px ${color}95`,
        }}
      />
    );
  };

  return (
    <div className={wrapperPos} style={{ contain: 'strict' }} aria-hidden="true">
      {/* 0. Soft Floating Atmospheric Bokeh Light Orbs (makes entire invitation glow & breathe) */}
      {BOKEH_ORBS.slice(0, contained ? 3 : 5).map((orb, idx) => (
        <span
          key={`bokeh-${idx}`}
          style={
            {
              left: orb.left,
              top: orb.top,
              width: contained ? orb.size * 0.75 : orb.size,
              height: contained ? orb.size * 0.75 : orb.size,
              background: `radial-gradient(circle, ${palette.bokehColor} 0%, transparent 72%)`,
              '--bokeh-x': `${orb.x}px`,
              '--bokeh-y': `${orb.y}px`,
              '--bokeh-dur': `${orb.dur}s`,
              '--bokeh-delay': `${orb.delay}s`,
            } as React.CSSProperties
          }
          className="thiep-bokeh-orb absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl"
        />
      ))}

      {/* 0b. Twinkling Metallic Gold Dust & Shimmer Micro-Sparkles */}
      {GOLD_DUST_SPARKS.slice(0, contained ? 8 : 14).map((spark, idx) => (
        <span
          key={`gold-dust-${idx}`}
          style={
            {
              left: spark.left,
              top: spark.top,
              width: spark.size,
              height: spark.size,
              background:
                'radial-gradient(circle, #FFFDF0 0%, #F7DF94 45%, rgba(212,168,72,0) 78%)',
              boxShadow: '0 0 8px rgba(247, 223, 148, 0.72)',
              '--dust-dur': `${spark.dur}s`,
              '--dust-delay': `${spark.delay}s`,
            } as React.CSSProperties
          }
          className="gold-dust-twinkle pointer-events-none absolute rounded-full"
        />
      ))}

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
                  y: piece.ty + 95,
                  scale: [0.4, 1.25, 0.85],
                  opacity: [1, 1, 0],
                  rotate: piece.rotate,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
                className="absolute"
              >
                {renderShape(piece.shape, piece.color, piece.size)}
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
          {renderShape(p.shape, p.color, p.size)}
        </div>
      ))}

      {/* 3. Interactive Tap-Anywhere Magic Sparkle Bursts */}
      <AnimatePresence>
        {tapBursts.map((burst) => (
          <div
            key={`tap-${burst.id}`}
            style={{ left: burst.x, top: burst.y }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const dist = 36 + (idx % 2) * 18;
              return (
                <motion.span
                  key={deg}
                  initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                  animate={{
                    x: Math.cos(rad) * dist,
                    y: Math.sin(rad) * dist - 14,
                    scale: [0.5, 1.2, 0.2],
                    opacity: [1, 0.95, 0],
                    rotate: deg + 90,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute"
                >
                  {renderShape(
                    idx % 2 === 0 ? palette.primary : palette.secondary,
                    palette.colors[idx % palette.colors.length],
                    11
                  )}
                </motion.span>
              );
            })}
          </div>
        ))}
      </AnimatePresence>

      {/* 4. Interactive Tap-to-Rise Hearts ("Thả Tim") */}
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
