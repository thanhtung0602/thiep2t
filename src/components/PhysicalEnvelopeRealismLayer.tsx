import React, { useCallback, useEffect, useRef, useState } from 'react';

interface PhysicalEnvelopeRealismLayerProps {
  phase: 'sealed' | 'unsealing' | 'lifting' | 'finishing';
  contained?: boolean;
  dragProgress?: number;
  isDragging?: boolean;
  darkBackdrop?: boolean;
  enableTilt?: boolean;
  children: React.ReactNode;
}

const STUDIO_DUST_MOTES = [
  { left: '14%', top: '24%', size: 3.5, delay: '0s', dur: '7.4s' },
  { left: '82%', top: '19%', size: 4, delay: '-2.1s', dur: '8.2s' },
  { left: '24%', top: '72%', size: 3, delay: '-4.2s', dur: '6.8s' },
  { left: '76%', top: '68%', size: 3.5, delay: '-1.3s', dur: '7.9s' },
  { left: '48%', top: '14%', size: 2.5, delay: '-3.4s', dur: '6.4s' },
  { left: '63%', top: '82%', size: 3, delay: '-5.1s', dur: '8.6s' },
];

/**
 * Photorealistic Physical Stationery Studio Layer for Standard Wedding Envelopes.
 * Adds:
 *  - Overhead diagonal studio window sunlight + warm tabletop vignette
 *  - Live 3D hand-held micro-perspective tilt & dynamic specular light glint tracking pointer
 *  - Woven 350gsm cotton/linen paper micro-grain overlay
 *  - Warm golden interior light spill bloom when the envelope unseals & lifts
 *  - Subtle floating sunlit dust motes (GPU-composited, honors prefers-reduced-motion)
 */
export const PhysicalEnvelopeRealismLayer: React.FC<PhysicalEnvelopeRealismLayerProps> = ({
  phase,
  contained = false,
  dragProgress = 0,
  isDragging = false,
  darkBackdrop = false,
  enableTilt = true,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<{ rx: number; ry: number; lx: number; ly: number } | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [lightPos, setLightPos] = useState({ x: 46, y: 28 });

  const isSealed = phase === 'sealed';
  const isUnsealingOrLifting = phase === 'unsealing' || phase === 'lifting';
  const isFinishing = phase === 'finishing';

  useEffect(() => {
    if (!isSealed) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setTilt({ rx: 0, ry: 0 });
      setLightPos({ x: 50, y: 38 });
    }
  }, [isSealed]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enableTilt || contained || !isSealed || isDragging || e.pointerType === 'touch') return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const clampedX = Math.max(0, Math.min(1, nx));
      const clampedY = Math.max(0, Math.min(1, ny));

      pendingRef.current = {
        rx: (0.5 - clampedY) * 5.2,
        ry: (clampedX - 0.5) * 6.4,
        lx: Math.round(clampedX * 100),
        ly: Math.round(clampedY * 100),
      };

      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = null;
          const next = pendingRef.current;
          if (!next) return;
          setTilt({ rx: next.rx, ry: next.ry });
          setLightPos({ x: next.lx, y: next.ly });
        });
      }
    },
    [enableTilt, contained, isSealed, isDragging]
  );

  const handlePointerLeave = useCallback(() => {
    if (!isSealed) return;
    pendingRef.current = null;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setTilt({ rx: 0, ry: 0 });
    setLightPos({ x: 46, y: 28 });
  }, [isSealed]);

  const activeDragGlow = isSealed ? Math.max(0, Math.min(1, dragProgress)) : 0;

  return (
    <div
      ref={containerRef}
      data-physical-envelope="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          '--env-light-x': `${lightPos.x}%`,
          '--env-light-y': `${lightPos.y}%`,
          perspective: contained ? '1100px' : '1500px',
        } as React.CSSProperties
      }
      className="relative h-full w-full overflow-x-clip overflow-y-visible"
    >
      {/* 3D Hand-Held Micro-Perspective Wrapper */}
      <div
        style={{
          transform:
            enableTilt && !contained && isSealed && !isDragging && (Math.abs(tilt.rx) > 0.05 || Math.abs(tilt.ry) > 0.05)
              ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
              : 'translateZ(0)',
          transition:
            isDragging || !isSealed
              ? 'none'
              : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          transformStyle: 'preserve-3d',
          willChange: !contained && !isFinishing ? 'transform' : 'auto',
        }}
        className="relative h-full w-full"
      >
        {children}
      </div>

      {/* Layer 1: Woven 350gsm Cotton/Linen Micro-Grain (Tactile Physical Paper Feel) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[45] ${
          darkBackdrop ? 'physical-paper-grain-dark opacity-70' : 'physical-paper-grain opacity-85'
        }`}
      />

      {/* Layer 2: Soft Diagonal Overhead Studio Window Sunlight & Tabletop Vignette */}
      <div
        aria-hidden="true"
        className="physical-studio-sunbeam pointer-events-none absolute inset-0 z-[46]"
        style={{
          opacity: isFinishing ? 0 : 0.92,
          transition: 'opacity 700ms ease',
        }}
      />

      {/* Layer 3: Live Specular Studio Reflection Glint Tracking Pointer */}
      {!contained && (
        <div
          aria-hidden="true"
          className="physical-specular-sheen pointer-events-none absolute inset-0 z-[47]"
          style={{
            opacity: isFinishing ? 0 : isSealed ? 0.9 : 0.45,
            transition: 'opacity 700ms ease',
          }}
        />
      )}

      {/* Layer 4: Live Drag Light Seep + Unseal Interior Warm Golden Light Spill */}
      {activeDragGlow > 0.06 && (
        <div
          aria-hidden="true"
          style={{
            opacity: Math.min(0.75, activeDragGlow * 0.85),
            background:
              'radial-gradient(circle at 50% 48%, rgba(255, 245, 214, 0.62) 0%, rgba(240, 210, 146, 0.22) 34%, transparent 66%)',
            transform: `scale(${0.75 + activeDragGlow * 0.45})`,
          }}
          className="pointer-events-none absolute inset-0 z-[48] transition-opacity duration-150"
        />
      )}

      {(isUnsealingOrLifting || isFinishing) && (
        <div
          aria-hidden="true"
          style={{
            left: '50%',
            top: '48%',
            width: contained ? '320px' : '520px',
            height: contained ? '320px' : '520px',
            background:
              'radial-gradient(circle, rgba(255, 250, 232, 0.42) 0%, rgba(244, 214, 152, 0.16) 36%, rgba(255, 248, 224, 0.04) 58%, transparent 74%)',
            opacity: isFinishing ? 0 : 1,
            transition: 'opacity 750ms ease',
          }}
          className="physical-unseal-bloom pointer-events-none absolute z-[48] rounded-full"
        />
      )}

      {/* Layer 5: Delicate Sunlit Dust Motes Catching Studio Light */}
      {!contained && (
        <div
          aria-hidden="true"
          style={{
            opacity: isFinishing ? 0 : 1,
            transition: 'opacity 700ms ease',
          }}
          className="pointer-events-none absolute inset-0 z-[49] overflow-hidden"
        >
          {STUDIO_DUST_MOTES.map((mote, i) => (
            <span
              key={i}
              className="physical-dust-mote absolute rounded-full"
              style={
                {
                  left: mote.left,
                  top: mote.top,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  background: darkBackdrop
                    ? 'radial-gradient(circle, rgba(255,244,210,0.92) 0%, rgba(236,198,120,0.22) 60%, transparent 100%)'
                    : 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,244,218,0.28) 62%, transparent 100%)',
                  '--mote-delay': mote.delay,
                  '--mote-dur': mote.dur,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
